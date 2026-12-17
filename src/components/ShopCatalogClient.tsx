"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStorefront } from "@/context/StorefrontContext";
import { ProductGrid } from "@/components/ProductGrid";
import {
  PriceRangeFilter,
  ProductFilters,
  SortOption,
} from "@/components/ProductFilters";

export function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data } = useStorefront();

  const initialQuery = searchParams.get("q") || "";
  const initialCollection = searchParams.get("collection") || "all";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
    setSelectedCollection(searchParams.get("collection") || "all");
  }, [searchParams]);

  const activeCollectionMeta = useMemo(() => {
    if (selectedCollection === "all") return null;
    return data.collections.find((c) => c.slug === selectedCollection) || null;
  }, [selectedCollection, data.collections]);

  const visibleProducts = useMemo(
    () => data.products.filter((p) => p.availability !== "discontinued"),
    [data.products]
  );

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = visibleProducts.filter((product) => {
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.category.toLowerCase().includes(q)
      ) {
        return false;
      }

      if (
        selectedCollection !== "all" &&
        !product.collections.includes(selectedCollection)
      ) {
        return false;
      }

      if (priceRange !== "all") {
        const candidatePrices =
          product.variants && product.variants.length > 0
            ? product.variants.map((v) => v.price)
            : [product.price];

        const matchesRange = candidatePrices.some((p) => {
          if (priceRange === "under-1500") return p < 1500;
          if (priceRange === "1500-3000") return p >= 1500 && p <= 3000;
          if (priceRange === "above-3000") return p > 3000;
          return true;
        });

        if (!matchesRange) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "alpha-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "featured":
      default:
        sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
        break;
    }

    return sorted;
  }, [visibleProducts, searchQuery, selectedCollection, priceRange, sortBy]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedCollection("all");
    setPriceRange("all");
    setSortBy("featured");
    router.replace("/shop");
  };

  return (
    <div className="space-y-10">
      {activeCollectionMeta && (
        <div className="border-l-2 border-brand-black bg-brand-offwhite px-6 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
            Active Collection Filter
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-brand-black">
            {activeCollectionMeta.name}
          </h2>
          <p className="mt-1 text-sm text-brand-charcoal/85">
            {activeCollectionMeta.description}
          </p>
        </div>
      )}

      <ProductFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCollection={selectedCollection}
        onCollectionChange={setSelectedCollection}
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
        sortBy={sortBy}
        onSortChange={setSortBy}
        resultCount={filteredAndSortedProducts.length}
        totalCount={visibleProducts.length}
        onReset={handleReset}
      />

      <ProductGrid
        products={filteredAndSortedProducts}
        emptyMessage="Try clearing your search query or adjusting the category and price range filters."
      />
    </div>
  );
}
