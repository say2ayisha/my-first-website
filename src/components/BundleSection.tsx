"use client";

import React, { useState } from "react";
import { Check, Package } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";

export function BundleSection() {
  const { addBundle } = useCart();
  const { data } = useStorefront();
  const [addedBundleId, setAddedBundleId] = useState<string | null>(null);

  if (!data.bundles || data.bundles.length === 0) {
    return null;
  }

  const handleAddBundle = (bundleId: string) => {
    const bundle = data.bundles.find((b) => b.id === bundleId);
    if (!bundle) return;
    addBundle(bundle);
    setAddedBundleId(bundleId);
    setTimeout(() => setAddedBundleId(null), 1600);
  };

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-brand-lightgrey pb-8 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
              {data.homepage.bundlesEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
              {data.homepage.bundlesHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
              {data.homepage.bundlesSubheading}
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {data.bundles.map((bundle) => {
            const resolvedItems = bundle.items
              .map((ref) => {
                const product = data.products.find((p) => p.id === ref.productId);
                if (!product) return null;
                const variant = ref.variantId
                  ? product.variants?.find((v) => v.id === ref.variantId)
                  : product.variants?.[0];
                const unitPrice = variant ? variant.price : product.price;
                return {
                  product,
                  variant,
                  quantity: ref.quantity,
                  unitPrice,
                  lineTotal: Number((unitPrice * ref.quantity).toFixed(2)),
                };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null);

            if (resolvedItems.length === 0) return null;

            const calculatedTotal = Number(
              resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0).toFixed(2)
            );
            const totalPrice =
              bundle.overridePrice !== null ? bundle.overridePrice : calculatedTotal;
            const isAdded = addedBundleId === bundle.id;

            return (
              <article
                key={bundle.id}
                className="flex flex-col justify-between border border-brand-lightgrey bg-brand-white transition-shadow duration-300 hover:shadow-card"
              >
                <div>
                  <div className="grid grid-cols-2 gap-2 border-b border-brand-lightgrey bg-brand-offwhite p-4">
                    {resolvedItems.slice(0, 2).map((entry) => (
                      <div
                        key={`${bundle.id}-${entry.product.id}`}
                        className="aspect-square overflow-hidden border border-brand-lightgrey/70 bg-brand-white p-2"
                      >
                        <img
                          src={entry.product.image}
                          alt={entry.product.imageAlt || entry.product.name}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="p-6 sm:p-7">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-brand-charcoal/70">
                      <Package className="h-3.5 w-3.5" />
                      <span>{resolvedItems.length} Included Products</span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-brand-black">
                      {bundle.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/85">
                      {bundle.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-brand-lightgrey pt-4 text-xs text-brand-charcoal">
                      {resolvedItems.map((entry) => (
                        <li
                          key={`${bundle.id}-item-${entry.product.id}-${entry.variant?.id || "std"}`}
                          className="flex items-start justify-between gap-3"
                        >
                          <span>
                            {entry.quantity} × {entry.product.name}
                            {entry.variant ? ` (${entry.variant.label})` : ""}
                          </span>
                          <span className="shrink-0 font-medium text-brand-black">
                            {formatINR(entry.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-brand-lightgrey bg-brand-offwhite/50 p-6 sm:p-7">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-brand-charcoal/75">
                      Bundle Total
                    </span>
                    <span className="text-xl font-semibold text-brand-black">
                      {formatINR(totalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddBundle(bundle.id)}
                    className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 bg-brand-black px-5 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        Bundle Added to Cart
                      </>
                    ) : (
                      "Add Bundle to Cart"
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
