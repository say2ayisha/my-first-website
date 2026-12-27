import { NextResponse } from "next/server";
import { getAdminSecurityHealth } from "@/lib/adminAuth";
import { getSupabaseHealthStatus } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await getSupabaseHealthStatus();
  const auth = getAdminSecurityHealth();
  return NextResponse.json({
    ok: supabase.connected || !auth.isProduction,
    environment: auth.isProduction ? "vercel-production" : "local",
    supabase,
    auth: {
      adminCredentialsConfigured: auth.explicitEnvCredentials || !auth.isProduction,
      sessionSecretConfigured: auth.sessionSecretConfigured,
    },
  });
}
