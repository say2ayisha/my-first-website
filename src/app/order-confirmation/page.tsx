"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { StoredOrder } from "@/lib/serverOrders";
import { formatINR } from "@/lib/format";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";

  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError("No order reference was provided.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.order) {
            setOrder(data.order);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fall back to sessionStorage if available
      }

      try {
        const cached = window.sessionStorage.getItem(`order_${orderId}`);
        if (cached && !cancelled) {
          setOrder(JSON.parse(cached));
          setLoading(false);
          return;
        }
      } catch {
        // Ignore
      }

      if (!cancelled) {
        setError("We could not locate this order confirmation.");
        setLoading(false);
      }
    }

    fetchOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-brand-charcoal">
        Loading order confirmation...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl border border-brand-lightgrey bg-brand-offwhite p-10 text-center">
        <h1 className="font-serif text-3xl font-medium text-brand-black">Order Not Found</h1>
        <p className="mt-3 text-sm text-brand-charcoal/85">{error}</p>
        <Link
          href="/shop"
          className="mt-7 inline-flex h-11 items-center justify-center bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white hover:bg-brand-charcoal"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl border border-brand-lightgrey bg-brand-white p-7 sm:p-12">
      <div className="flex flex-col items-start gap-4 border-b border-brand-lightgrey pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-8 w-8 shrink-0 text-emerald-700" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Order Confirmed
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-brand-black sm:text-4xl">
              Thank You, {order.customer.fullName}
            </h1>
            <p className="mt-1 text-sm text-brand-charcoal/80">
              Order ID: <strong className="text-brand-black">{order.orderId}</strong>
            </p>
          </div>
        </div>

        <div className="border border-brand-lightgrey bg-brand-offwhite px-4 py-2 text-xs">
          <p className="uppercase tracking-wider text-brand-charcoal/70">Payment Status</p>
          <p className="mt-0.5 font-semibold text-brand-black">
            {order.paymentMethod === "razorpay"
              ? "Paid Online (Razorpay Verified)"
              : "Cash on Delivery"}
          </p>
        </div>
      </div>

      {/* Customer & Delivery */}
      <div className="mt-8 grid grid-cols-1 gap-8 border-b border-brand-lightgrey pb-8 sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
            Shipping Address
          </h2>
          <div className="mt-3 space-y-1 text-sm text-brand-black">
            <p className="font-medium">{order.customer.fullName}</p>
            <p>{order.customer.addressLine1}</p>
            {order.customer.addressLine2 && <p>{order.customer.addressLine2}</p>}
            <p>
              {order.customer.city}, {order.customer.state} – {order.customer.pincode}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
            Contact & Payment Reference
          </h2>
          <div className="mt-3 space-y-1 text-sm text-brand-black">
            <p>Email: {order.customer.email}</p>
            <p>Phone: {order.customer.phone}</p>
            <p>Placed on: {new Date(order.createdAt).toLocaleString("en-IN")}</p>
            {order.razorpayPaymentId && (
              <p className="text-xs text-brand-charcoal">
                Razorpay Payment ID: {order.razorpayPaymentId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
          Items Ordered
        </h2>

        <ul className="mt-4 divide-y divide-brand-lightgrey border-y border-brand-lightgrey">
          {order.items.map((item, idx) => (
            <li
              key={`${item.productId}-${item.variantId || idx}`}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 shrink-0 border border-brand-lightgrey bg-brand-offwhite p-1">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-brand-black">{item.name}</p>
                  <p className="text-xs text-brand-charcoal/75">
                    {item.variantLabel ? `${item.variantLabel} · ` : ""}Qty: {item.quantity} ×{" "}
                    {formatINR(item.unitPrice)}
                  </p>
                </div>
              </div>
              <p className="text-sm font-semibold text-brand-black">
                {formatINR(item.lineTotal)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-brand-charcoal/80">Subtotal</dt>
            <dd className="font-medium text-brand-black">{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-brand-charcoal/80">Shipping Charges</dt>
            <dd className="font-medium text-brand-black">
              {order.shippingCharges === 0 ? "Free" : formatINR(order.shippingCharges)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-brand-lightgrey pt-4 text-base font-semibold text-brand-black">
            <dt>Total Payable / Paid</dt>
            <dd>{formatINR(order.totalAmount)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white hover:bg-brand-charcoal"
        >
          Continue Shopping
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center border border-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-black hover:bg-brand-black hover:text-brand-white"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <div className="bg-brand-offwhite py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-brand-charcoal">
              Loading order confirmation...
            </div>
          }
        >
          <OrderConfirmationContent />
        </Suspense>
      </div>
    </div>
  );
}
