import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getDataDir } from "@/lib/dataDir";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  getSupabaseServiceKey,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";

const DATA_DIR = getDataDir();
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");
const SECRET_FILE = path.join(DATA_DIR, "session-secret.key");
const AUTH_ROW_ID = "default";

export const ADMIN_SESSION_COOKIE = "as_admin_session";
export const PREVIEW_MODE_COOKIE = "as_preview_mode";

function cleanEnv(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val || fallback;
}

function getDefaultAdminEmail(): string {
  return cleanEnv(process.env.ADMIN_EMAIL, "admin@ateliersurface.example").toLowerCase();
}

function getDefaultAdminPassword(): string {
  return cleanEnv(process.env.ADMIN_PASSWORD, "AtelierAdmin@2026");
}

export interface AdminAuthRecord {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
  usingDefaultPassword: boolean;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getSessionSecret(): string {
  const envSecret = cleanEnv(process.env.ADMIN_SESSION_SECRET, "");
  if (envSecret) {
    return envSecret;
  }

  // On Vercel / serverless or when Supabase service key exists, derive a shared secret
  // across all lambda instances so login cookies always verify cleanly across routes.
  const serviceKey = getSupabaseServiceKey();
  if (serviceKey || process.env.VERCEL) {
    return crypto
      .createHmac(
        "sha256",
        serviceKey || `${getDefaultAdminEmail()}:${getDefaultAdminPassword()}`
      )
      .update("atelier-surface-admin-session-v1")
      .digest("hex");
  }

  ensureDataDir();
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, "utf8").trim();
  }
  const secret = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SECRET_FILE, secret, "utf8");
  return secret;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function buildDefaultAuthRecord(): AdminAuthRecord {
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    email: getDefaultAdminEmail(),
    salt,
    passwordHash: hashPassword(getDefaultAdminPassword(), salt),
    updatedAt: new Date().toISOString(),
    // Keep true until explicitly customized in the Admin UI so env var updates always work
    usingDefaultPassword: true,
  };
}

export async function readAdminAuth(): Promise<AdminAuthRecord> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("admin_auth")
        .select("*")
        .eq("id", AUTH_ROW_ID)
        .maybeSingle();

      if (error) {
        throw new Error(`Supabase admin_auth read error: ${error.message}`);
      }

      if (!data) {
        const initial = buildDefaultAuthRecord();
        await supabase.from("admin_auth").upsert(
          {
            id: AUTH_ROW_ID,
            email: initial.email,
            salt: initial.salt,
            password_hash: initial.passwordHash,
            using_default_password: initial.usingDefaultPassword,
            updated_at: initial.updatedAt,
          },
          { onConflict: "id" }
        );
        return initial;
      }

      const record: AdminAuthRecord = {
        email: String(data.email),
        salt: String(data.salt),
        passwordHash: String(data.password_hash),
        updatedAt: String(data.updated_at),
        usingDefaultPassword: Boolean(data.using_default_password),
      };

      // If user changed ADMIN_EMAIL / ADMIN_PASSWORD in Vercel env vars before customizing in UI
      if (record.usingDefaultPassword && (process.env.ADMIN_EMAIL || process.env.ADMIN_PASSWORD)) {
        const expectedEmail = getDefaultAdminEmail();
        const envPassMatches =
          hashPassword(getDefaultAdminPassword(), record.salt) === record.passwordHash;
        if (record.email.toLowerCase() !== expectedEmail || !envPassMatches) {
          const refreshed = buildDefaultAuthRecord();
          await supabase
            .from("admin_auth")
            .update({
              email: refreshed.email,
              salt: refreshed.salt,
              password_hash: refreshed.passwordHash,
              using_default_password: refreshed.usingDefaultPassword,
              updated_at: refreshed.updatedAt,
            })
            .eq("id", AUTH_ROW_ID);
          return refreshed;
        }
      }

      return record;
    } catch (err) {
      console.error("[adminAuth] Falling back to local/default auth record:", err);
    }
  }

  ensureDataDir();
  if (!fs.existsSync(AUTH_FILE)) {
    const record = buildDefaultAuthRecord();
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
    return record;
  }
  try {
    return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as AdminAuthRecord;
  } catch {
    const record = buildDefaultAuthRecord();
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
    return record;
  }
}

export function getAdminSecurityHealth() {
  const hasExplicitEnv = Boolean(
    cleanEnv(process.env.ADMIN_EMAIL, "") && cleanEnv(process.env.ADMIN_PASSWORD, "")
  );
  const hasSessionSecret = Boolean(cleanEnv(process.env.ADMIN_SESSION_SECRET, ""));
  return {
    explicitEnvCredentials: hasExplicitEnv,
    sessionSecretConfigured: hasSessionSecret,
    isProduction: process.env.VERCEL === "1",
  };
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const record = await readAdminAuth();

  // On Vercel production, never allow the publicly disclosed fallback credentials unless
  // explicit ADMIN_EMAIL + ADMIN_PASSWORD env vars or a custom DB password have been saved.
  const security = getAdminSecurityHealth();
  if (
    security.isProduction &&
    record.usingDefaultPassword &&
    !security.explicitEnvCredentials
  ) {
    throw new Error(
      "Admin login is locked on production until ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET are set in Vercel Environment Variables."
    );
  }

  if (email.trim().toLowerCase() !== record.email.toLowerCase()) {
    return false;
  }
  const computed = hashPassword(password, record.salt);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(record.passwordHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function updateAdminCredentials(
  newEmail: string,
  newPassword: string
): Promise<void> {
  assertPersistentStorageReady();
  const salt = crypto.randomBytes(16).toString("hex");
  const record: AdminAuthRecord = {
    email: newEmail.trim().toLowerCase(),
    salt,
    passwordHash: hashPassword(newPassword, salt),
    updatedAt: new Date().toISOString(),
    usingDefaultPassword: false,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("admin_auth").upsert(
      {
        id: AUTH_ROW_ID,
        email: record.email,
        salt: record.salt,
        password_hash: record.passwordHash,
        using_default_password: false,
        updated_at: record.updatedAt,
      },
      { onConflict: "id" }
    );
    if (error) {
      throw new Error(`Supabase admin_auth update error: ${error.message}`);
    }
    return;
  }

  ensureDataDir();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
}

export function createSessionToken(email: string): string {
  const secret = getSessionSecret();
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ email, expiresAt }), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const secret = getSessionSecret();
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email: string;
      expiresAt: number;
    };
    if (!decoded.expiresAt || Date.now() > decoded.expiresAt) {
      return null;
    }
    return { email: decoded.email };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function isDraftPreviewActive(): Promise<boolean> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return false;
  const cookieStore = await cookies();
  return cookieStore.get(PREVIEW_MODE_COOKIE)?.value === "draft";
}
