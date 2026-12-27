import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  getBackupsDir,
  readCmsDatabase,
  writeCmsDatabase,
} from "@/lib/cmsStore";
import { readOrders, writeOrders } from "@/lib/serverOrders";
import { readCustomers, writeCustomers } from "@/lib/customerStore";
import { readChatThreads, writeChatThreads } from "@/lib/chatStore";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";
import type { CmsDatabaseFile } from "@/lib/cmsTypes";
import type { StoredOrder } from "@/lib/serverOrders";
import type { CustomerRecord } from "@/lib/customerStore";
import type { ChatThread } from "@/lib/chatStore";

export const dynamic = "force-dynamic";

interface BackupPayload {
  backupVersion: number;
  createdAt: string;
  label: string;
  cms: CmsDatabaseFile;
  orders: StoredOrder[];
  customers: CustomerRecord[];
  chats: ChatThread[];
}

async function buildFullSnapshot(label: string): Promise<BackupPayload> {
  const [cms, orders, customers, chats] = await Promise.all([
    readCmsDatabase(),
    readOrders(),
    readCustomers(),
    readChatThreads(),
  ]);

  return {
    backupVersion: 1,
    createdAt: new Date().toISOString(),
    label,
    cms,
    orders,
    customers,
    chats,
  };
}

async function saveBackupSnapshot(filename: string, snapshot: BackupPayload): Promise<void> {
  const serialized = JSON.stringify(snapshot, null, 2);
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("site_backups").upsert({
      id: filename,
      label: snapshot.label,
      created_at: snapshot.createdAt,
      size_bytes: Buffer.byteLength(serialized, "utf8"),
      payload: snapshot,
    });
    if (error) {
      throw new Error(`Supabase backup write error: ${error.message}`);
    }
    return;
  }

  fs.writeFileSync(path.join(getBackupsDir(), filename), serialized, "utf8");
}

async function restoreBackupPayload(parsed: BackupPayload): Promise<void> {
  await writeCmsDatabase(parsed.cms);
  if (Array.isArray(parsed.orders)) await writeOrders(parsed.orders);
  if (Array.isArray(parsed.customers)) await writeCustomers(parsed.customers);
  if (Array.isArray(parsed.chats)) await writeChatThreads(parsed.chats);
}

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const downloadFile = req.nextUrl.searchParams.get("download");
  if (downloadFile === "current") {
    const snapshot = await buildFullSnapshot("Manual JSON Export");
    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="website-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  }

  if (downloadFile) {
    const safeName = path.basename(downloadFile);
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      const { data } = await supabase
        .from("site_backups")
        .select("payload")
        .eq("id", safeName)
        .maybeSingle();
      if (!data) {
        return NextResponse.json({ error: "Backup file not found." }, { status: 404 });
      }
      return new NextResponse(JSON.stringify(data.payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="${safeName}"`,
        },
      });
    }

    const fullPath = path.join(getBackupsDir(), safeName);
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "Backup file not found." }, { status: 404 });
    }
    const content = fs.readFileSync(fullPath, "utf8");
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${safeName}"`,
      },
    });
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("site_backups")
      .select("id, label, created_at, size_bytes")
      .order("created_at", { ascending: false });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const backups = (data || []).map((row) => ({
      filename: String(row.id),
      label: String(row.label),
      createdAt: String(row.created_at),
      sizeBytes: Number(row.size_bytes || 0),
    }));
    return NextResponse.json({ backups });
  }

  const dir = getBackupsDir();
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .reverse()
    .map((filename) => {
      const fullPath = path.join(dir, filename);
      const stat = fs.statSync(fullPath);
      let label = filename;
      let createdAt = stat.mtime.toISOString();
      try {
        const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8")) as BackupPayload;
        label = parsed.label || filename;
        createdAt = parsed.createdAt || createdAt;
      } catch {
        // Use stat fallback
      }
      return {
        filename,
        label,
        createdAt,
        sizeBytes: stat.size,
      };
    });

  return NextResponse.json({ backups: files });
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    assertPersistentStorageReady();
    const body = await req.json();
    const action = body.action as "create" | "restore_file" | "restore_json" | "delete";

    if (action === "create") {
      const label = String(body.label || "Manual Snapshot").trim().slice(0, 80);
      const snapshot = await buildFullSnapshot(label);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `backup-${stamp}.json`;
      await saveBackupSnapshot(filename, snapshot);
      return NextResponse.json({ ok: true, filename, snapshot }, { status: 201 });
    }

    if (action === "restore_file") {
      const safeName = path.basename(String(body.filename || ""));
      let parsed: BackupPayload | null = null;

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdmin();
        const { data } = await supabase
          .from("site_backups")
          .select("payload")
          .eq("id", safeName)
          .maybeSingle();
        parsed = (data?.payload as BackupPayload) || null;
      } else {
        const fullPath = path.join(getBackupsDir(), safeName);
        if (safeName && fs.existsSync(fullPath)) {
          parsed = JSON.parse(fs.readFileSync(fullPath, "utf8")) as BackupPayload;
        }
      }

      if (!parsed || !parsed.cms || !parsed.cms.published || !parsed.cms.draft) {
        return NextResponse.json(
          { error: "Backup file not found or invalid structure." },
          { status: 404 }
        );
      }

      const safety = await buildFullSnapshot("Auto Safety Snapshot Before Restore");
      await saveBackupSnapshot(`pre-restore-${Date.now()}.json`, safety);
      await restoreBackupPayload(parsed);

      return NextResponse.json({ ok: true, message: `Restored backup: ${safeName}` });
    }

    if (action === "restore_json") {
      const parsed = body.payload as BackupPayload;
      if (!parsed || !parsed.cms || !parsed.cms.published || !parsed.cms.draft) {
        return NextResponse.json({ error: "Invalid backup JSON file." }, { status: 400 });
      }
      const safety = await buildFullSnapshot("Auto Safety Snapshot Before Import");
      await saveBackupSnapshot(`pre-import-${Date.now()}.json`, safety);
      await restoreBackupPayload(parsed);

      return NextResponse.json({ ok: true, message: "Full backup restored successfully." });
    }

    if (action === "delete") {
      const safeName = path.basename(String(body.filename || ""));
      if (!safeName) {
        return NextResponse.json({ error: "Backup file not found." }, { status: 404 });
      }
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseAdmin();
        await supabase.from("site_backups").delete().eq("id", safeName);
        return NextResponse.json({ ok: true });
      }
      const fullPath = path.join(getBackupsDir(), safeName);
      if (!fs.existsSync(fullPath)) {
        return NextResponse.json({ error: "Backup file not found." }, { status: 404 });
      }
      fs.unlinkSync(fullPath);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported backup action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Backup operation failed." }, { status: 400 });
  }
}
