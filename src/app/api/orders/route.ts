import { NextRequest, NextResponse } from "next/server";
import {
  computeVerifiedOrderTotals,
  CustomerShippingInput,
  generateOrderId,
  saveOrder,
  StoredOrder,
} from "@/lib/serverOrders";
import { getPublishedSiteData } from "@/lib/cmsStore";

function validateCustomer(customer: CustomerShippingInput): string | null {
  if (!customer.fullName?.trim() || customer.fullName.trim().length < 2) {
    return "Please enter a valid full name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email || "")) {
    return "Please enter a valid email address.";
  }
  if (!/^[6-9]\d{9}$/.test((customer.phone || "").replace(/[\s+-]/g, "").slice(-10))) {
    return "Please enter a valid 10-digit Indian mobile number.";
  }
  if (!customer.addressLine1?.trim() || customer.addressLine1.trim().length < 5) {
    return "Please enter your complete street address.";
  }
  if (!customer.city?.trim() || !customer.state?.trim()) {
    return "Please enter both city and state.";
  }
  if (!/^\d{6}$/.test((customer.pincode || "").trim())) {
    return "Please enter a valid 6-digit Indian PIN code.";
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer, items, paymentMethod } = body;
    const liveData = await getPublishedSiteData();

    if (paymentMethod !== "cod") {
      return NextResponse.json(
        { error: "Online payments must be verified through Razorpay verification endpoint." },
        { status: 400 }
      );
    }

    if (!liveData.settings.enableCOD) {
      return NextResponse.json(
        { error: "Cash on Delivery is currently disabled." },
        { status: 403 }
      );
    }

    const validationError = validateCustomer(customer);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const totals = await computeVerifiedOrderTotals(items);
    const order: StoredOrder = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      paymentMethod: "cod",
      paymentStatus: "pending_cod",
      orderStatus: "pending",
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        addressLine1: customer.addressLine1.trim(),
        addressLine2: customer.addressLine2?.trim() || "",
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode.trim(),
      },
      items: totals.items,
      subtotal: totals.subtotal,
      shippingCharges: totals.shippingCharges,
      totalAmount: totals.totalAmount,
      currency: "INR",
    };

    await saveOrder(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to place order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
