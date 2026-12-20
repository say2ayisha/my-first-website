import { NextRequest, NextResponse } from "next/server";
import { findOrderById } from "@/lib/serverOrders";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await findOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order }, { status: 200 });
}
