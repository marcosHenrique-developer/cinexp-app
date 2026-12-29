import { Link, router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { showToast } from "@/components/toast";
import { setAuthHold } from "@/features/auth/auth-hold";
import {
  AuthFlowError,
  SIGNUP_CODE_LENGTH,
  SIGNUP_CODE_RESEND_SECONDS,
  SIGNUP_CODE_TTL_SECONDS,
  resendSignupCode,
  verifySignupCode,
} from "@/features/auth/auth-service";
import { FormNotice } from "@/features/auth/components/auth-fields";
import {
  CodeCountdown,
  formatClock,
} from "@/features/auth/components/code-countdown";
import { OtpInput } from "@/features/auth/components/otp-input";

type VerifyEmailFormProps = {
  email: string;
  /** false quando a pessoa chega pelo login: aí mandamos um código novo ao abrir. */
  codeAlreadySent: boolean;
};

function secondsUntil(timestamp: number | null, now: number) {
  if (timestamp === null) return 0;
  return Math.max(0, Math.ceil((timestamp - now) / 1000));
}

export default function VerifyEmailForm({
  email,
  codeAlreadySent,
}: VerifyEmailFormProps) {
  const pendingRef = useRef(false);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [expiresAt, setExpiresAt] = useState<number | null>(() =>
    codeAlreadySent ? Date.now() + SIGNUP_CODE_TTL_SECONDS * 1000 : null,
  );
  const [resendAt, setResendAt] = useState<number | null>(() =>
    codeAlreadySent ? Date.now() + SIGNUP_CODE_RESEND_SECONDS * 1000 : null,
  );

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = secondsUntil(expiresAt, now);
  const resendIn = secondsUntil(resendAt, now);
  const expired = expiresAt !== null && remaining === 0;

  const sendCode = useCallback(async () => {
    setResending(true);
    setError(null);
    try {
      await resendSignupCode(email);
      const sentAt = Date.now();
      setExpiresAt(sentAt + SIGNUP_CODE_TTL_SECONDS * 1000);
      setResendAt(sentAt + SIGNUP_CODE_RESEND_SECONDS * 1000);
      setCode("");
      showToast("Enviamos um novo código");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível reenviar o código",
      );
    } finally {
      setResending(false);
    }
  }, [email]);

  const autoSentRef = useRef(false);
  useEffect(() => {
    if (codeAlreadySent || autoSentRef.current) return;
    autoSentRef.current = true;
    void sendCode();
  }, [codeAlreadySent, sendCode]);

  const verify = async (token: string) => {
    if (pendingRef.current || token.length !== SIGNUP_CODE_LENGTH) return;
    if (expired) {
      setError("Esse código expirou. Peça um novo.");
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setError(null);
    setAuthHold(true);
    try {
      await verifySignupCode(email, token);
      setAuthHold(false);
      showToast("E-mail confirmado");
      router.replace("/(main)");
    } catch (err) {
      if (!(err instanceof AuthFlowError) || !err.keepHold) setAuthHold(false);
      setError(err instanceof Error ? err.message : "Não foi possível confirmar");
      setCode("");
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const canResend = !resending && !pending && resendIn === 0;

  return (
    <View className="w-full gap-gutter-lg rounded border border-outline-variant bg-surface-container-low p-page-margin">
      <View className="w-full gap-gutter-md">
        <OtpInput
          value={code}
          onChange={(value) => {
            setCode(value);
            if (error) setError(null);
          }}
          onComplete={(value) => void verify(value)}
          length={SIGNUP_CODE_LENGTH}
          invalid={Boolean(error)}
          disabled={pending}
        />

        <CodeCountdown
          expiresAt={expiresAt}
          remaining={remaining}
          totalSeconds={SIGNUP_CODE_TTL_SECONDS}
        />

        <FormNotice message={error} />

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: pending || code.length !== SIGNUP_CODE_LENGTH }}
          disabled={pending || code.length !== SIGNUP_CODE_LENGTH}
          className="mt-gutter-xs w-full items-center rounded bg-primary-container px-gutter-xl py-gutter-md active:opacity-70 disabled:opacity-50"
          onPress={() => void verify(code)}
        >
          <Text className="text-center text-label-lg text-on-primary-container">
            {pending ? "Confirmando..." : "Confirmar e-mail"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canResend }}
          disabled={!canResend}
          className="w-full items-center py-gutter-sm active:opacity-70"
          onPress={() => void sendCode()}
        >
          <Text
            className={`text-center text-label-lg ${canResend ? "text-primary" : "text-on-surface-variant"}`}
          >
            {resending
              ? "Reenviando..."
              : resendIn > 0
                ? `Reenviar código em ${formatClock(resendIn)}`
                : "Reenviar código"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function VerifyEmailFooter() {
  return (
    <Text className="text-center text-body-md text-on-surface-variant">
      E-mail errado?{" "}
      <Link href="/register" replace>
        <Text className="text-body-md text-primary">Voltar para o cadastro</Text>
      </Link>
    </Text>
  );
}
