"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { FaqAccordion } from "@/components/FaqAccordion";

export default function FaqPage() {
  const { data } = useStorefront();

  return (
    <div className="bg-brand-white py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="pb-10">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            Help & Guidance
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-brand-black sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
            Answers covering product types, decorative wall finishes, ordering, payments, and
            store policies.
          </p>
        </header>

        <FaqAccordion items={data.faqs} />

        {/* Store Policies Summary */}
        <section className="mt-14 grid grid-cols-1 gap-6 border border-brand-lightgrey bg-brand-offwhite p-7 sm:grid-cols-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-brand-black">
              {data.policies.shippingPolicyTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/85">
              {data.policies.shippingPolicyBody}
            </p>
          </div>
          <div>
            <h2 className="font-serif text-xl font-medium text-brand-black">
              {data.policies.returnPolicyTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/85">
              {data.policies.returnPolicyBody}
            </p>
          </div>
        </section>

        <div className="mt-10 flex flex-col items-start justify-between gap-6 border border-brand-lightgrey bg-brand-offwhite p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl font-medium text-brand-black">
              Still have questions?
            </h2>
            <p className="mt-1 text-sm text-brand-charcoal/85">
              Reach out to our team for product selection or order guidance.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex h-11 shrink-0 items-center justify-center bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
