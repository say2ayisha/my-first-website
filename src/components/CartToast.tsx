"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function CartToast() {
  const { toast, dismissToast } = useCart();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-slide-up fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 border border-brand-black bg-brand-black px-5 py-4 text-brand-white shadow-subtle"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-white" />
      <div className="flex-1 text-sm">
        <p className="font-medium">{toast.title}</p>
        {toast.subtitle && (
          <p className="mt-0.5 text-xs text-brand-white/80">{toast.subtitle}</p>
        )}
        <Link
          href="/cart"
          onClick={dismissToast}
          className="mt-2 inline-block text-xs font-medium uppercase tracking-wider text-brand-white underline underline-offset-4 hover:text-brand-white/80"
        >
          View Shopping Cart
        </Link>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="text-brand-white/70 hover:text-brand-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
