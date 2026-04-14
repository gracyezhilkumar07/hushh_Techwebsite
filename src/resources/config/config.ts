import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { normalizeOAuthRedirectUrl } from "../../auth/authHost";
import { getOAuthRedirectUrl } from "../../utils/platform";

export interface ClientEnvConfig {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_REDIRECT_URL?: string;
  VITE_PLAID_REDIRECT_URI?: string;
  VITE_NDA_GENERATION_URL?: string;
}

interface Config {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  redirect_url: string;
  isSupabaseConfigured: boolean;
  supabaseClient?: SupabaseClient;
}

function readClientEnv(value: string | undefined, name: string, fallback = ""): string {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }

  // Only log in development to avoid console spam
  if (import.meta.env.DEV) {
    console.error(`[Config] Missing client environment variable: ${name}`);
  }
  return fallback;
}

export function buildClientConfig(
  env: ClientEnvConfig,
  fallbackRedirectUrl = getOAuthRedirectUrl()
): Omit<Config, "supabaseClient"> {
  const hasUrl = typeof env.VITE_SUPABASE_URL === "string" && env.VITE_SUPABASE_URL.trim().length > 0;
  const hasAnonKey =
    typeof env.VITE_SUPABASE_ANON_KEY === "string" && env.VITE_SUPABASE_ANON_KEY.trim().length > 0;
  return {
    SUPABASE_URL: readClientEnv(env.VITE_SUPABASE_URL, "VITE_SUPABASE_URL"),
    SUPABASE_ANON_KEY: readClientEnv(
      env.VITE_SUPABASE_ANON_KEY,
      "VITE_SUPABASE_ANON_KEY"
    ),
    redirect_url: normalizeOAuthRedirectUrl(
      env.VITE_SUPABASE_REDIRECT_URL,
      fallbackRedirectUrl
    ),
    isSupabaseConfigured: hasUrl && hasAnonKey,
  };
}

export function createSupabaseClient(
  baseConfig: Pick<Config, "SUPABASE_URL" | "SUPABASE_ANON_KEY">
): SupabaseClient | undefined {
  // Validate URL format before creating client
  if (!baseConfig.SUPABASE_URL || !baseConfig.SUPABASE_ANON_KEY) {
    return undefined;
  }

  // Check for valid HTTP/HTTPS URL format
  const urlPattern = /^https?:\/\/.+/i;
  if (!urlPattern.test(baseConfig.SUPABASE_URL)) {
    if (import.meta.env.DEV) {
      console.warn(`[Config] Invalid Supabase URL format: ${baseConfig.SUPABASE_URL}`);
    }
    return undefined;
  }

  const supabase = createClient(
    baseConfig.SUPABASE_URL,
    baseConfig.SUPABASE_ANON_KEY,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    }
  );
  return supabase;
}

const config: Config = buildClientConfig(import.meta.env);
config.supabaseClient = createSupabaseClient(config);

export default config;
