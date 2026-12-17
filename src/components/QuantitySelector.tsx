"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  onChange: (nextQuantity: number) => void;
  min?: number;
  max?: number;
  label?: string;
  compact?: boolean;
}

export function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  compact = false,
}: QuantitySelectorProps) {
  const handleDecrease = () => {
    if (quantity > min) {
      onChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < max) {
      onChange(quantity + 1);
    }
  };

  return (
    <div className="inline-flex items-center border border-brand-lightgrey bg-brand-white">
      <button
        type="button"
        onClick={handleDecrease}
        disabled={quantity <= min}
        aria-label={`Decrease ${label}`}
        className={`${
          compact ? "h-9 w-9" : "h-10 w-10"
        } flex items-center justify-center text-brand-black transition-colors hover:bg-brand-offwhite disabled:cursor-not-allowed disabled:opacity-35`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        aria-live="polite"
        aria-label={`${label}: ${quantity}`}
        className={`${
          compact ? "min-w-[2.25rem] text-xs" : "min-w-[2.75rem] text-sm"
        } select-none text-center font-medium text-brand-black`}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={handleIncrease}
        disabled={quantity >= max}
        aria-label={`Increase ${label}`}
        className={`${
          compact ? "h-9 w-9" : "h-10 w-10"
        } flex items-center justify-center text-brand-black transition-colors hover:bg-brand-offwhite disabled:cursor-not-allowed disabled:opacity-35`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
