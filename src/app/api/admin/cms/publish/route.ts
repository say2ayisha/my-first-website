import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { publishDraftSiteData } from "@/lib/cmsStore";

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const updated = await publishDraftSiteData(body.draft);
    return NextResponse.json({
      ok: true,
      ...updated,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to publish website.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
