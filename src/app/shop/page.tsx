import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Browse all paints, protective solar reflective roof coatings, and Truly Texture decorative wall finishes.",
};

export default function ShopAllPage() {
  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-brand-lightgrey pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            Complete Catalogue
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            Shop All Finishes & Coatings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
            Explore our complete selection of protective roof coatings and decorative stone wall
            textures. Filter by application collection, search by name, or sort by price.
          </p>
        </header>

        <div className="mt-10">
          <Suspense
            fallback={
              <div className="py-12 text-center text-sm text-brand-charcoal">
                Loading product catalogue...
              </div>
            }
          >
            <ShopCatalogClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
