import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  readAdminAuth,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const valid = await verifyAdminCredentials(String(email), String(password));
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const authRecord = await readAdminAuth();
    const token = createSessionToken(authRecord.email);

    const res = NextResponse.json({
      authenticated: true,
      email: authRecord.email,
      usingDefaultPassword: authRecord.usingDefaultPassword,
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
    const message = err instanceof Error ? err.message : "Login failed.";
    const status = message.includes("Admin login is locked") ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
