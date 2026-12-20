import { NextRequest, NextResponse } from "next/server";
import { computeVerifiedOrderTotals, generateOrderId } from "@/lib/serverOrders";

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Razorpay live payment activation is pending configuration. Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID in .env.local.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const totals = await computeVerifiedOrderTotals(body.items);
    const receiptId = generateOrderId();
    const amountInPaise = Math.round(totals.totalAmount * 100);

    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: receiptId,
        notes: {
          source: "atelier-surface-ecommerce",
        },
      }),
    });

    if (!rzpResponse.ok) {
      const errText = await rzpResponse.text();
      return NextResponse.json(
        { error: `Razorpay order creation failed: ${errText}` },
        { status: 502 }
      );
    }

    const rzpOrder = await rzpResponse.json();

    return NextResponse.json({
      configured: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      receiptId,
      verifiedTotals: totals,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not initialize payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
