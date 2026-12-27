import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = "";

const SUPABASE_TIMEOUT_MS = 4000;

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS);

  if (init?.signal) {
    if (init.signal.aborted) {
      controller.abort();
    } else {
      init.signal.addEventListener("abort", () => controller.abort(), { once: true });
    }
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanEnvValue(raw: string | undefined, stripKeyPrefix?: string[]): string {
  if (!raw) return "";
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  if (stripKeyPrefix) {
    for (const prefix of stripKeyPrefix) {
      if (val.startsWith(`${prefix}=`)) {
        val = val.slice(prefix.length + 1).trim();
      }
    }
  }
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
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"]
  );
  if (!url) return "";

  const dashboardMatch = url.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dashboardMatch?.[1]) {
    url = `https://${dashboardMatch[1]}.supabase.co`;
  }

  if (!/^https?:\/\//i.test(url) && url.includes(".supabase.")) {
    url = `https://${url}`;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    // Return cleaned string so health diagnostic can report invalid URL
  }
  return url.replace(/\/+$/, "");
}

export function getSupabaseServiceKey(): string {
  return cleanEnvValue(
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_KEY,
    ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_KEY"]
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

/**
 * Prevents production serverless deployments (Vercel) from silently writing
 * to ephemeral /tmp storage and pretending permanent database saves succeeded.
 */
export function assertPersistentStorageReady(): void {
  if (process.env.VERCEL === "1" && !isSupabaseConfigured()) {
    throw new Error(
      "Permanent Supabase database is not configured on Vercel. Add a valid SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables."
    );
  }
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
      global: {
        fetch: fetchWithTimeout,
      },
    });
    cachedConfigKey = configKey;
  }
  return cachedClient;
}

export async function getSupabaseHealthStatus(): Promise<{
  configured: boolean;
  connected: boolean;
  storageBucketReady: boolean;
  urlHost: string;
  keyFormat: string;
  message: string;
}> {
  const rawUrl = cleanEnvValue(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const resolvedUrl = getSupabaseUrl();
  const key = getSupabaseServiceKey();

  let urlHost = "";
  try {
    if (resolvedUrl) urlHost = new URL(resolvedUrl).host;
  } catch {
    urlHost = "invalid-url";
  }

  const keyFormat = !key
    ? "missing"
    : key.startsWith("sb_secret_")
    ? "sb_secret"
    : key.startsWith("eyJ")
    ? "jwt_service_role"
    : key.startsWith("sb_publishable_")
    ? "sb_publishable_wrong_key"
    : "custom";

  if (!rawUrl || !key) {
    return {
      configured: false,
      connected: false,
      storageBucketReady: false,
      urlHost,
      keyFormat,
      message:
        "Supabase env vars missing in Vercel (need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).",
    };
  }

  if (keyFormat === "sb_publishable_wrong_key") {
    return {
      configured: true,
      connected: false,
      storageBucketReady: false,
      urlHost,
      keyFormat,
      message:
        "You pasted a publishable key (sb_publishable_...). Please use your secret / service_role key (sb_secret_... or eyJ...) for SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  if (!isValidHttpUrl(resolvedUrl)) {
    return {
      configured: false,
      connected: false,
      storageBucketReady: false,
      urlHost,
      keyFormat,
      message:
        "SUPABASE_URL is not a valid https://xxxx.supabase.co URL. Check Project Settings → API → Project URL.",
    };
  }

  try {
    const supabase = getSupabaseAdmin();
    const tables = [
      "site_cms",
      "products",
      "orders",
      "customers",
      "chat_threads",
      "admin_auth",
      "site_backups",
    ];
    const [tableResults, bucketsRes] = await Promise.all([
      Promise.all(
        tables.map(async (table) => {
          const { error } = await supabase.from(table).select("*").limit(1);
          return { table, error };
        })
      ),
      supabase.storage.listBuckets(),
    ]);

    const failed = tableResults.find((r) => r.error);
    if (failed?.error) {
      const errMsg = failed.error.message || "Unknown query error";
      const isDnsOrNetwork = /fetch failed|enotfound|econnrefused|aborted/i.test(errMsg);
      return {
        configured: true,
        connected: false,
        storageBucketReady: false,
        urlHost,
        keyFormat,
        message: isDnsOrNetwork
          ? `Cannot reach ${urlHost} (${errMsg}). Verify that this Supabase project exists, is not paused/deleted, and SUPABASE_URL matches Project Settings → API → Project URL.`
          : `Supabase error on table "${failed.table}": ${errMsg}. Run supabase/schema.sql in Supabase SQL Editor.`,
      };
    }

    const storageBucketReady = Boolean(
      bucketsRes.data?.some((b) => b.name === "media")
    );

    return {
      configured: true,
      connected: true,
      storageBucketReady,
      urlHost,
      keyFormat,
      message: storageBucketReady
        ? `Connected to Supabase (${urlHost}) with Postgres & Media Storage ready.`
        : `Connected to Supabase (${urlHost}), but "media" storage bucket is missing (auto-created on first upload or via schema.sql).`,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      storageBucketReady: false,
      urlHost,
      keyFormat,
      message: err instanceof Error ? err.message : "Unable to reach Supabase.",
    };
  }
}
