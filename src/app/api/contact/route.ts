import { NextRequest, NextResponse } from "next/server";
import { createOrAppendCustomerChat } from "@/lib/chatStore";
import { upsertCustomer } from "@/lib/customerStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (fullName.length < 2) {
      return NextResponse.json({ ok: false, error: "Please enter your full name." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
    }
    if (phone.replace(/[^\d]/g, "").length < 10) {
      return NextResponse.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
    }
    if (subject.length < 2) {
      return NextResponse.json({ ok: false, error: "Please enter a subject." }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Please enter a message of at least 10 characters." },
        { status: 400 }
      );
    }

    // Save enquiry into persistent inbox & customer directory so admin can respond inside /admin
    const thread = createOrAppendCustomerChat({
      source: "contact_form",
      customerName: fullName,
      customerEmail: email,
      customerPhone: phone,
      subject,
      message,
    });

    upsertCustomer({
      fullName,
      email,
      phone,
    });

    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            threadId: thread.threadId,
            fullName,
            email,
            phone,
            subject,
            message,
            submittedAt: new Date().toISOString(),
          }),
        });
      } catch {
        // Enquiry is safely persisted in local Admin Inbox even if external webhook fails
      }
    }

    return NextResponse.json(
      {
        ok: true,
        threadId: thread.threadId,
        message:
          "Your enquiry has been received and logged in our customer support inbox. Our team will respond shortly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process contact inquiry." },
      { status: 400 }
    );
  }
}
