"use client";

import React from "react";
import { Grid2X2, Headphones, Layers, Sparkles } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { WhyChooseItem } from "@/lib/cmsTypes";

function renderIcon(icon: WhyChooseItem["icon"]) {
  switch (icon) {
    case "layers":
      return <Layers className="h-5 w-5 text-brand-black" strokeWidth={1.5} />;
    case "sparkles":
      return <Sparkles className="h-5 w-5 text-brand-black" strokeWidth={1.5} />;
    case "grid":
      return <Grid2X2 className="h-5 w-5 text-brand-black" strokeWidth={1.5} />;
    case "headphones":
    default:
      return <Headphones className="h-5 w-5 text-brand-black" strokeWidth={1.5} />;
  }
}

export function WhyChooseSection() {
  const { data } = useStorefront();

  return (
    <section className="border-y border-brand-lightgrey bg-brand-offwhite py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
            {data.homepage.whyChooseEyebrow}
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
            {data.homepage.whyChooseHeading}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {data.whyChooseItems.map((item) => (
            <div
              key={item.id}
              className="border border-brand-lightgrey bg-brand-white p-7 transition-shadow duration-300 hover:shadow-subtle"
            >
              <div className="flex h-11 w-11 items-center justify-center border border-brand-lightgrey bg-brand-offwhite">
                {renderIcon(item.icon)}
              </div>
              <h3 className="mt-5 font-serif text-xl font-medium text-brand-black">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal/85">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
