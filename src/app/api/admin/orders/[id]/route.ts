import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  deleteOrderById,
  findOrderById,
  OrderLifecycleStatus,
  updateOrderAdmin,
} from "@/lib/serverOrders";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await findOrderById(id);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const body = await req.json();
  const updated = await updateOrderAdmin(id, {
    orderStatus: body.orderStatus as OrderLifecycleStatus | undefined,
    paymentStatus: body.paymentStatus,
    adminNotes: typeof body.adminNotes === "string" ? body.adminNotes : existing.adminNotes,
    trackingNumber:
      typeof body.trackingNumber === "string" ? body.trackingNumber : existing.trackingNumber,
  });

  return NextResponse.json({ order: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteOrderById(id);
  if (!deleted) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
