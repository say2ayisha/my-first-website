"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStorefront } from "@/context/StorefrontContext";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, isHydrated } = useCart();
  const { data } = useStorefront();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = data.navigation.filter((item) => item.enabled);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <>
      {data.announcement.enabled && (
        <div className="bg-brand-black px-4 py-2 text-center text-xs text-brand-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{data.announcement.text}</span>
            {data.announcement.promoCodeText && (
              <span className="border border-brand-white/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest">
                {data.announcement.promoCodeText}
              </span>
            )}
            {data.announcement.linkLabel && data.announcement.linkHref && (
              <Link
                href={data.announcement.linkHref}
                className="font-medium underline underline-offset-4 hover:text-brand-white/80"
              >
                {data.announcement.linkLabel}
              </Link>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-brand-lightgrey bg-brand-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo (Left) */}
          <Link
            href="/"
            className="group flex items-center gap-3 text-brand-black"
            onClick={() => setMobileMenuOpen(false)}
          >
            {data.company.logoImage ? (
              <img
                src={data.company.logoImage}
                alt={data.company.brandName}
                className="h-10 max-w-[140px] object-contain"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-brand-black bg-brand-black text-xs font-semibold tracking-widest text-brand-white transition-colors group-hover:bg-brand-charcoal">
                {data.company.brandShortMark}
              </span>
            )}
            <span className="whitespace-nowrap font-serif text-lg font-semibold tracking-[0.12em] sm:text-2xl sm:tracking-[0.14em]">
              {data.company.brandName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  className={`relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                    isActive
                      ? "text-brand-black after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-brand-black"
                      : "text-brand-charcoal/80 hover:text-brand-black"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Utility Actions (Search, Cart, Mobile Hamburger) */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle product search"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center text-brand-black transition-colors hover:bg-brand-offwhite"
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <Link
              href="/cart"
              aria-label={`Shopping cart with ${isHydrated ? totalCount : 0} items`}
              className="relative flex h-10 items-center gap-2 border border-brand-lightgrey px-3 text-brand-black transition-colors hover:border-brand-black hover:bg-brand-offwhite"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-semibold tabular-nums">
                {isHydrated ? totalCount : 0}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center text-brand-black transition-colors hover:bg-brand-offwhite lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-brand-lightgrey bg-brand-offwhite px-4 py-4 sm:px-6 lg:px-8">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-3"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paints, textures, roof coatings..."
                aria-label="Search products"
                autoFocus
                className="h-11 flex-1 border border-brand-lightgrey bg-brand-white px-4 text-sm text-brand-black placeholder:text-brand-charcoal/50 focus:border-brand-black focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 bg-brand-black px-6 text-xs font-medium uppercase tracking-[0.14em] text-brand-white transition-colors hover:bg-brand-charcoal"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        <div
          className={`border-t border-brand-lightgrey bg-brand-white transition-all duration-300 lg:hidden ${
            mobileMenuOpen
              ? "max-h-[85vh] overflow-y-auto opacity-100"
              : "max-h-0 overflow-hidden border-t-0 opacity-0"
          }`}
        >
          <div className="space-y-4 px-4 py-6 sm:px-6">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paints & finishes..."
                aria-label="Mobile product search"
                className="h-10 flex-1 border border-brand-lightgrey bg-brand-offwhite px-3 text-sm text-brand-black focus:border-brand-black focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 bg-brand-black px-4 text-xs font-medium uppercase tracking-wider text-brand-white"
              >
                Go
              </button>
            </form>

            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`border-b border-brand-lightgrey/60 py-3 text-sm font-medium uppercase tracking-[0.12em] ${
                      isActive ? "text-brand-black" : "text-brand-charcoal/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium uppercase tracking-[0.12em] text-brand-black"
              >
                Shopping Cart ({isHydrated ? totalCount : 0})
              </Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
