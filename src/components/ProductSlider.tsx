"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";

export function ProductSlider() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { data } = useStorefront();

  const visibleProducts = data.products.filter((p) => p.availability !== "discontinued");

  const scrollByAmount = (direction: "left" | "right") => {
    if (!trackRef.current) return;
    const delta = direction === "left" ? -340 : 340;
    trackRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section className="border-t border-brand-lightgrey bg-brand-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
              Finish Quick-View
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-brand-black sm:text-3xl">
              Compare Surface Tones
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll products left"
              className="flex h-10 w-10 items-center justify-center border border-brand-lightgrey bg-brand-white text-brand-black transition-colors hover:border-brand-black"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll products right"
              className="flex h-10 w-10 items-center justify-center border border-brand-lightgrey bg-brand-white text-brand-black transition-colors hover:border-brand-black"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {visibleProducts.map((product) => (
            <Link
              key={`slider-${product.id}`}
              href={`/products/${encodeURIComponent(product.slug)}`}
              className="group w-64 shrink-0 snap-start border border-brand-lightgrey bg-brand-white transition-shadow duration-300 hover:shadow-subtle sm:w-72"
            >
              <div className="aspect-square overflow-hidden border-b border-brand-lightgrey bg-brand-offwhite p-4">
                <img
                  src={product.image}
                  alt={product.imageAlt || product.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <p className="text-[10px] font-medium uppercase tracking-widest text-brand-charcoal/70">
                  {product.category}
                </p>
                <h3 className="mt-1 line-clamp-1 font-serif text-lg font-medium text-brand-black">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-brand-black">
                  {product.variants && product.variants.length > 0
                    ? `From ${formatINR(product.variants[0].price)}`
                    : formatINR(product.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
