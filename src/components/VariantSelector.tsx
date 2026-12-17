"use client";

import React from "react";
import { ProductVariant } from "@/data/products";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelect: (variantId: string) => void;
  productName: string;
}

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
  productName,
}: VariantSelectorProps) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-medium uppercase tracking-wider text-brand-charcoal">
        Select Pack Size
      </span>
      <div
        role="radiogroup"
        aria-label={`Package size for ${productName}`}
        className="flex flex-wrap gap-2"
      >
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(variant.id)}
              className={`min-w-[4.5rem] border px-3.5 py-2 text-xs font-medium tracking-wide transition-all duration-200 ${
                isSelected
                  ? "border-brand-black bg-brand-black text-brand-white"
                  : "border-brand-lightgrey bg-brand-white text-brand-black hover:border-brand-black"
              }`}
            >
              {variant.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
