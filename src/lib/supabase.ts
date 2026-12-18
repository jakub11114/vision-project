import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedConfigError: string | null = null;
let initialized = false;

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^['"]+|['"]+$/g, "").trim();
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabaseClient(): {
  client: SupabaseClient | null;
  configError: string | null;
} {
  if (initialized) {
    return { client: cachedClient, configError: cachedConfigError };
  }

  initialized = true;

  const supabaseUrl = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = cleanEnvValue(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!supabaseUrl || !supabaseAnonKey) {
    cachedConfigError =
      "Brak konfiguracji Supabase. Upewnij się, że zmienne NEXT_PUBLIC_SUPABASE_URL i NEXT_PUBLIC_SUPABASE_ANON_KEY są ustawione w .env.local lub w ustawieniach Vercel.";
    return { client: null, configError: cachedConfigError };
  }

  if (!isValidHttpUrl(supabaseUrl)) {
    cachedConfigError =
      "Nieprawidłowy adres NEXT_PUBLIC_SUPABASE_URL (musi zaczynać się od https://). Sprawdź ustawienia Environment Variables na Vercel.";
    return { client: null, configError: cachedConfigError };
  }

  try {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
    return { client: cachedClient, configError: null };
  } catch {
    cachedConfigError =
      "Nie udało się zainicjalizować klienta Supabase. Sprawdź poprawność NEXT_PUBLIC_SUPABASE_URL i NEXT_PUBLIC_SUPABASE_ANON_KEY.";
    return { client: null, configError: cachedConfigError };
  }
}
