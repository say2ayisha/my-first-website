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

export const dynamic = "force-dynamic";

interface BackupPayload {
  backupVersion: number;
  createdAt: string;
  label: string;
  cms: ReturnType<typeof readCmsDatabase>;
  orders: ReturnType<typeof readOrders>;
  customers: ReturnType<typeof readCustomers>;
  chats: ReturnType<typeof readChatThreads>;
}

function buildFullSnapshot(label: string): BackupPayload {
  return {
    backupVersion: 1,
    createdAt: new Date().toISOString(),
    label,
    cms: readCmsDatabase(),
    orders: readOrders(),
    customers: readCustomers(),
    chats: readChatThreads(),
  };
}

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const downloadFile = req.nextUrl.searchParams.get("download");
  if (downloadFile === "current") {
    const snapshot = buildFullSnapshot("Manual JSON Export");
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
    const body = await req.json();
    const action = body.action as "create" | "restore_file" | "restore_json" | "delete";

    if (action === "create") {
      const label = String(body.label || "Manual Snapshot").trim().slice(0, 80);
      const snapshot = buildFullSnapshot(label);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `backup-${stamp}.json`;
      fs.writeFileSync(
        path.join(getBackupsDir(), filename),
        JSON.stringify(snapshot, null, 2),
        "utf8"
      );
      return NextResponse.json({ ok: true, filename, snapshot }, { status: 201 });
    }

    if (action === "restore_file") {
      const safeName = path.basename(String(body.filename || ""));
      const fullPath = path.join(getBackupsDir(), safeName);
      if (!safeName || !fs.existsSync(fullPath)) {
        return NextResponse.json({ error: "Backup file not found." }, { status: 404 });
      }
      const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8")) as BackupPayload;
      if (!parsed.cms || !parsed.cms.published || !parsed.cms.draft) {
        return NextResponse.json({ error: "Invalid backup structure." }, { status: 400 });
      }
      // Save automatic pre-restore safety snapshot first
      const safety = buildFullSnapshot("Auto Safety Snapshot Before Restore");
      fs.writeFileSync(
        path.join(getBackupsDir(), `pre-restore-${Date.now()}.json`),
        JSON.stringify(safety, null, 2),
        "utf8"
      );

      writeCmsDatabase(parsed.cms);
      if (Array.isArray(parsed.orders)) writeOrders(parsed.orders);
      if (Array.isArray(parsed.customers)) writeCustomers(parsed.customers);
      if (Array.isArray(parsed.chats)) writeChatThreads(parsed.chats);

      return NextResponse.json({ ok: true, message: `Restored backup: ${safeName}` });
    }

    if (action === "restore_json") {
      const parsed = body.payload as BackupPayload;
      if (!parsed || !parsed.cms || !parsed.cms.published || !parsed.cms.draft) {
        return NextResponse.json({ error: "Invalid backup JSON file." }, { status: 400 });
      }
      const safety = buildFullSnapshot("Auto Safety Snapshot Before Import");
      fs.writeFileSync(
        path.join(getBackupsDir(), `pre-import-${Date.now()}.json`),
        JSON.stringify(safety, null, 2),
        "utf8"
      );

      writeCmsDatabase(parsed.cms);
      if (Array.isArray(parsed.orders)) writeOrders(parsed.orders);
      if (Array.isArray(parsed.customers)) writeCustomers(parsed.customers);
      if (Array.isArray(parsed.chats)) writeChatThreads(parsed.chats);

      return NextResponse.json({ ok: true, message: "Full backup restored successfully." });
    }

    if (action === "delete") {
      const safeName = path.basename(String(body.filename || ""));
      const fullPath = path.join(getBackupsDir(), safeName);
      if (!safeName || !fs.existsSync(fullPath)) {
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
