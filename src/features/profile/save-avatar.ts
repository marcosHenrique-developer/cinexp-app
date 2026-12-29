import { supabasePublishableKey, supabaseUrl } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import { AuthFlowError, saveProfileAvatar } from "@/features/auth/auth-service";

const BUCKET = "avatars";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

/**
 * Sobe a foto no bucket público `avatars` e grava a URL em `profiles.avatar_url`
 * no banco da API.
 */
export async function saveAvatar(fileUri: string) {
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session) throw new AuthFlowError("Entre para trocar a foto.");

  const { ext, mime } = imageType(fileUri);
  const path = `${session.user.id}/avatar.${ext}`;
  const file = { uri: fileUri, name: `avatar.${ext}`, type: mime } as unknown as Blob;
  const body = new FormData();
  body.append("file", file);

  const uploaded = await fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: supabasePublishableKey,
      "x-upsert": "true",
    },
    body,
  });

  if (!uploaded.ok) {
    const detail = await uploaded.text().catch(() => "");
    throw new AuthFlowError(uploadError(uploaded.status, detail));
  }

  const avatarUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}?v=${Date.now()}`;
  await saveProfileAvatar(avatarUrl);
  return avatarUrl;
}

function imageType(uri: string) {
  const ext = uri.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "jpg";
  const mime = TYPES[ext];
  if (!mime) throw new AuthFlowError("Use uma foto JPEG, PNG ou WebP.");
  return { ext, mime };
}

function uploadError(status: number, detail: string) {
  if (status === 404 || detail.toLowerCase().includes("bucket")) {
    return "O bucket de avatares ainda não existe no Supabase.";
  }
  if (status === 401 || status === 403) {
    return "Não tenho permissão para salvar essa foto.";
  }
  return "Não consegui enviar a foto. Tente de novo.";
}
