import { NextRequest, NextResponse } from "next/server";
import {
  getAuthenticatedAdmin,
  readAdminAuth,
  updateAdminCredentials,
  verifyAdminCredentials,
  createSessionToken,
  ADMIN_SESSION_COOKIE,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const auth = await readAdminAuth();
  return NextResponse.json({
    authenticated: true,
    email: auth.email,
    usingDefaultPassword: auth.usingDefaultPassword,
  });
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { currentPassword, newEmail, newPassword } = await req.json();
    const valid = await verifyAdminCredentials(admin.email, String(currentPassword || ""));
    if (!valid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(newEmail || "").trim())) {
      return NextResponse.json(
        { error: "Please enter a valid new admin email." },
        { status: 400 }
      );
    }

    if (String(newPassword || "").length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    await updateAdminCredentials(String(newEmail), String(newPassword));
    const token = createSessionToken(String(newEmail).trim().toLowerCase());
    const res = NextResponse.json({
      ok: true,
      email: String(newEmail).trim().toLowerCase(),
      message: "Admin login credentials updated securely.",
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:" ||
      process.env.FORCE_SECURE_COOKIE === "true";

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: isHttps,
    });

    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update credentials.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
