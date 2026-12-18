import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from "./public-config";

// Variables d'environnement côté serveur.
// Sur Vercel, définir SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY (ou les variantes VITE_*).
function read(name: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env[name] : undefined;
  if (fromProcess) return fromProcess;
  const env = import.meta.env as Record<string, string | undefined>;
  return env[name];
}

export function supabaseUrl(): string {
  return read("SUPABASE_URL") ?? read("VITE_SUPABASE_URL") ?? PUBLIC_SUPABASE_URL;
}

export function supabasePublishableKey(): string {
  return (
    read("SUPABASE_PUBLISHABLE_KEY") ??
    read("VITE_SUPABASE_PUBLISHABLE_KEY") ??
    PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function supabaseServiceRoleKey(): string | undefined {
  return read("SUPABASE_SERVICE_ROLE_KEY");
}

export function serverEnv(name: string): string | undefined {
  return read(name);
}
