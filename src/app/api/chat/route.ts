import { NextRequest, NextResponse } from "next/server";
import { createOrAppendCustomerChat, readChatThreads } from "@/lib/chatStore";
import { upsertCustomer } from "@/lib/customerStore";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const threadId = req.nextUrl.searchParams.get("threadId");
  if (!threadId) {
    return NextResponse.json({ thread: null }, { status: 200 });
  }
  const threads = await readChatThreads();
  const thread = threads.find((t) => t.threadId === threadId) || null;
  return NextResponse.json({ thread }, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const threadId = typeof body.threadId === "string" ? body.threadId.trim() : undefined;
    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const message = String(body.message || "").trim();

    if (!threadId) {
      if (customerName.length < 2) {
        return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }
    }

    if (message.length < 1) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const thread = await createOrAppendCustomerChat({
      threadId,
      source: "live_chat",
      customerName: customerName || "Website Visitor",
      customerEmail: customerEmail || "visitor@example.com",
      customerPhone,
      subject: "Live Customer Chat",
      message,
    });

    if (customerEmail && customerName) {
      await upsertCustomer({
        fullName: customerName,
        email: customerEmail,
        phone: customerPhone,
      });
    }

    return NextResponse.json({ thread }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to send chat message." }, { status: 400 });
  }
}
