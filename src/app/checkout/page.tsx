"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CreditCard, Lock, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    isHydrated,
    subtotal,
    shippingCharges,
    totalAmount,
    clearCart,
  } = useCart();
  const { data: cmsData } = useStorefront();

  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const isRazorpayConfigured = Boolean(razorpayKeyId);
  const enableCOD = cmsData.settings.enableCOD;

  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    isRazorpayConfigured ? "razorpay" : enableCOD ? "cod" : "razorpay"
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({ ...prev, [name]: value }));
  };

  const validateCustomerForm = (): string | null => {
    if (customer.fullName.trim().length < 2) {
      return "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      return "Please enter a valid email address.";
    }
    const digits = customer.phone.replace(/[^\d]/g, "");
    if (digits.length < 10 || !/^[6-9]\d{9}$/.test(digits.slice(-10))) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }
    if (customer.addressLine1.trim().length < 5) {
      return "Please enter your complete street / house address.";
    }
    if (!customer.city.trim() || !customer.state.trim()) {
      return "Please enter both city and state.";
    }
    if (!/^\d{6}$/.test(customer.pincode.trim())) {
      return "Please enter a valid 6-digit Indian PIN code.";
    }
    return null;
  };

  const orderItemsPayload = items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity,
  }));

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage("Your shopping cart is empty.");
      return;
    }

    const validationError = validateCustomerForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      if (paymentMethod === "cod") {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentMethod: "cod",
            customer,
            items: orderItemsPayload,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to place order.");
        }
        try {
          window.sessionStorage.setItem(
            `order_${data.order.orderId}`,
            JSON.stringify(data.order)
          );
        } catch {
          // Ignore session storage errors
        }
        clearCart();
        router.push(`/order-confirmation?orderId=${encodeURIComponent(data.order.orderId)}`);
        return;
      }

      if (!isRazorpayConfigured) {
        throw new Error(
          "Online payment via Razorpay is currently pending configuration. Add Razorpay API keys in .env.local or select Cash on Delivery."
        );
      }

      const createOrderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderItemsPayload }),
      });
      const createOrderData = await createOrderRes.json();

      if (!createOrderRes.ok) {
        throw new Error(createOrderData.error || "Unable to initialize Razorpay order.");
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout SDK. Please check your network.");
      }

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: createOrderData.amount,
        currency: createOrderData.currency,
        name: cmsData.company.brandName,
        description: `Order ${createOrderData.receiptId}`,
        order_id: createOrderData.razorpayOrderId,
        prefill: {
          name: customer.fullName.trim(),
          email: customer.email.trim(),
          contact: customer.phone.trim(),
        },
        theme: {
          color: "#111111",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                customer,
                items: orderItemsPayload,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMessage(
                verifyData.error || "Payment verification failed. Please contact support."
              );
              setIsSubmitting(false);
              return;
            }
            try {
              window.sessionStorage.setItem(
                `order_${verifyData.order.orderId}`,
                JSON.stringify(verifyData.order)
              );
            } catch {
              // Ignore
            }
            clearCart();
            router.push(
              `/order-confirmation?orderId=${encodeURIComponent(verifyData.order.orderId)}`
            );
          } catch {
            setErrorMessage("Error verifying payment signature with server.");
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setErrorMessage("Payment window was closed before completion.");
            setIsSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", (response) => {
        setErrorMessage(
          response.error?.description || "Payment failed. Please retry or choose another method."
        );
        setIsSubmitting(false);
      });

      rzp.open();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Checkout failed.");
      setIsSubmitting(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-brand-charcoal">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-medium text-brand-black">Checkout</h1>
        <p className="mt-4 text-sm text-brand-charcoal/85">
          Your shopping cart is empty. Add products before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-12 items-center justify-center bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white hover:bg-brand-charcoal"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-brand-lightgrey pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            Secure Indian Checkout
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            Checkout
          </h1>
        </header>

        <form
          onSubmit={handleCheckoutSubmit}
          noValidate
          className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12"
        >
          {/* Left Column */}
          <div className="space-y-10 lg:col-span-7">
            <section className="border border-brand-lightgrey p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-medium text-brand-black">
                1. Customer & Shipping Details
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-fullName"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-fullName"
                    name="fullName"
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={handleInputChange}
                    placeholder="Recipient full name"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    required
                    value={customer.email}
                    onChange={handleInputChange}
                    placeholder="you@example.com"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    Mobile Number (India) *
                  </label>
                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={handleInputChange}
                    placeholder="10-digit mobile number"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address1"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    Street / House / Site Address *
                  </label>
                  <input
                    id="checkout-address1"
                    name="addressLine1"
                    type="text"
                    required
                    value={customer.addressLine1}
                    onChange={handleInputChange}
                    placeholder="Flat / House No., Building, Street"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address2"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    Landmark / Area (Optional)
                  </label>
                  <input
                    id="checkout-address2"
                    name="addressLine2"
                    type="text"
                    value={customer.addressLine2}
                    onChange={handleInputChange}
                    placeholder="Near landmark, sector, locality"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    required
                    value={customer.city}
                    onChange={handleInputChange}
                    placeholder="e.g. Bengaluru"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-state"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    State *
                  </label>
                  <input
                    id="checkout-state"
                    name="state"
                    type="text"
                    required
                    value={customer.state}
                    onChange={handleInputChange}
                    placeholder="e.g. Karnataka"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-pincode"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={customer.pincode}
                    onChange={handleInputChange}
                    placeholder="6-digit PIN code"
                    className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Payment Selection */}
            <section className="border border-brand-lightgrey p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-medium text-brand-black">
                  2. Payment Method
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-brand-charcoal/75">
                  <Lock className="h-3.5 w-3.5" />
                  Server-verified totals
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <label
                  className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${
                    paymentMethod === "razorpay"
                      ? "border-brand-black bg-brand-offwhite"
                      : "border-brand-lightgrey bg-brand-white hover:border-brand-charcoal/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1 h-4 w-4 accent-brand-black"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-brand-black">
                        <CreditCard className="h-4 w-4" />
                        Razorpay Online Payment
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          isRazorpayConfigured
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-amber-300 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {isRazorpayConfigured ? "Gateway Active" : "Pending Configuration"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/80">
                      Supports UPI, Credit Cards, Debit Cards, Net Banking, and supported Digital
                      Wallets via Razorpay with server-side HMAC signature verification.
                    </p>
                    {!isRazorpayConfigured && (
                      <p className="mt-2 border-l-2 border-amber-500 pl-3 text-xs text-amber-900">
                        Live Razorpay activation is pending configuration. Set{" "}
                        <code>RAZORPAY_KEY_ID</code>, <code>RAZORPAY_KEY_SECRET</code>, and{" "}
                        <code>NEXT_PUBLIC_RAZORPAY_KEY_ID</code> in <code>.env.local</code> to
                        enable real online payments.
                      </p>
                    )}
                  </div>
                </label>

                {enableCOD && (
                  <label
                    className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${
                      paymentMethod === "cod"
                        ? "border-brand-black bg-brand-offwhite"
                        : "border-brand-lightgrey bg-brand-white hover:border-brand-charcoal/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="mt-1 h-4 w-4 accent-brand-black"
                    />
                    <div className="flex-1">
                      <span className="flex items-center gap-2 text-sm font-semibold text-brand-black">
                        <Truck className="h-4 w-4" />
                        Cash on Delivery (COD)
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/80">
                        Pay upon delivery at your shipping address. Order totals are verified
                        server-side and stored securely.
                      </p>
                    </div>
                  </label>
                )}
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-red-300 bg-red-50 p-4 text-xs leading-relaxed text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Payment / Checkout Notice</p>
                    <p className="mt-0.5">{errorMessage}</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column */}
          <aside className="lg:col-span-5">
            <div className="border border-brand-lightgrey bg-brand-offwhite p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-medium text-brand-black">
                Order Summary
              </h2>

              <ul className="mt-6 divide-y divide-brand-lightgrey border-y border-brand-lightgrey">
                {items.map((item) => (
                  <li key={item.key} className="flex items-center gap-4 py-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden border border-brand-lightgrey bg-brand-white p-1">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-brand-black">{item.name}</p>
                      <p className="text-xs text-brand-charcoal/75">
                        {item.variantLabel ? `${item.variantLabel} · ` : ""}Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-brand-black">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-brand-charcoal/80">Subtotal</dt>
                  <dd className="font-medium text-brand-black">{formatINR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-brand-charcoal/80">Shipping Charges</dt>
                  <dd className="font-medium text-brand-black">
                    {shippingCharges === 0 ? "Free" : formatINR(shippingCharges)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex items-baseline justify-between border-t border-brand-lightgrey pt-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                  Final Payable Amount
                </span>
                <span className="text-2xl font-semibold text-brand-black">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-7 inline-flex h-12 w-full items-center justify-center bg-brand-black px-6 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal disabled:opacity-60"
              >
                {isSubmitting
                  ? "Processing..."
                  : paymentMethod === "razorpay"
                  ? `Pay ${formatINR(totalAmount)} with Razorpay`
                  : `Confirm Order (${formatINR(totalAmount)} COD)`}
              </button>

              {!isRazorpayConfigured && paymentMethod === "razorpay" && (
                <button
                  type="button"
                  onClick={() =>
                    setErrorMessage(
                      "Simulated payment failure handled: Please verify your UPI/card details or select Cash on Delivery to complete this order."
                    )
                  }
                  className="mt-3 inline-flex h-10 w-full items-center justify-center border border-brand-lightgrey bg-brand-white px-4 text-[11px] font-medium uppercase tracking-wider text-brand-charcoal transition-colors hover:border-brand-black"
                >
                  Test Payment Failure Handling
                </button>
              )}

              <div className="mt-6 flex items-start gap-2.5 text-xs text-brand-charcoal/75">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-black" />
                <p>
                  Card and UPI details are never stored on our servers. Razorpay credentials are
                  loaded exclusively via server environment variables.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
