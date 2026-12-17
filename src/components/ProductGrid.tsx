import React from "react";
import { CmsProduct } from "@/lib/cmsTypes";
import { ProductCard } from "@/components/ProductCard";

interface ProductGridProps {
  products: CmsProduct[];
  emptyMessage?: string;
}

export function ProductGrid({
  products,
  emptyMessage = "No products match your current selection.",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="border border-brand-lightgrey bg-brand-offwhite px-6 py-16 text-center">
        <p className="font-serif text-2xl text-brand-black">No Matching Products</p>
        <p className="mt-2 text-sm text-brand-charcoal">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
