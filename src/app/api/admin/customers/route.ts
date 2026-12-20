import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { readCustomers, upsertCustomer } from "@/lib/customerStore";
import { readOrders } from "@/lib/serverOrders";
import { readChatThreads } from "@/lib/chatStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const [customers, orders, threads] = await Promise.all([
    readCustomers(),
    readOrders(),
    readChatThreads(),
  ]);

  const enriched = customers.map((c) => {
    const customerOrders = orders.filter(
      (o) => o.customer.email.toLowerCase() === c.email.toLowerCase()
    );
    const customerThreads = threads.filter(
      (t) => t.customerEmail.toLowerCase() === c.email.toLowerCase()
    );
    const totalSpent = Number(
      customerOrders
        .filter((o) => o.orderStatus !== "cancelled" && o.orderStatus !== "refunded")
        .reduce((sum, o) => sum + o.totalAmount, 0)
        .toFixed(2)
    );

    return {
      ...c,
      orderCount: customerOrders.length,
      totalSpent,
      orders: customerOrders,
      enquiriesCount: customerThreads.length,
      enquiries: customerThreads,
    };
  });

  return NextResponse.json({ customers: enriched });
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid full name and email are required." },
        { status: 400 }
      );
    }

    const record = await upsertCustomer({
      fullName,
      email,
      phone: String(body.phone || ""),
      addressLine1: String(body.addressLine1 || ""),
      addressLine2: String(body.addressLine2 || ""),
      city: String(body.city || ""),
      state: String(body.state || ""),
      pincode: String(body.pincode || ""),
    });

    return NextResponse.json({ customer: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save customer." }, { status: 400 });
  }
}
