"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { CmsProduct } from "@/lib/cmsTypes";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { VariantSelector } from "@/components/VariantSelector";
import { QuantitySelector } from "@/components/QuantitySelector";

interface ProductCardProps {
  product: CmsProduct;
}

const AVAILABILITY_LABELS: Record<CmsProduct["availability"], string> = {
  available: "Available",
  unavailable: "Currently Unavailable",
  out_of_stock: "Out of Stock",
  discontinued: "Discontinued",
};

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  const gallery =
    product.images && product.images.length > 0 ? product.images : [product.image];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (hasVariants && product.variants) {
      if (!product.variants.some((v) => v.id === selectedVariantId)) {
        setSelectedVariantId(product.variants[0]?.id || "");
      }
    }
  }, [hasVariants, product.variants, selectedVariantId]);

  useEffect(() => {
    if (activeImageIndex >= gallery.length) {
      setActiveImageIndex(0);
    }
  }, [gallery.length, activeImageIndex]);

  const matchedVariant = hasVariants
    ? product.variants?.find((v) => v.id === selectedVariantId) || product.variants?.[0]
    : undefined;
  const displayedPrice = matchedVariant ? matchedVariant.price : product.price;
  const isAvailable = product.availability === "available";

  const activeImage =
    matchedVariant?.image && gallery.length === 1
      ? matchedVariant.image
      : gallery[activeImageIndex] || product.image;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(product, hasVariants ? selectedVariantId : undefined, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col border border-brand-lightgrey bg-brand-white transition-shadow duration-300 hover:shadow-card">
      {/* Consistent studio framing preserving full original product packaging & wall appearance */}
      <div className="relative aspect-[4/4] w-full overflow-hidden border-b border-brand-lightgrey bg-brand-offwhite p-4 sm:p-6">
        <Link href={`/products/${encodeURIComponent(product.slug)}`} className="block h-full w-full">
          <img
            src={activeImage}
            alt={product.imageAlt || product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          />
        </Link>

        {!isAvailable && (
          <span className="absolute left-4 top-4 border border-brand-black bg-brand-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-black">
            {AVAILABILITY_LABELS[product.availability]}
          </span>
        )}

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
              }
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center border border-brand-lightgrey bg-brand-white/90 text-brand-black hover:border-brand-black"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveImageIndex((prev) => (prev + 1) % gallery.length)}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center border border-brand-lightgrey bg-brand-white/90 text-brand-black hover:border-brand-black"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {gallery.map((_, idx) => (
                <button
                  key={`${product.id}-img-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-1.5 transition-all ${
                    idx === activeImageIndex ? "w-5 bg-brand-black" : "w-1.5 bg-brand-black/30"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Product Info & Controls */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand-charcoal/70">
            {product.category}
          </p>
          <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-brand-black">
            <Link
              href={`/products/${encodeURIComponent(product.slug)}`}
              className="hover:underline underline-offset-4"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-2 text-lg font-semibold tracking-tight text-brand-black">
            {formatINR(displayedPrice)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/85">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-6 space-y-5 border-t border-brand-lightgrey pt-5">
          {/* Package size selector comes BEFORE quantity selector */}
          {hasVariants && product.variants && (
            <VariantSelector
              variants={product.variants}
              selectedVariantId={selectedVariantId}
              onSelect={setSelectedVariantId}
              productName={product.name}
            />
          )}

          {/* Quantity Selector & Add to Cart */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-brand-charcoal">
                Quantity
              </span>
              <QuantitySelector
                quantity={quantity}
                onChange={setQuantity}
                label={product.name}
              />
            </div>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAddToCart}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 bg-brand-black px-6 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-all duration-200 hover:bg-brand-charcoal active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-brand-lightgrey disabled:text-brand-charcoal sm:max-w-[14rem]"
            >
              {!isAvailable ? (
                AVAILABILITY_LABELS[product.availability]
              ) : justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Cart
                </>
              ) : (
                "Add to Cart"
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
