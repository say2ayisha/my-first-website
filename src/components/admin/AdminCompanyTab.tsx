"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { CompanyInfo, StoreSettings } from "@/lib/cmsTypes";

interface AdminCompanyTabProps {
  company: CompanyInfo;
  settings: StoreSettings;
  onChangeCompany: (next: CompanyInfo) => void;
  onChangeSettings: (next: StoreSettings) => void;
}

export function AdminCompanyTab({
  company,
  settings,
  onChangeCompany,
  onChangeSettings,
}: AdminCompanyTabProps) {
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append("file", files[0]);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.url) {
        onChangeCompany({ ...company, logoImage: json.url });
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const addSocial = () => {
    onChangeCompany({
      ...company,
      socialLinks: [
        ...company.socialLinks,
        {
          id: `social-${Date.now().toString(36)}`,
          label: "Instagram",
          href: "https://instagram.com/",
          handle: "@yourhandle",
        },
      ],
    });
  };

  const updateSocial = (idx: number, field: "label" | "href" | "handle", value: string) => {
    const next = company.socialLinks.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    onChangeCompany({ ...company, socialLinks: next });
  };

  const removeSocial = (idx: number) => {
    onChangeCompany({
      ...company,
      socialLinks: company.socialLinks.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-medium text-brand-black">
          Company Details & Store Settings
        </h2>
        <p className="mt-1 text-xs text-brand-charcoal/80">
          Updates to brand name, logo, phone numbers, WhatsApp, email, address, hours, social
          links, and shipping rules reflect across the Header, Footer, Contact page, Cart, and
          Checkout once published.
        </p>
      </div>

      {/* Brand Identity */}
      <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
        <h3 className="font-serif text-xl font-medium text-brand-black">
          Brand Identity & Logo
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Brand / Company Name
            </label>
            <input
              type="text"
              value={company.brandName}
              onChange={(e) => onChangeCompany({ ...company, brandName: e.target.value })}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Short Monogram Mark
            </label>
            <input
              type="text"
              maxLength={4}
              value={company.brandShortMark}
              onChange={(e) =>
                onChangeCompany({ ...company, brandShortMark: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Company Tagline / Description
            </label>
            <textarea
              rows={2}
              value={company.companyDescription}
              onChange={(e) =>
                onChangeCompany({ ...company, companyDescription: e.target.value })
              }
              className="w-full border border-brand-lightgrey p-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-brand-lightgrey pt-4">
          {company.logoImage && (
            <img
              src={company.logoImage}
              alt="Uploaded brand logo"
              className="h-12 max-w-[160px] border border-brand-lightgrey bg-brand-offwhite object-contain p-1"
            />
          )}
          <label className="inline-flex cursor-pointer items-center gap-2 bg-brand-black px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-white">
            <Upload className="h-3.5 w-3.5" />
            {uploadingLogo ? "Uploading..." : "Upload Logo Image"}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleLogoUpload(e.target.files)}
              className="sr-only"
            />
          </label>
          {company.logoImage && (
            <button
              type="button"
              onClick={() => onChangeCompany({ ...company, logoImage: "" })}
              className="border border-brand-lightgrey px-3 py-2 text-xs text-red-700 hover:bg-red-50"
            >
              Remove Image Logo (Use Text Mark)
            </button>
          )}
        </div>
      </section>

      {/* Contact & Location */}
      <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
        <h3 className="font-serif text-xl font-medium text-brand-black">
          Contact Details, WhatsApp & Location
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Business Email
            </label>
            <input
              type="email"
              value={company.email}
              onChange={(e) => onChangeCompany({ ...company, email: e.target.value })}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Customer Support Email
            </label>
            <input
              type="email"
              value={company.supportEmail}
              onChange={(e) =>
                onChangeCompany({ ...company, supportEmail: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Contact Phone Number
            </label>
            <input
              type="text"
              value={company.phone}
              onChange={(e) => onChangeCompany({ ...company, phone: e.target.value })}
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              WhatsApp Business Number
            </label>
            <input
              type="text"
              value={company.whatsappNumber}
              onChange={(e) =>
                onChangeCompany({ ...company, whatsappNumber: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Address Line 1
            </label>
            <input
              type="text"
              value={company.addressLine1}
              onChange={(e) =>
                onChangeCompany({ ...company, addressLine1: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Address Line 2 (City, State, PIN)
            </label>
            <input
              type="text"
              value={company.addressLine2}
              onChange={(e) =>
                onChangeCompany({ ...company, addressLine2: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Business Operating Hours
            </label>
            <input
              type="text"
              value={company.workingHours}
              onChange={(e) =>
                onChangeCompany({ ...company, workingHours: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Social Media & Footer */}
      <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-medium text-brand-black">
            Social Links & Footer Details
          </h3>
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Social Link
          </button>
        </div>

        <div className="space-y-3">
          {company.socialLinks.map((social, idx) => (
            <div key={social.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={social.label}
                onChange={(e) => updateSocial(idx, "label", e.target.value)}
                placeholder="Platform (e.g. Instagram)"
                className="h-9 border border-brand-lightgrey px-3 text-xs sm:col-span-3"
              />
              <input
                type="text"
                value={social.handle}
                onChange={(e) => updateSocial(idx, "handle", e.target.value)}
                placeholder="@handle"
                className="h-9 border border-brand-lightgrey px-3 text-xs sm:col-span-3"
              />
              <input
                type="text"
                value={social.href}
                onChange={(e) => updateSocial(idx, "href", e.target.value)}
                placeholder="https://..."
                className="h-9 border border-brand-lightgrey px-3 text-xs sm:col-span-5"
              />
              <button
                type="button"
                onClick={() => removeSocial(idx)}
                aria-label="Remove social link"
                className="flex h-9 items-center justify-center border border-red-300 text-red-700 hover:bg-red-50 sm:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-brand-lightgrey pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Footer Summary Tagline
            </label>
            <input
              type="text"
              value={company.footerTagline}
              onChange={(e) =>
                onChangeCompany({ ...company, footerTagline: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Copyright Note
            </label>
            <input
              type="text"
              value={company.copyrightText}
              onChange={(e) =>
                onChangeCompany({ ...company, copyrightText: e.target.value })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Shipping & COD Settings */}
      <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
        <h3 className="font-serif text-xl font-medium text-brand-black">
          Shipping Charges & Checkout Payment Rules
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Standard Shipping Rate (₹)
            </label>
            <input
              type="number"
              min={0}
              value={settings.standardShippingRate}
              onChange={(e) =>
                onChangeSettings({
                  ...settings,
                  standardShippingRate: Number(e.target.value) || 0,
                })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Free Shipping Above (₹)
            </label>
            <input
              type="number"
              min={0}
              value={settings.freeShippingThreshold}
              onChange={(e) =>
                onChangeSettings({
                  ...settings,
                  freeShippingThreshold: Number(e.target.value) || 0,
                })
              }
              className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
            />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input
              id="cod-toggle"
              type="checkbox"
              checked={settings.enableCOD}
              onChange={(e) =>
                onChangeSettings({ ...settings, enableCOD: e.target.checked })
              }
              className="h-4 w-4 accent-brand-black"
            />
            <label htmlFor="cod-toggle" className="text-xs font-medium text-brand-black">
              Enable Cash on Delivery (COD)
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
