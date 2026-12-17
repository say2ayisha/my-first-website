"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStorefront } from "@/context/StorefrontContext";

export function Footer() {
  const pathname = usePathname();
  const { data } = useStorefront();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = data.navigation.filter((n) => n.enabled);

  return (
    <footer className="border-t border-brand-lightgrey bg-brand-black text-brand-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              {data.company.logoImage ? (
                <img
                  src={data.company.logoImage}
                  alt={data.company.brandName}
                  className="h-9 max-w-[140px] object-contain"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center border border-brand-white text-xs font-semibold tracking-widest">
                  {data.company.brandShortMark}
                </span>
              )}
              <span className="font-serif text-2xl font-semibold tracking-[0.14em]">
                {data.company.brandName}
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-white/75">
              {data.company.footerTagline || data.company.companyDescription}
            </p>
            {data.company.socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-4 text-xs text-brand-white/75">
                {data.company.socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    className="underline underline-offset-4 transition-colors hover:text-brand-white"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white/60">
              Explore
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {navLinks.map((link) => (
                <li key={`footer-${link.id}`}>
                  <Link
                    href={link.href}
                    className="text-brand-white/85 transition-colors hover:text-brand-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white/60">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-white/80">
              <li>{data.company.email}</li>
              <li>{data.company.phone}</li>
              {data.company.whatsappNumber && (
                <li className="text-xs text-brand-white/70">
                  WhatsApp: {data.company.whatsappNumber}
                </li>
              )}
              <li>{data.company.addressLine1}</li>
              <li>{data.company.addressLine2}</li>
              <li className="pt-1 text-xs text-brand-white/60">{data.company.workingHours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-brand-white/15 pt-8 text-xs text-brand-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {data.company.brandName}. {data.company.copyrightText}
          </p>
          <div className="flex flex-wrap gap-6">
            <Link href="/cart" className="hover:text-brand-white">
              Shopping Cart
            </Link>
            <Link href="/checkout" className="hover:text-brand-white">
              Checkout
            </Link>
            <Link href="/faq" className="hover:text-brand-white">
              Shipping & Returns
            </Link>
            <Link href="/admin" className="hover:text-brand-white">
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
