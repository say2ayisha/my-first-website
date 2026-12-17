import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getDataDir } from "@/lib/dataDir";

const DATA_DIR = getDataDir();
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");
const SECRET_FILE = path.join(DATA_DIR, "session-secret.key");

export const ADMIN_SESSION_COOKIE = "as_admin_session";
export const PREVIEW_MODE_COOKIE = "as_preview_mode";

const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ateliersurface.example";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AtelierAdmin@2026";

interface AdminAuthRecord {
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
  if (process.env.ADMIN_SESSION_SECRET) {
    return process.env.ADMIN_SESSION_SECRET;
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

export function readAdminAuth(): AdminAuthRecord {
  ensureDataDir();
  if (!fs.existsSync(AUTH_FILE)) {
    const salt = crypto.randomBytes(16).toString("hex");
    const record: AdminAuthRecord = {
      email: DEFAULT_ADMIN_EMAIL.toLowerCase(),
      salt,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD, salt),
      updatedAt: new Date().toISOString(),
      usingDefaultPassword: !process.env.ADMIN_PASSWORD,
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
    return record;
  }
  try {
    return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as AdminAuthRecord;
  } catch {
    const salt = crypto.randomBytes(16).toString("hex");
    const record: AdminAuthRecord = {
      email: DEFAULT_ADMIN_EMAIL.toLowerCase(),
      salt,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD, salt),
      updatedAt: new Date().toISOString(),
      usingDefaultPassword: true,
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), "utf8");
    return record;
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const record = readAdminAuth();
  if (email.trim().toLowerCase() !== record.email.toLowerCase()) {
    return false;
  }
  const computed = hashPassword(password, record.salt);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(record.passwordHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function updateAdminCredentials(newEmail: string, newPassword: string): void {
  ensureDataDir();
  const salt = crypto.randomBytes(16).toString("hex");
  const record: AdminAuthRecord = {
    email: newEmail.trim().toLowerCase(),
    salt,
    passwordHash: hashPassword(newPassword, salt),
    updatedAt: new Date().toISOString(),
    usingDefaultPassword: false,
  };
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
