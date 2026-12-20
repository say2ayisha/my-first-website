import { NextRequest, NextResponse } from "next/server";
import {
  computeVerifiedOrderTotals,
  generateOrderId,
  saveOrder,
  StoredOrder,
  verifyRazorpaySignature,
} from "@/lib/serverOrders";

export async function POST(req: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay server secret is not configured." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customer,
      items,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment verification parameters." },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      keySecret
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Payment signature verification failed. Order was not confirmed." },
        { status: 400 }
      );
    }

    const totals = await computeVerifiedOrderTotals(items);
    const order: StoredOrder = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      paymentMethod: "razorpay",
      paymentStatus: "paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      customer,
      items: totals.items,
      subtotal: totals.subtotal,
      shippingCharges: totals.shippingCharges,
      totalAmount: totals.totalAmount,
      currency: "INR",
    };

    await saveOrder(order);

    return NextResponse.json({ verified: true, order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
