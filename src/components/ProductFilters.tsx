"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";

export type PriceRangeFilter = "all" | "under-1500" | "1500-3000" | "above-3000";
export type SortOption = "featured" | "price-asc" | "price-desc" | "alpha-asc";

interface ProductFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCollection: string;
  onCollectionChange: (value: string) => void;
  priceRange: PriceRangeFilter;
  onPriceRangeChange: (value: PriceRangeFilter) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  resultCount: number;
  totalCount: number;
  onReset: () => void;
}

export function ProductFilters({
  searchQuery,
  onSearchChange,
  selectedCollection,
  onCollectionChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
  resultCount,
  totalCount,
  onReset,
}: ProductFiltersProps) {
  const { data } = useStorefront();

  const hasActiveFilter =
    searchQuery.trim() !== "" ||
    selectedCollection !== "all" ||
    priceRange !== "all" ||
    sortBy !== "featured";

  return (
    <div className="border border-brand-lightgrey bg-brand-offwhite p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div>
          <label
            htmlFor="shop-search"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Search Products
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/50" />
            <input
              id="shop-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by product name..."
              className="h-11 w-full border border-brand-lightgrey bg-brand-white pl-9 pr-3 text-sm text-brand-black placeholder:text-brand-charcoal/50 focus:border-brand-black focus:outline-none"
            />
          </div>
        </div>

        {/* Category / Collection Filter */}
        <div>
          <label
            htmlFor="shop-category"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Category / Collection
          </label>
          <select
            id="shop-category"
            value={selectedCollection}
            onChange={(e) => onCollectionChange(e.target.value)}
            className="h-11 w-full border border-brand-lightgrey bg-brand-white px-3 text-sm text-brand-black focus:border-brand-black focus:outline-none"
          >
            <option value="all">All Categories</option>
            {data.collections.map((col) => (
              <option key={col.slug} value={col.slug}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range Filter */}
        <div>
          <label
            htmlFor="shop-price"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Price Range
          </label>
          <select
            id="shop-price"
            value={priceRange}
            onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeFilter)}
            className="h-11 w-full border border-brand-lightgrey bg-brand-white px-3 text-sm text-brand-black focus:border-brand-black focus:outline-none"
          >
            <option value="all">All Prices</option>
            <option value="under-1500">Under ₹1,500</option>
            <option value="1500-3000">₹1,500 – ₹3,000</option>
            <option value="above-3000">Above ₹3,000</option>
          </select>
        </div>

        {/* Sorting */}
        <div>
          <label
            htmlFor="shop-sort"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-charcoal"
          >
            Sort By
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-11 w-full border border-brand-lightgrey bg-brand-white px-3 text-sm text-brand-black focus:border-brand-black focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="alpha-asc">Alphabetical (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-lightgrey pt-4 text-xs text-brand-charcoal">
        <span>
          Showing <strong className="text-brand-black">{resultCount}</strong> of{" "}
          <strong className="text-brand-black">{totalCount}</strong> products
        </span>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 font-medium uppercase tracking-wider text-brand-black underline underline-offset-4 hover:text-brand-charcoal"
          >
            <X className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
