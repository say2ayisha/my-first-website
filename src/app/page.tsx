"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { ProductGrid } from "@/components/ProductGrid";
import { CollectionCard } from "@/components/CollectionCard";
import { WhyChooseSection } from "@/components/WhyChooseSection";
import { BundleSection } from "@/components/BundleSection";
import { ProductSlider } from "@/components/ProductSlider";
import { ReviewCarousel } from "@/components/ReviewCarousel";
import { NewsletterForm } from "@/components/NewsletterForm";

export default function HomePage() {
  const { data } = useStorefront();

  const featuredProducts = [...data.products]
    .filter((p) => p.featured && p.availability !== "discontinued")
    .sort((a, b) => a.featuredOrder - b.featuredOrder);

  return (
    <div>
      {/* A. Hero Section */}
      <section className="relative overflow-hidden border-b border-brand-lightgrey bg-brand-offwhite">
        <div className="relative min-h-[560px] w-full sm:min-h-[640px] lg:min-h-[700px]">
          <img
            src={data.homepage.heroImage || "/images/hero-interior.jpg"}
            alt="Architectural interior showcasing mineral-textured walls"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/80 via-[#111111]/55 to-[#111111]/20" />

          <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center px-4 py-20 sm:min-h-[640px] sm:px-6 lg:min-h-[700px] lg:px-8">
            <div className="max-w-2xl text-brand-white">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-brand-white/80">
                {data.homepage.heroEyebrow}
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                {data.homepage.heroHeadline}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-brand-white/90 sm:text-lg">
                {data.homepage.heroSubheading}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href={data.homepage.heroPrimaryCtaHref || "/shop"}
                  className="inline-flex h-12 items-center justify-center bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal"
                >
                  {data.homepage.heroPrimaryCtaLabel || "Shop Now"}
                </Link>
                <Link
                  href={data.homepage.heroSecondaryCtaHref || "/collections"}
                  className="inline-flex h-12 items-center justify-center border border-brand-white bg-brand-white/10 px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white backdrop-blur-sm transition-colors hover:bg-brand-white hover:text-brand-black"
                >
                  {data.homepage.heroSecondaryCtaLabel || "Explore Collections"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Featured Products (Spacious 2-Column Grid) */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-brand-lightgrey pb-8 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
                Curated Catalogue
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
                {data.homepage.featuredHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                {data.homepage.featuredSubheading}
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex h-11 shrink-0 items-center justify-center border border-brand-black px-6 text-xs font-medium uppercase tracking-[0.14em] text-brand-black transition-colors hover:bg-brand-black hover:text-brand-white"
            >
              View Shop All
            </Link>
          </div>

          <div className="mt-12">
            <ProductGrid products={featuredProducts} />
          </div>
        </div>
      </section>

      {/* 4. Collections Section */}
      <section className="border-t border-brand-lightgrey bg-brand-offwhite py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
                {data.homepage.collectionsEyebrow}
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
                {data.homepage.collectionsHeading}
              </h2>
            </div>

            <Link
              href="/collections"
              className="text-xs font-medium uppercase tracking-[0.14em] text-brand-black underline underline-offset-4 hover:text-brand-charcoal"
            >
              All Collections
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {data.collections.map((collection) => (
              <CollectionCard key={collection.slug} collection={collection} />
            ))}
          </div>
        </div>
      </section>

      <ProductSlider />
      <WhyChooseSection />
      <BundleSection />
      <ReviewCarousel />
      <NewsletterForm />
    </div>
  );
}
