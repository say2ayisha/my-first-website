"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, Send, Trash2 } from "lucide-react";
import type { ChatThread } from "@/lib/chatStore";

interface AdminInboxTabProps {
  onUnreadCountChange?: (count: number) => void;
}

export function AdminInboxTab({ onUnreadCountChange }: AdminInboxTabProps) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "replied" | "resolved">(
    "all"
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadThreads = async () => {
    try {
      const res = await fetch("/api/admin/chats", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const list = (json.threads || []) as ChatThread[];
        setThreads(list);
        const unread = list.filter((t) => t.unreadByAdmin).length;
        onUnreadCountChange?.(unread);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThreads();
    const timer = setInterval(loadThreads, 8000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedThread = threads.find((t) => t.threadId === selectedId) || null;

  const handleSelectThread = async (thread: ChatThread) => {
    setSelectedId(thread.threadId);
    if (thread.unreadByAdmin) {
      await fetch(`/api/admin/chats/${encodeURIComponent(thread.threadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: thread.status, unreadByAdmin: false }),
      });
      loadThreads();
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch(
        `/api/admin/chats/${encodeURIComponent(selectedThread.threadId)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      if (res.ok) {
        setReplyText("");
        await loadThreads();
      }
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (
    threadId: string,
    status: ChatThread["status"]
  ) => {
    await fetch(`/api/admin/chats/${encodeURIComponent(threadId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, unreadByAdmin: false }),
    });
    await loadThreads();
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    const res = await fetch(`/api/admin/chats/${encodeURIComponent(confirmDeleteId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (selectedId === confirmDeleteId) setSelectedId(null);
      await loadThreads();
    }
    setConfirmDeleteId(null);
  };

  const filtered = threads.filter((t) =>
    filterStatus === "all" ? true : t.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-brand-black">
            Customer Chat & Enquiry Inbox
          </h2>
          <p className="mt-1 text-xs text-brand-charcoal/80">
            Live messages from the storefront chat widget and Contact Us form appear here.
            Replies sent here appear immediately in the customer&apos;s chat window.
          </p>
        </div>

        <button
          type="button"
          onClick={loadThreads}
          className="inline-flex h-10 items-center gap-2 border border-brand-black px-4 text-xs font-medium uppercase tracking-wider hover:bg-brand-black hover:text-brand-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Inbox
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(["all", "open", "replied", "resolved"] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-1.5 text-xs font-medium uppercase tracking-wider ${
              filterStatus === status
                ? "bg-brand-black text-brand-white"
                : "border border-brand-lightgrey bg-brand-white text-brand-black"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-brand-charcoal">Loading messages...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-brand-lightgrey bg-brand-offwhite p-12 text-center text-sm text-brand-charcoal">
          No enquiries or chat messages in this view yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Thread List */}
          <div className="divide-y divide-brand-lightgrey border border-brand-lightgrey bg-brand-white lg:col-span-5">
            {filtered.map((thread) => (
              <button
                key={thread.threadId}
                type="button"
                onClick={() => handleSelectThread(thread)}
                className={`flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-brand-offwhite ${
                  selectedId === thread.threadId ? "bg-brand-offwhite" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {thread.unreadByAdmin && (
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    )}
                    <p className="truncate text-sm font-semibold text-brand-black">
                      {thread.customerName}
                    </p>
                  </div>
                  <p className="truncate text-xs text-brand-charcoal">{thread.subject}</p>
                  <p className="mt-1 truncate text-[11px] text-brand-charcoal/70">
                    {thread.messages[thread.messages.length - 1]?.text}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="border border-brand-lightgrey bg-brand-offwhite px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {thread.status}
                  </span>
                  <p className="mt-1 text-[10px] text-brand-charcoal/60">
                    {thread.source === "live_chat" ? "Live Chat" : "Contact Form"}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Conversation Viewer */}
          <div className="flex flex-col border border-brand-lightgrey bg-brand-white lg:col-span-7">
            {!selectedThread ? (
              <p className="p-16 text-center text-sm text-brand-charcoal/70">
                Select a conversation to view message history and send a reply.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-lightgrey p-5">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-brand-black">
                      {selectedThread.customerName} — {selectedThread.subject}
                    </h3>
                    <p className="text-xs text-brand-charcoal">
                      {selectedThread.customerEmail}
                      {selectedThread.customerPhone ? ` · ${selectedThread.customerPhone}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedThread.status}
                      onChange={(e) =>
                        handleStatusChange(
                          selectedThread.threadId,
                          e.target.value as ChatThread["status"]
                        )
                      }
                      className="h-8 border border-brand-lightgrey bg-brand-offwhite px-2 text-xs uppercase"
                    >
                      <option value="open">Open</option>
                      <option value="replied">Replied</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedThread.threadId)}
                      aria-label="Delete thread"
                      className="border border-red-300 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="max-h-96 flex-1 space-y-3 overflow-y-auto bg-brand-offwhite p-5">
                  {selectedThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === "admin" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-3 text-xs leading-relaxed ${
                          msg.sender === "admin"
                            ? "bg-brand-black text-brand-white"
                            : "border border-brand-lightgrey bg-brand-white text-brand-black"
                        }`}
                      >
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-70">
                          {msg.sender === "admin" ? "Admin Support" : selectedThread.customerName} ·{" "}
                          {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reply Form */}
                <form
                  onSubmit={handleSendReply}
                  className="flex gap-2 border-t border-brand-lightgrey p-4"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply to customer..."
                    className="h-10 flex-1 border border-brand-lightgrey bg-brand-offwhite px-3 text-sm focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !replyText.trim()}
                    className="inline-flex h-10 items-center gap-2 bg-brand-black px-5 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Reply
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Delete Conversation?</h3>
            <p className="mt-2 text-xs text-brand-charcoal">
              Permanently remove enquiry thread <strong>{confirmDeleteId}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="h-9 bg-red-700 px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
