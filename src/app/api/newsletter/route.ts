import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const trimmed = typeof email === "string" ? email.trim() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL;
    if (!webhookUrl) {
      return NextResponse.json(
        {
          ok: false,
          pendingConfiguration: true,
          error:
            "Newsletter service is not yet connected (NEWSLETTER_WEBHOOK_URL is not configured). Your email was validated, but no subscription has been stored.",
        },
        { status: 503 }
      );
    }

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmed, subscribedAt: new Date().toISOString() }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Newsletter provider rejected the request. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, message: "Thank you for subscribing to our updates." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process subscription request." },
      { status: 400 }
    );
  }
}
