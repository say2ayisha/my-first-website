import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getDataDir } from "@/lib/dataDir";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";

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

function mapRowToThread(row: Record<string, unknown>): ChatThread {
  return {
    threadId: String(row.thread_id),
    source: (row.source as ChatThread["source"]) || "live_chat",
    customerName: String(row.customer_name || ""),
    customerEmail: String(row.customer_email || ""),
    customerPhone: String(row.customer_phone || ""),
    subject: String(row.subject || "Website Live Chat Enquiry"),
    status: (row.status as ChatThread["status"]) || "open",
    unreadByAdmin: Boolean(row.unread_by_admin),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    messages: (row.messages as ChatMessage[]) || [],
  };
}

function mapThreadToRow(t: ChatThread) {
  return {
    thread_id: t.threadId,
    source: t.source,
    customer_name: t.customerName,
    customer_email: t.customerEmail,
    customer_phone: t.customerPhone,
    subject: t.subject,
    status: t.status,
    unread_by_admin: t.unreadByAdmin,
    messages: t.messages,
    created_at: t.createdAt,
    updated_at: t.updatedAt,
  };
}

export async function readChatThreads(): Promise<ChatThread[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("chat_threads")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) {
        throw new Error(`Supabase chat_threads read error: ${error.message}`);
      }
      return (data || []).map((r) => mapRowToThread(r as Record<string, unknown>));
    } catch (err) {
      console.error("[chatStore] Falling back to local chat threads:", err);
    }
  }

  ensureDir();
  if (!fs.existsSync(CHATS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(CHATS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeChatThreads(threads: ChatThread[]): Promise<void> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("chat_threads").delete().neq("thread_id", "");
    if (threads.length > 0) {
      const { error } = await supabase
        .from("chat_threads")
        .upsert(threads.map(mapThreadToRow), { onConflict: "thread_id" });
      if (error) {
        throw new Error(`Supabase chat_threads write error: ${error.message}`);
      }
    }
    return;
  }

  ensureDir();
  const tmp = `${CHATS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(threads, null, 2), "utf8");
  fs.renameSync(tmp, CHATS_FILE);
}

export async function createOrAppendCustomerChat(input: {
  threadId?: string;
  source?: "live_chat" | "contact_form";
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  subject?: string;
  message: string;
}): Promise<ChatThread> {
  assertPersistentStorageReady();
  const now = new Date().toISOString();
  const msg: ChatMessage = {
    id: `msg-${crypto.randomBytes(4).toString("hex")}`,
    sender: "customer",
    text: input.message.trim(),
    createdAt: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    if (input.threadId) {
      const { data: existingRow } = await supabase
        .from("chat_threads")
        .select("*")
        .eq("thread_id", input.threadId)
        .maybeSingle();

      if (existingRow) {
        const existing = mapRowToThread(existingRow as Record<string, unknown>);
        existing.messages.push(msg);
        existing.updatedAt = now;
        existing.status = "open";
        existing.unreadByAdmin = true;
        const { error } = await supabase
          .from("chat_threads")
          .update(mapThreadToRow(existing))
          .eq("thread_id", existing.threadId);
        if (error) {
          throw new Error(`Supabase chat update error: ${error.message}`);
        }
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

    const { error } = await supabase
      .from("chat_threads")
      .insert(mapThreadToRow(newThread));
    if (error) {
      throw new Error(`Supabase chat insert error: ${error.message}`);
    }
    return newThread;
  }

  const threads = await readChatThreads();
  if (input.threadId) {
    const idx = threads.findIndex((t) => t.threadId === input.threadId);
    if (idx >= 0) {
      const existing = threads[idx];
      existing.messages.push(msg);
      existing.updatedAt = now;
      existing.status = "open";
      existing.unreadByAdmin = true;
      threads[idx] = existing;
      await writeChatThreads(threads);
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
  await writeChatThreads(threads);
  return newThread;
}

export async function addAdminReplyToThread(
  threadId: string,
  replyText: string
): Promise<ChatThread | null> {
  assertPersistentStorageReady();
  const now = new Date().toISOString();
  const replyMsg: ChatMessage = {
    id: `msg-${crypto.randomBytes(4).toString("hex")}`,
    sender: "admin",
    text: replyText.trim(),
    createdAt: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data: existingRow } = await supabase
      .from("chat_threads")
      .select("*")
      .eq("thread_id", threadId)
      .maybeSingle();
    if (!existingRow) return null;
    const thread = mapRowToThread(existingRow as Record<string, unknown>);
    thread.messages.push(replyMsg);
    thread.status = "replied";
    thread.unreadByAdmin = false;
    thread.updatedAt = now;
    const { error } = await supabase
      .from("chat_threads")
      .update(mapThreadToRow(thread))
      .eq("thread_id", threadId);
    if (error) {
      throw new Error(`Supabase chat reply error: ${error.message}`);
    }
    return thread;
  }

  const threads = await readChatThreads();
  const idx = threads.findIndex((t) => t.threadId === threadId);
  if (idx < 0) return null;

  threads[idx].messages.push(replyMsg);
  threads[idx].status = "replied";
  threads[idx].unreadByAdmin = false;
  threads[idx].updatedAt = now;
  await writeChatThreads(threads);
  return threads[idx];
}

export async function updateThreadStatus(
  threadId: string,
  status: ChatThread["status"],
  unreadByAdmin?: boolean
): Promise<ChatThread | null> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data: existingRow } = await supabase
      .from("chat_threads")
      .select("*")
      .eq("thread_id", threadId)
      .maybeSingle();
    if (!existingRow) return null;
    const thread = mapRowToThread(existingRow as Record<string, unknown>);
    thread.status = status;
    if (typeof unreadByAdmin === "boolean") {
      thread.unreadByAdmin = unreadByAdmin;
    }
    thread.updatedAt = new Date().toISOString();
    const { error } = await supabase
      .from("chat_threads")
      .update(mapThreadToRow(thread))
      .eq("thread_id", threadId);
    if (error) {
      throw new Error(`Supabase chat status update error: ${error.message}`);
    }
    return thread;
  }

  const threads = await readChatThreads();
  const idx = threads.findIndex((t) => t.threadId === threadId);
  if (idx < 0) return null;

  threads[idx].status = status;
  if (typeof unreadByAdmin === "boolean") {
    threads[idx].unreadByAdmin = unreadByAdmin;
  }
  threads[idx].updatedAt = new Date().toISOString();
  await writeChatThreads(threads);
  return threads[idx];
}

export async function deleteChatThread(threadId: string): Promise<boolean> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("chat_threads")
      .delete()
      .eq("thread_id", threadId)
      .select("thread_id");
    return Boolean(data && data.length > 0);
  }

  const threads = await readChatThreads();
  const next = threads.filter((t) => t.threadId !== threadId);
  if (next.length === threads.length) return false;
  await writeChatThreads(next);
  return true;
}
