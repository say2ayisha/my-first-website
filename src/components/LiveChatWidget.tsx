"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, Send, X } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import type { ChatThread } from "@/lib/chatStore";

const THREAD_STORAGE_KEY = "atelier_surface_chat_thread_id";

export function LiveChatWidget() {
  const pathname = usePathname();
  const { data } = useStorefront();
  const [isOpen, setIsOpen] = useState(false);
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [threadId, setThreadId] = useState<string>("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedId = window.localStorage.getItem(THREAD_STORAGE_KEY);
      if (savedId) {
        setThreadId(savedId);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (!threadId || !isOpen) return;
    let active = true;

    const loadThread = async () => {
      try {
        const res = await fetch(`/api/chat?threadId=${encodeURIComponent(threadId)}`, {
          cache: "no-store",
        });
        if (res.ok && active) {
          const json = await res.json();
          if (json.thread) {
            setThread(json.thread);
          } else {
            // Thread was deleted by admin
            setThread(null);
            setThreadId("");
            window.localStorage.removeItem(THREAD_STORAGE_KEY);
          }
        }
      } catch {
        // Ignore polling errors
      }
    };

    loadThread();
    const timer = setInterval(loadThread, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [threadId, isOpen]);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [thread?.messages.length, isOpen]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!threadId) {
      if (name.trim().length < 2) {
        setError("Please enter your name.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }
    }

    if (!message.trim()) {
      setError("Please enter a message.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: threadId || undefined,
          customerName: name.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Could not send message.");
      }

      setThread(json.thread);
      setThreadId(json.thread.threadId);
      setMessage("");
      try {
        window.localStorage.setItem(THREAD_STORAGE_KEY, json.thread.threadId);
      } catch {
        // Ignore
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleStartNewChat = () => {
    setThread(null);
    setThreadId("");
    setMessage("");
    setError(null);
    try {
      window.localStorage.removeItem(THREAD_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const cleanWhatsapp = data.company.whatsappNumber.replace(/[^\d]/g, "");

  return (
    <div className="fixed bottom-5 left-5 z-40 sm:bottom-6 sm:left-6">
      {isOpen ? (
        <div className="flex max-h-[82vh] w-[calc(100vw-2.5rem)] flex-col border border-brand-black bg-brand-white shadow-subtle sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between bg-brand-black px-4 py-3.5 text-brand-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                {data.company.brandName} Support
              </p>
              <p className="text-[11px] text-brand-white/75">
                Ask about paints, finishes, or orders
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close customer chat"
              className="p-1 text-brand-white/80 hover:text-brand-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages / Form Body */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-brand-offwhite p-4">
            {!thread ? (
              <p className="border border-brand-lightgrey bg-brand-white p-3 text-xs leading-relaxed text-brand-charcoal">
                Send a message directly to our team. You can continue the conversation right here
                and view replies from our support desk.
              </p>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-brand-charcoal/70">
                  <span>Enquiry: {thread.threadId}</span>
                  <button
                    type="button"
                    onClick={handleStartNewChat}
                    className="underline hover:text-brand-black"
                  >
                    New Chat
                  </button>
                </div>

                {thread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === "customer" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.sender === "customer"
                          ? "bg-brand-black text-brand-white"
                          : "border border-brand-lightgrey bg-brand-white text-brand-black"
                      }`}
                    >
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-70">
                        {msg.sender === "customer" ? thread.customerName : data.company.brandName}
                      </p>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="space-y-2.5 border-t border-brand-lightgrey bg-brand-white p-3.5">
            {!thread && (
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  aria-label="Your Name"
                  className="h-9 border border-brand-lightgrey bg-brand-offwhite px-3 text-xs text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email *"
                    aria-label="Email Address"
                    className="h-9 border border-brand-lightgrey bg-brand-offwhite px-3 text-xs text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (Optional)"
                    aria-label="Phone Number"
                    className="h-9 border border-brand-lightgrey bg-brand-offwhite px-3 text-xs text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && <p className="text-[11px] text-red-700">{error}</p>}

            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                aria-label="Chat message"
                className="h-10 flex-1 border border-brand-lightgrey bg-brand-offwhite px-3 text-xs text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Send message"
                className="inline-flex h-10 items-center justify-center bg-brand-black px-3.5 text-brand-white transition-colors hover:bg-brand-charcoal disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            {cleanWhatsapp.length >= 10 && !/^0+$/.test(cleanWhatsapp) && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-[11px] text-brand-charcoal underline underline-offset-2 hover:text-brand-black"
              >
                Chat via WhatsApp ({data.company.whatsappNumber})
              </a>
            )}
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open customer support chat"
          className="inline-flex h-12 items-center gap-2.5 border border-brand-black bg-brand-black px-4 text-xs font-medium uppercase tracking-[0.14em] text-brand-white shadow-subtle transition-colors hover:bg-brand-charcoal"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Chat & Enquiry</span>
        </button>
      )}
    </div>
  );
}
