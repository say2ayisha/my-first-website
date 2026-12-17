"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";

export default function AboutPage() {
  const { data } = useStorefront();

  return (
    <div className="bg-brand-white">
      {/* Intro Header */}
      <section className="border-b border-brand-lightgrey bg-brand-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            {data.about.eyebrow}
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium leading-tight tracking-tight text-brand-black sm:text-5xl">
            {data.about.heading}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-brand-charcoal/85 sm:text-lg">
            {data.about.intro}
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
            <div className="aspect-[4/3] overflow-hidden border border-brand-lightgrey bg-brand-offwhite">
              <img
                src={data.about.image || "/images/hero-interior.jpg"}
                alt="Architectural living room featuring refined textured wall surfaces"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-2xl font-medium text-brand-black sm:text-3xl">
                  {data.about.pillar1Title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                  {data.about.pillar1Body}
                </p>
              </div>

              <div className="border-t border-brand-lightgrey pt-6">
                <h2 className="font-serif text-2xl font-medium text-brand-black sm:text-3xl">
                  {data.about.pillar2Title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                  {data.about.pillar2Body}
                </p>
              </div>

              <div className="border-t border-brand-lightgrey pt-6">
                <h2 className="font-serif text-2xl font-medium text-brand-black sm:text-3xl">
                  {data.about.pillar3Title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                  {data.about.pillar3Body}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-16 border border-brand-lightgrey bg-brand-offwhite p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
              {data.about.storyEyebrow}
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-brand-black">
              {data.about.storyHeading}
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-brand-charcoal/85">
              {data.about.storyBody}
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
              >
                Explore Products
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center border border-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-black transition-colors hover:bg-brand-black hover:text-brand-white"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
