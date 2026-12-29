import { apiBaseUrl } from "@/lib/env";
import { supabase } from "@/lib/supabase";

import type { RegisterValues } from "@/features/auth/schemas";

type ProfileBody = {
  username?: string;
  displayName?: string;
  avatarUrl?: string;
};

/** Tamanho do código enviado por e-mail (Auth → Providers → Email → Email OTP Length). */
export const SIGNUP_CODE_LENGTH = 6;
/** Validade do código em segundos. Precisa bater com "Email OTP Expiration" no painel. */
export const SIGNUP_CODE_TTL_SECONDS = 5 * 60;
/** Intervalo mínimo do Supabase entre dois envios para o mesmo e-mail. */
export const SIGNUP_CODE_RESEND_SECONDS = 60;

export class AuthFlowError extends Error {
  field?: "username";
  keepHold = false;
  unconfirmed = false;

  constructor(
    message: string,
    options?: { field?: "username"; keepHold?: boolean; unconfirmed?: boolean },
  ) {
    super(message);
    this.name = "AuthFlowError";
    this.field = options?.field;
    this.keepHold = options?.keepHold ?? false;
    this.unconfirmed = options?.unconfirmed ?? false;
  }
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error)
    throw new AuthFlowError(mapAuthError(error.message), {
      unconfirmed: error.message.toLowerCase().includes("email not confirmed"),
    });
  if (!data.session)
    throw new AuthFlowError("Não foi possível entrar. Tente de novo.");

  await provisionLocalProfile(data.session);
}

/** Confirma o cadastro com o código de 6 dígitos e cria o perfil local. */
export async function verifySignupCode(email: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token,
    type: "email",
  });

  if (error) throw new AuthFlowError(mapAuthError(error.message));
  if (!data.session)
    throw new AuthFlowError("Não foi possível confirmar. Tente de novo.");

  await provisionLocalProfile(data.session);
}

/** Manda um novo código de confirmação para o e-mail do cadastro. */
export async function resendSignupCode(email: string) {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
  });
  if (error) throw new AuthFlowError(mapAuthError(error.message));
}

export async function createAccount(
  values: RegisterValues,
): Promise<"session" | "confirm"> {
  const name = values.name.trim();
  const email = values.email.trim();
  const metadata = { full_name: name, name, username: values.username };
  const existing = (await supabase.auth.getSession()).data.session;
  const sameAccount =
    existing?.user.email?.toLowerCase() === email.toLowerCase();

  if (existing && !sameAccount) {
    await supabase.auth.signOut();
  }

  let accessToken: string | null = null;
  if (existing && sameAccount) {
    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) accessToken = existing.access_token;
    else await supabase.auth.signOut();
  }

  if (!accessToken) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: { data: metadata },
    });

    if (error) throw new AuthFlowError(mapAuthError(error.message));
    if (!data.session) return "confirm";
    accessToken = data.session.access_token;
  } else {
    const { error } = await supabase.auth.updateUser({ data: metadata });
    if (error)
      throw new AuthFlowError(mapAuthError(error.message), { keepHold: true });
  }

  await assertProfileSaved(accessToken, {
    username: values.username,
    displayName: name,
  });

  return "session";
}

type SessionLike = {
  access_token: string;
  user: { user_metadata?: Record<string, unknown> };
};

/** Cria ou completa `profiles` depois que o Supabase já aceitou a sessão. */
export async function provisionLocalProfile(session: SessionLike) {
  const metadata = session.user.user_metadata ?? {};
  await assertProfileSaved(session.access_token, {
    username: text(metadata.username),
    displayName: text(metadata.full_name) ?? text(metadata.name),
  });
}

let profileGate: string | null = null;
const profileGateListeners = new Set<(message: string | null) => void>();

export function subscribeProfileGate(
  listener: (message: string | null) => void,
) {
  profileGateListeners.add(listener);
  listener(profileGate);
  return () => {
    profileGateListeners.delete(listener);
  };
}

function setProfileGate(message: string | null) {
  profileGate = message;
  profileGateListeners.forEach((listener) => listener(message));
}

async function assertProfileSaved(token: string, body: ProfileBody) {
  const saved = await saveProfile(token, body);
  if (saved.ok) {
    setProfileGate(null);
    return;
  }
  const message =
    saved.reason === "taken" ? "Esse usuário já está em uso" : saved.message;
  setProfileGate(message);
  if (saved.reason === "taken") {
    throw new AuthFlowError(message, { field: "username", keepHold: true });
  }
  throw new AuthFlowError(message, { keepHold: true });
}

async function saveProfile(
  token: string,
  body: ProfileBody,
): Promise<
  { ok: true } | { ok: false; reason: "taken" | "failed"; message: string }
> {
  const payload: ProfileBody = {};
  if (body.username) payload.username = body.username;
  if (body.displayName) payload.displayName = body.displayName;
  if (body.avatarUrl) payload.avatarUrl = body.avatarUrl;
  const hasProfileFields = Boolean(
    payload.username || payload.displayName || payload.avatarUrl,
  );

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/me`, {
      method: hasProfileFields ? "PATCH" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(hasProfileFields ? { "Content-Type": "application/json" } : {}),
      },
      body: hasProfileFields ? JSON.stringify(payload) : undefined,
    });
  } catch {
    return {
      ok: false,
      reason: "failed",
      message: `Não alcancei a API em ${apiBaseUrl()}. O Supabase aceitou o login, mas o perfil local não foi criado.`,
    };
  }

  if (response.ok) return { ok: true };
  if (response.status === 409)
    return {
      ok: false,
      reason: "taken",
      message: "Esse usuário já está em uso",
    };
  return { ok: false, reason: "failed", message: await apiFailure(response) };
}

async function apiFailure(response: Response) {
  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
  } | null;
  const detail = typeof body?.message === "string" ? body.message : "";
  if (response.status === 401) {
    return "A API recusou o token do Supabase. O perfil local não foi criado.";
  }
  return detail
    ? `A API respondeu ${response.status}: ${detail}`
    : `A API respondeu ${response.status} e o perfil local não foi criado.`;
}

function mapAuthError(message: string) {
  const text = message.toLowerCase();
  if (text.includes("invalid login") || text.includes("invalid credentials")) {
    return "E-mail ou senha incorretos";
  }
  if (text.includes("email not confirmed"))
    return "Confirme o e-mail para entrar";
  if (
    text.includes("token has expired") ||
    text.includes("otp_expired") ||
    (text.includes("token") && text.includes("invalid"))
  ) {
    return "Código inválido ou expirado";
  }
  if (
    text.includes("already registered") ||
    text.includes("already been registered")
  ) {
    return "Esse e-mail já tem conta";
  }
  if (text.includes("password"))
    return "A senha não foi aceita. Use pelo menos 8 caracteres.";
  if (
    text.includes("rate limit") ||
    text.includes("too many") ||
    text.includes("only request this") ||
    text.includes("security purposes")
  ) {
    return "Muitas tentativas de e-mail. Espere um minuto e tente criar a conta uma vez.";
  }
  if (text.includes("email") && text.includes("invalid"))
    return "Esse e-mail não foi aceito.";
  return "Não foi possível concluir. Tente de novo.";
}

export async function saveProfileAvatar(avatarUrl: string) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new AuthFlowError("Entre para trocar a foto.");

  const saved = await saveProfile(token, { avatarUrl });
  if (saved.ok) return;
  throw new AuthFlowError(saved.message);
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
