import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin, PREVIEW_MODE_COOKIE } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { enabled } = await req.json();
  const res = NextResponse.json({ previewMode: Boolean(enabled) });

  if (enabled) {
    res.cookies.set(PREVIEW_MODE_COOKIE, "draft", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 4,
    });
  } else {
    res.cookies.delete(PREVIEW_MODE_COOKIE);
  }

  return res;
}
