function requiredPublicEnv(
  name: "EXPO_PUBLIC_SUPABASE_URL" | "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
) {
  const value = process.env[name] as string;
  if (!value) {
    throw new Error(`Defina ${name} em .env.local e reinicie o Metro.`);
  }
  return value;
}

export const supabaseUrl = requiredPublicEnv("EXPO_PUBLIC_SUPABASE_URL");
export const supabasePublishableKey = requiredPublicEnv(
  "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
);

export function apiBaseUrl() {
  const value = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3333";
  return value.replace(/\/$/, "");
}
