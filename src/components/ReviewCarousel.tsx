"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";

export function ReviewCarousel() {
  const { data } = useStorefront();
  const [activeIndex, setActiveIndex] = useState(0);

  const reviews = data.reviews;
  const total = reviews.length;

  if (total === 0) {
    return null;
  }

  const safeIndex = activeIndex >= total ? 0 : activeIndex;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section className="border-t border-brand-lightgrey bg-brand-offwhite py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-charcoal/70">
              {data.homepage.reviewsEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-brand-black sm:text-4xl">
              {data.homepage.reviewsHeading}
            </h2>
            {data.homepage.reviewsNote && (
              <p className="mt-2 text-xs text-brand-charcoal/70">
                {data.homepage.reviewsNote}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous review"
              className="flex h-11 w-11 items-center justify-center border border-brand-lightgrey bg-brand-white text-brand-black transition-colors hover:border-brand-black"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next review"
              className="flex h-11 w-11 items-center justify-center border border-brand-lightgrey bg-brand-white text-brand-black transition-colors hover:border-brand-black"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Smooth Sliding Track */}
        <div className="mt-10 overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {reviews.map((review) => (
              <div key={review.id} className="w-full shrink-0 pr-0">
                <div className="border border-brand-lightgrey bg-brand-white p-8 sm:p-12">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: Math.max(1, Math.min(5, review.rating)) }).map(
                        (_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-brand-black text-brand-black"
                          />
                        )
                      )}
                    </div>
                    <span className="border border-brand-lightgrey bg-brand-offwhite px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-brand-charcoal">
                      {review.role}
                    </span>
                  </div>

                  <blockquote className="mt-6 max-w-3xl font-serif text-xl leading-relaxed text-brand-black sm:text-2xl">
                    “{review.text}”
                  </blockquote>

                  <div className="mt-6 flex flex-col gap-1 border-t border-brand-lightgrey pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-brand-black">{review.author}</p>
                      <p className="text-xs text-brand-charcoal/75">{review.role}</p>
                    </div>
                    <p className="text-xs font-medium text-brand-charcoal/80">
                      Product: {review.productName}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="mt-6 flex justify-center gap-2">
          {reviews.map((review, idx) => (
            <button
              key={review.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View review ${idx + 1}`}
              className={`h-2 transition-all duration-300 ${
                idx === safeIndex ? "w-8 bg-brand-black" : "w-2 bg-brand-lightgrey"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
