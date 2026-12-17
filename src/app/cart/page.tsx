"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";
import { QuantitySelector } from "@/components/QuantitySelector";

export default function CartPage() {
  const {
    items,
    isHydrated,
    totalCount,
    subtotal,
    shippingCharges,
    totalAmount,
    updateQuantity,
    removeItem,
  } = useCart();
  const { data } = useStorefront();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-brand-charcoal sm:px-6 lg:px-8">
        Loading your shopping cart...
      </div>
    );
  }

  const hasUnavailableItems = items.some(
    (item) => item.availability && item.availability !== "available"
  );

  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-brand-lightgrey pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            Your Selection
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            Shopping Cart
          </h1>
          <p className="mt-2 text-sm text-brand-charcoal/80">
            {totalCount === 0
              ? "Your cart is currently empty."
              : `${totalCount} ${totalCount === 1 ? "item" : "items"} in your cart`}
          </p>
        </header>

        {items.length === 0 ? (
          <div className="my-12 border border-brand-lightgrey bg-brand-offwhite px-6 py-20 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-brand-charcoal/50" strokeWidth={1.25} />
            <h2 className="mt-5 font-serif text-2xl font-medium text-brand-black">
              Your Shopping Cart is Empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-brand-charcoal/80">
              Explore our protective solar reflective roof coatings and decorative stone wall
              textures to start building your order.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-flex h-12 items-center justify-center bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Cart Items List */}
            <div className="space-y-4 lg:col-span-8">
              {hasUnavailableItems && (
                <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
                  One or more items in your cart are currently unavailable. Please remove them
                  before proceeding to checkout.
                </div>
              )}

              {items.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                const unavailable =
                  item.availability && item.availability !== "available";

                return (
                  <article
                    key={item.key}
                    className="flex flex-col gap-5 border border-brand-lightgrey bg-brand-white p-5 sm:flex-row sm:items-center sm:p-6"
                  >
                    <div className="aspect-square h-28 w-28 shrink-0 overflow-hidden border border-brand-lightgrey bg-brand-offwhite p-2">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="space-y-1">
                        <h2 className="font-serif text-xl font-medium text-brand-black">
                          {item.name}
                        </h2>
                        {item.variantLabel && (
                          <p className="text-xs font-medium uppercase tracking-wider text-brand-charcoal/75">
                            Size: {item.variantLabel}
                          </p>
                        )}
                        <p className="text-sm text-brand-charcoal/85">
                          Unit Price: {formatINR(item.unitPrice)}
                        </p>
                        {unavailable && (
                          <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                            Status: {item.availability?.replace(/_/g, " ")}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                        <QuantitySelector
                          quantity={item.quantity}
                          onChange={(qty) => updateQuantity(item.key, qty)}
                          label={item.name}
                          compact
                        />

                        <div className="min-w-[6.5rem] text-right">
                          <p className="text-base font-semibold text-brand-black">
                            {formatINR(lineTotal)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-brand-lightgrey text-brand-charcoal/70 transition-colors hover:border-brand-black hover:text-brand-black"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              <div className="pt-4">
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center justify-center border border-brand-black px-6 text-xs font-medium uppercase tracking-[0.14em] text-brand-black transition-colors hover:bg-brand-black hover:text-brand-white"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Totals Summary */}
            <aside className="lg:col-span-4">
              <div className="border border-brand-lightgrey bg-brand-offwhite p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-medium text-brand-black">
                  Order Summary
                </h2>

                <dl className="mt-6 space-y-3 border-t border-brand-lightgrey pt-5 text-sm">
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

                <p className="mt-3 text-xs leading-relaxed text-brand-charcoal/70">
                  Orders above {formatINR(data.settings.freeShippingThreshold)} qualify for free
                  standard shipping.
                </p>

                <div className="mt-6 flex items-baseline justify-between border-t border-brand-lightgrey pt-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                    Final Order Total
                  </span>
                  <span className="text-2xl font-semibold text-brand-black">
                    {formatINR(totalAmount)}
                  </span>
                </div>

                {hasUnavailableItems ? (
                  <button
                    type="button"
                    disabled
                    className="mt-7 inline-flex h-12 w-full cursor-not-allowed items-center justify-center bg-brand-lightgrey px-6 text-xs font-medium uppercase tracking-[0.16em] text-brand-charcoal"
                  >
                    Remove Unavailable Items First
                  </button>
                ) : (
                  <Link
                    href="/checkout"
                    className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 bg-brand-black px-6 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
