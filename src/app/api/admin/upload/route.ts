import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { getUploadsDir } from "@/lib/cmsStore";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabaseAdmin";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image size must be 10 MB or less." },
        { status: 400 }
      );
    }

    const originalExt = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_EXTENSIONS.has(originalExt)) {
      return NextResponse.json(
        { error: "Supported formats: JPG, JPEG, PNG, WEBP, GIF, SVG." },
        { status: 400 }
      );
    }

    const cleanBase =
      path
        .basename(file.name, originalExt)
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .slice(0, 40) || "image";
    const filename = `${cleanBase}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}${originalExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      const contentType = file.type || MIME_MAP[originalExt] || "application/octet-stream";

      // Ensure bucket exists on first upload
      const { data: buckets } = await supabase.storage.listBuckets();
      if (!buckets?.some((b) => b.name === "media")) {
        await supabase.storage.createBucket("media", { public: true });
      }

      const { error } = await supabase.storage
        .from("media")
        .upload(filename, buffer, {
          contentType,
          upsert: false,
        });

      if (error) {
        throw new Error(`Supabase storage upload error: ${error.message}`);
      }

      const { data: publicUrlData } = supabase.storage
        .from("media")
        .getPublicUrl(filename);

      return NextResponse.json(
        {
          ok: true,
          url: publicUrlData.publicUrl,
          filename,
        },
        { status: 201 }
      );
    }

    const targetPath = path.join(getUploadsDir(), filename);
    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json(
      {
        ok: true,
        url: `/api/media/${filename}`,
        filename,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
