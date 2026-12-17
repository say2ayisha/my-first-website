import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getDataDir } from "@/lib/dataDir";

export interface ChatMessage {
  id: string;
  sender: "customer" | "admin";
  text: string;
  createdAt: string;
}

export interface ChatThread {
  threadId: string;
  source: "live_chat" | "contact_form";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subject: string;
  status: "open" | "replied" | "resolved";
  unreadByAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const DATA_DIR = getDataDir();
const CHATS_FILE = path.join(DATA_DIR, "chats.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readChatThreads(): ChatThread[] {
  ensureDir();
  if (!fs.existsSync(CHATS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(CHATS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeChatThreads(threads: ChatThread[]): void {
  ensureDir();
  const tmp = `${CHATS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(threads, null, 2), "utf8");
  fs.renameSync(tmp, CHATS_FILE);
}

export function createOrAppendCustomerChat(input: {
  threadId?: string;
  source?: "live_chat" | "contact_form";
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  subject?: string;
  message: string;
}): ChatThread {
  const threads = readChatThreads();
  const now = new Date().toISOString();
  const msg: ChatMessage = {
    id: `msg-${crypto.randomBytes(4).toString("hex")}`,
    sender: "customer",
    text: input.message.trim(),
    createdAt: now,
  };

  if (input.threadId) {
    const idx = threads.findIndex((t) => t.threadId === input.threadId);
    if (idx >= 0) {
      const existing = threads[idx];
      existing.messages.push(msg);
      existing.updatedAt = now;
      existing.status = "open";
      existing.unreadByAdmin = true;
      threads[idx] = existing;
      writeChatThreads(threads);
      return existing;
    }
  }

  const newThread: ChatThread = {
    threadId: `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`,
    source: input.source || "live_chat",
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    customerPhone: (input.customerPhone || "").trim(),
    subject: (input.subject || "Website Live Chat Enquiry").trim(),
    status: "open",
    unreadByAdmin: true,
    createdAt: now,
    updatedAt: now,
    messages: [msg],
  };

  threads.unshift(newThread);
  writeChatThreads(threads);
  return newThread;
}

export function addAdminReplyToThread(threadId: string, replyText: string): ChatThread | null {
  const threads = readChatThreads();
  const idx = threads.findIndex((t) => t.threadId === threadId);
  if (idx < 0) return null;

  const now = new Date().toISOString();
  threads[idx].messages.push({
    id: `msg-${crypto.randomBytes(4).toString("hex")}`,
    sender: "admin",
    text: replyText.trim(),
    createdAt: now,
  });
  threads[idx].status = "replied";
  threads[idx].unreadByAdmin = false;
  threads[idx].updatedAt = now;
  writeChatThreads(threads);
  return threads[idx];
}

export function updateThreadStatus(
  threadId: string,
  status: ChatThread["status"],
  unreadByAdmin?: boolean
): ChatThread | null {
  const threads = readChatThreads();
  const idx = threads.findIndex((t) => t.threadId === threadId);
  if (idx < 0) return null;

  threads[idx].status = status;
  if (typeof unreadByAdmin === "boolean") {
    threads[idx].unreadByAdmin = unreadByAdmin;
  }
  threads[idx].updatedAt = new Date().toISOString();
  writeChatThreads(threads);
  return threads[idx];
}

export function deleteChatThread(threadId: string): boolean {
  const threads = readChatThreads();
  const next = threads.filter((t) => t.threadId !== threadId);
  if (next.length === threads.length) return false;
  writeChatThreads(next);
  return true;
}
