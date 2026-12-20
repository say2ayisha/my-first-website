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

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: Boolean(process.env.VERCEL || process.env.FORCE_SECURE_COOKIE === "true"),
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
