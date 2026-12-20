import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  discardDraftChanges,
  readCmsDatabase,
  saveDraftSiteData,
} from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = await readCmsDatabase();
  return NextResponse.json(db);
}

export async function PUT(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body.draft) {
      return NextResponse.json({ error: "Missing draft payload." }, { status: 400 });
    }
    const updated = await saveDraftSiteData(body.draft);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to save draft changes." }, { status: 400 });
  }
}

export async function DELETE() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const updated = await discardDraftChanges();
  return NextResponse.json(updated);
}
