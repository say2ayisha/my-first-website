import { NextResponse } from "next/server";
import { getDraftSiteData, getPublishedSiteData } from "@/lib/cmsStore";
import { isDraftPreviewActive } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const preview = await isDraftPreviewActive();
  const data = preview ? getDraftSiteData() : getPublishedSiteData();
  return NextResponse.json({
    previewMode: preview,
    data,
  });
}
