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
  } catch {
    return NextResponse.json({ error: "Failed to publish website." }, { status: 400 });
  }
}
