import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getUploadsDir } from "@/lib/cmsStore";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabaseAdmin";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  const filePath = path.join(getUploadsDir(), safeName);
  if (fs.existsSync(filePath)) {
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    const buffer = fs.readFileSync(filePath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = supabase.storage.from("media").getPublicUrl(safeName);
    if (data?.publicUrl) {
      return NextResponse.redirect(data.publicUrl, 302);
    }
  }

  return NextResponse.json({ error: "Media file not found." }, { status: 404 });
}
