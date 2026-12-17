import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { findOrderById, updateOrderAdmin } from "@/lib/serverOrders";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = findOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const reason = String(body.reason || "Cancelled / Refunded by administrator").trim();

  if (order.paymentMethod === "razorpay" && order.razorpayPaymentId && order.paymentStatus === "paid") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay API keys are not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to trigger an automatic gateway refund, or update the order status manually.",
        },
        { status: 503 }
      );
    }

    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(order.razorpayPaymentId)}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(order.totalAmount * 100),
          notes: { orderId: order.orderId, reason },
        }),
      }
    );

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      return NextResponse.json(
        { error: `Razorpay refund failed: ${errText}` },
        { status: 502 }
      );
    }

    const refundData = await rzpRes.json();
    const updated = updateOrderAdmin(id, {
      orderStatus: "refunded",
      paymentStatus: "refunded",
      razorpayRefundId: refundData.id,
      adminNotes: `${order.adminNotes ? `${order.adminNotes}\n` : ""}Refunded via Razorpay (${refundData.id}): ${reason}`,
    });

    return NextResponse.json({ ok: true, gatewayRefunded: true, order: updated });
  }

  // COD or unpaid order cancellation / manual refund
  const updated = updateOrderAdmin(id, {
    orderStatus: "cancelled",
    paymentStatus: order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
    adminNotes: `${order.adminNotes ? `${order.adminNotes}\n` : ""}Cancelled by admin: ${reason}`,
  });

  return NextResponse.json({
    ok: true,
    gatewayRefunded: false,
    order: updated,
    message:
      order.paymentMethod === "cod"
        ? "Cash on Delivery order cancelled."
        : "Order marked as cancelled.",
  });
}
