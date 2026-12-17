import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, PREVIEW_MODE_COOKIE } from "@/lib/adminAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_SESSION_COOKIE);
  res.cookies.delete(PREVIEW_MODE_COOKIE);
  return res;
}
