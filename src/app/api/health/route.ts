import { NextResponse } from "next/server";
import { getSupabaseHealthStatus } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await getSupabaseHealthStatus();
  return NextResponse.json({
    ok: true,
    supabase,
  });
}
