import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = "";

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return "";
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

export function getSupabaseUrl(): string {
  let url = cleanEnvValue(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  if (!url) return "";
  if (!/^https?:\/\//i.test(url) && url.includes(".supabase.")) {
    url = `https://${url}`;
  }
  return url.replace(/\/+$/, "");
}

export function getSupabaseServiceKey(): string {
  return cleanEnvValue(
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_KEY
  );
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseServiceKey();
  return Boolean(url && key && isValidHttpUrl(url));
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = getSupabaseUrl();
  const key = getSupabaseServiceKey();

  if (!url || !key || !isValidHttpUrl(url)) {
    throw new Error(
      "Supabase is not configured with a valid HTTP/HTTPS URL and service/secret key."
    );
  }

  const configKey = `${url}::${key.slice(0, 12)}`;
  if (!cachedClient || cachedConfigKey !== configKey) {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedConfigKey = configKey;
  }
  return cachedClient;
}

export async function getSupabaseHealthStatus(): Promise<{
  configured: boolean;
  connected: boolean;
  message: string;
}> {
  const rawUrl = cleanEnvValue(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const key = getSupabaseServiceKey();

  if (!rawUrl || !key) {
    return {
      configured: false,
      connected: false,
      message:
        "Supabase env vars missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY). Using fallback storage.",
    };
  }

  if (!isValidHttpUrl(getSupabaseUrl())) {
    return {
      configured: false,
      connected: false,
      message:
        "SUPABASE_URL is not a valid https:// URL. Using fallback storage until fixed.",
    };
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("site_cms")
      .select("id")
      .limit(1);
    if (error) {
      return {
        configured: true,
        connected: false,
        message: `Supabase query error: ${error.message}. Run supabase/schema.sql in SQL Editor if tables are missing.`,
      };
    }
    return {
      configured: true,
      connected: true,
      message: "Connected to Supabase Postgres & Storage.",
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      message: err instanceof Error ? err.message : "Unable to reach Supabase.",
    };
  }
}
