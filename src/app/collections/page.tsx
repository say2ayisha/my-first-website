"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";

export default function CollectionsPage() {
  const { data } = useStorefront();

  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-brand-lightgrey pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            Curated Categories
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            Our Collections
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
            Each collection groups our protective coatings and decorative wall finishes by intended
            surface application so homeowners, designers, and contractors can find the right match.
          </p>
        </header>

        <div className="mt-12 space-y-12">
          {data.collections.map((collection) => {
            const matchingProducts = data.products.filter(
              (p) =>
                p.availability !== "discontinued" &&
                p.collections.includes(collection.slug)
            );

            return (
              <section
                key={collection.slug}
                className="grid grid-cols-1 overflow-hidden border border-brand-lightgrey bg-brand-white lg:grid-cols-12"
              >
                <div className="aspect-[4/3] border-b border-brand-lightgrey bg-brand-offwhite p-6 lg:col-span-5 lg:aspect-auto lg:border-b-0 lg:border-r">
                  <img
                    src={collection.image}
                    alt={collection.imageAlt || collection.name}
                    className="h-full max-h-[380px] w-full object-contain"
                  />
                </div>

                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-charcoal/70">
                      {matchingProducts.length}{" "}
                      {matchingProducts.length === 1 ? "Product" : "Products"} Available
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-medium text-brand-black">
                      {collection.name}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                      {collection.description}
                    </p>

                    <div className="mt-6 border-t border-brand-lightgrey pt-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal">
                        Included in this collection
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-brand-charcoal sm:grid-cols-2">
                        {matchingProducts.map((item) => (
                          <li
                            key={`${collection.slug}-${item.id}`}
                            className="flex justify-between gap-2 border-b border-brand-lightgrey/60 pb-1.5"
                          >
                            <span className="truncate">{item.name}</span>
                            <span className="shrink-0 font-medium text-brand-black">
                              {item.variants && item.variants.length > 0
                                ? `From ${formatINR(item.variants[0].price)}`
                                : formatINR(item.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8">
                    <Link
                      href={`/shop?collection=${encodeURIComponent(collection.slug)}`}
                      className="inline-flex h-11 items-center gap-2 bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
                    >
                      Explore Collection
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
