"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { VariantSelector } from "@/components/VariantSelector";
import { QuantitySelector } from "@/components/QuantitySelector";
import { ProductGrid } from "@/components/ProductGrid";

interface ProductDetailClientProps {
  slug: string;
}

export function ProductDetailClient({ slug }: ProductDetailClientProps) {
  const { data } = useStorefront();
  const { addItem } = useCart();

  const product = data.products.find((p) => p.slug === slug || p.id === slug);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants?.[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      if (!product.variants.some((v) => v.id === selectedVariantId)) {
        setSelectedVariantId(product.variants[0].id);
      }
    }
  }, [product, selectedVariantId]);

  if (!product || product.availability === "discontinued") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-medium text-brand-black">
          Product Not Found
        </h1>
        <p className="mt-3 text-sm text-brand-charcoal/85">
          This product may have been removed or marked as discontinued.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-11 items-center justify-center bg-brand-black px-7 text-xs font-medium uppercase tracking-[0.14em] text-brand-white hover:bg-brand-charcoal"
        >
          Browse Shop All
        </Link>
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0 ? product.images : [product.image];
  const safeImageIdx = activeImageIndex >= gallery.length ? 0 : activeImageIndex;
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const matchedVariant = hasVariants
    ? product.variants?.find((v) => v.id === selectedVariantId) || product.variants?.[0]
    : undefined;
  const displayedPrice = matchedVariant ? matchedVariant.price : product.price;
  const isAvailable = product.availability === "available";
  const activeImage =
    matchedVariant?.image && gallery.length === 1
      ? matchedVariant.image
      : gallery[safeImageIdx] || product.image;

  const relatedProducts = data.products
    .filter((p) => p.id !== product.id && p.availability !== "discontinued")
    .slice(0, 2);

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(product, hasVariants ? selectedVariantId : undefined, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="bg-brand-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-brand-charcoal hover:text-brand-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop All
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="space-y-4 lg:col-span-6">
            <div className="relative aspect-square overflow-hidden border border-brand-lightgrey bg-brand-offwhite p-6 sm:p-10">
              <img
                src={activeImage}
                alt={product.imageAlt || product.name}
                className="h-full w-full object-contain"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex(
                        (prev) => (prev - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-brand-lightgrey bg-brand-white/95 text-brand-black hover:border-brand-black"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex((prev) => (prev + 1) % gallery.length)}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-brand-lightgrey bg-brand-white/95 text-brand-black hover:border-brand-black"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-square border p-2 transition-colors ${
                      idx === safeImageIdx
                        ? "border-brand-black bg-brand-offwhite"
                        : "border-brand-lightgrey bg-brand-white hover:border-brand-charcoal"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-charcoal/70">
                {product.category}
              </p>
              <h1 className="mt-3 font-serif text-3xl font-medium leading-tight text-brand-black sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-4 text-2xl font-semibold text-brand-black">
                {formatINR(displayedPrice)}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                {product.shortDescription}
              </p>

              <dl className="mt-6 space-y-3 border-y border-brand-lightgrey py-5 text-sm">
                {product.packInfo && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-brand-charcoal/75">Packaging</dt>
                    <dd className="text-right font-medium text-brand-black">
                      {product.packInfo}
                    </dd>
                  </div>
                )}
                {product.applicationNote && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-brand-charcoal/75">Application</dt>
                    <dd className="text-right font-medium text-brand-black">
                      {product.applicationNote}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-brand-charcoal/75">Availability</dt>
                  <dd className="text-right font-medium uppercase text-brand-black">
                    {product.availability.replace(/_/g, " ")}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 space-y-6">
                {hasVariants && product.variants && (
                  <VariantSelector
                    variants={product.variants}
                    selectedVariantId={selectedVariantId}
                    onSelect={setSelectedVariantId}
                    productName={product.name}
                  />
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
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
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-brand-black px-8 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal disabled:cursor-not-allowed disabled:bg-brand-lightgrey disabled:text-brand-charcoal"
                  >
                    {!isAvailable ? (
                      product.availability.replace(/_/g, " ")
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
          </div>
        </div>

        {/* Related Finishes */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-brand-lightgrey pt-14">
            <h2 className="font-serif text-3xl font-medium text-brand-black">
              More Finishes & Coatings
            </h2>
            <div className="mt-8">
              <ProductGrid products={relatedProducts} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
