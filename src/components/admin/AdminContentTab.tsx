"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { SiteCmsData, WhyChooseItem } from "@/lib/cmsTypes";

interface AdminContentTabProps {
  draft: SiteCmsData;
  onChangeDraft: (next: SiteCmsData) => void;
}

type ContentSubTab = "hero" | "collections_bundles" | "navigation_pages" | "faqs_policies";

function moveArrayItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function AdminContentTab({ draft, onChangeDraft }: AdminContentTabProps) {
  const [subTab, setSubTab] = useState<ContentSubTab>("hero");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const uploadSingleImage = async (
    files: FileList | null,
    key: string,
    onUrl: (url: string) => void
  ) => {
    if (!files || !files[0]) return;
    setUploadingKey(key);
    try {
      const fd = new FormData();
      fd.append("file", files[0]);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.url) {
        onUrl(json.url);
      }
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-medium text-brand-black">
          Website Content, Banners, Navigation & FAQs
        </h2>
        <p className="mt-1 text-xs text-brand-charcoal/80">
          Edit homepage banners, promotional announcements, collections, bundles, Why Choose Us,
          reviews, navigation links, About/Contact pages, FAQs, and store policies.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-brand-lightgrey pb-3">
        {[
          { id: "hero", label: "Banners, Hero & Announcements" },
          { id: "collections_bundles", label: "Collections, Bundles & Reviews" },
          { id: "navigation_pages", label: "Navigation, About & Contact" },
          { id: "faqs_policies", label: "FAQs & Policies" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id as ContentSubTab)}
            className={`px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors ${
              subTab === item.id
                ? "bg-brand-black text-brand-white"
                : "border border-brand-lightgrey bg-brand-white text-brand-black hover:border-brand-black"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SUBTAB 1: Announcement & Hero */}
      {subTab === "hero" && (
        <div className="space-y-6">
          {/* Announcement Banner */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Promotional Announcement Bar
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={draft.announcement.enabled}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      announcement: { ...draft.announcement, enabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-brand-black"
                />
                Show Announcement Bar at Top of Website
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Announcement Message
                </label>
                <input
                  type="text"
                  value={draft.announcement.text}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      announcement: { ...draft.announcement, text: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Promo Code / Discount Badge (Optional)
                </label>
                <input
                  type="text"
                  value={draft.announcement.promoCodeText}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      announcement: {
                        ...draft.announcement,
                        promoCodeText: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. FESTIVE10"
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Link Text
                  </label>
                  <input
                    type="text"
                    value={draft.announcement.linkLabel}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        announcement: {
                          ...draft.announcement,
                          linkLabel: e.target.value,
                        },
                      })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Link URL
                  </label>
                  <input
                    type="text"
                    value={draft.announcement.linkHref}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        announcement: { ...draft.announcement, linkHref: e.target.value },
                      })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Homepage Hero */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Homepage Hero Banner & Text
            </h3>

            <div className="flex flex-wrap items-center gap-4 border border-brand-lightgrey bg-brand-offwhite p-4">
              <img
                src={draft.homepage.heroImage}
                alt="Hero preview"
                className="h-24 w-40 border border-brand-lightgrey object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 bg-brand-black px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-white">
                <Upload className="h-3.5 w-3.5" />
                {uploadingKey === "hero" ? "Uploading..." : "Upload New Hero Banner"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files, "hero", (url) =>
                      onChangeDraft({
                        ...draft,
                        homepage: { ...draft.homepage, heroImage: url },
                      })
                    )
                  }
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Hero Eyebrow Label
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroEyebrow}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, heroEyebrow: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroHeadline}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, heroHeadline: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Hero Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={draft.homepage.heroSubheading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, heroSubheading: e.target.value },
                    })
                  }
                  className="w-full border border-brand-lightgrey p-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroPrimaryCtaLabel}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        heroPrimaryCtaLabel: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Primary Button Link
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroPrimaryCtaHref}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        heroPrimaryCtaHref: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroSecondaryCtaLabel}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        heroSecondaryCtaLabel: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Secondary Button Link
                </label>
                <input
                  type="text"
                  value={draft.homepage.heroSecondaryCtaHref}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        heroSecondaryCtaHref: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Homepage Headings */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Homepage Section Headings & Descriptions
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Featured Products Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.featuredHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, featuredHeading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Collections Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.collectionsHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        collectionsHeading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Featured Products Supporting Text
                </label>
                <input
                  type="text"
                  value={draft.homepage.featuredSubheading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        featuredSubheading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Why Choose Us Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.whyChooseHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        whyChooseHeading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Bundles Section Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.bundlesHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, bundlesHeading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Bundles Supporting Text
                </label>
                <input
                  type="text"
                  value={draft.homepage.bundlesSubheading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        bundlesSubheading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Reviews Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.reviewsHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: { ...draft.homepage, reviewsHeading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Newsletter Heading
                </label>
                <input
                  type="text"
                  value={draft.homepage.newsletterHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        newsletterHeading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Newsletter Supporting Text
                </label>
                <input
                  type="text"
                  value={draft.homepage.newsletterSubheading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      homepage: {
                        ...draft.homepage,
                        newsletterSubheading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SUBTAB 2: Collections, Why Choose Us, Bundles & Reviews */}
      {subTab === "collections_bundles" && (
        <div className="space-y-6">
          {/* Collections */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Collections Editor
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    collections: [
                      ...draft.collections,
                      {
                        slug: `collection-${Date.now().toString(36)}`,
                        name: "New Collection",
                        description: "Describe this collection.",
                        image: "/images/hero-interior.jpg",
                        imageAlt: "New collection image",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Collection
              </button>
            </div>

            <div className="space-y-4">
              {draft.collections.map((col, idx) => (
                <div
                  key={col.slug}
                  className="grid grid-cols-1 gap-4 border border-brand-lightgrey bg-brand-offwhite p-4 sm:grid-cols-12"
                >
                  <div className="flex flex-col items-center gap-2 sm:col-span-3">
                    <img
                      src={col.image}
                      alt={col.name}
                      className="h-24 w-full border border-brand-lightgrey bg-brand-white object-contain p-1"
                    />
                    <label className="cursor-pointer text-[11px] font-medium underline">
                      {uploadingKey === `col-${idx}` ? "Uploading..." : "Change Image"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          uploadSingleImage(e.target.files, `col-${idx}`, (url) => {
                            const next = draft.collections.map((c, i) =>
                              i === idx ? { ...c, image: url } : c
                            );
                            onChangeDraft({ ...draft, collections: next });
                          })
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="space-y-2 sm:col-span-8">
                    <input
                      type="text"
                      value={col.name}
                      onChange={(e) => {
                        const next = draft.collections.map((c, i) =>
                          i === idx ? { ...c, name: e.target.value } : c
                        );
                        onChangeDraft({ ...draft, collections: next });
                      }}
                      className="h-9 w-full border border-brand-lightgrey bg-brand-white px-3 text-sm font-medium"
                    />
                    <textarea
                      rows={2}
                      value={col.description}
                      onChange={(e) => {
                        const next = draft.collections.map((c, i) =>
                          i === idx ? { ...c, description: e.target.value } : c
                        );
                        onChangeDraft({ ...draft, collections: next });
                      }}
                      className="w-full border border-brand-lightgrey bg-brand-white p-2.5 text-xs"
                    />
                  </div>

                  <div className="flex items-start justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          collections: draft.collections.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Delete collection"
                      className="border border-red-300 bg-brand-white p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Why Choose Us Highlights */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Why Choose Us Highlights
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {draft.whyChooseItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-4"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = draft.whyChooseItems.map((w, i) =>
                          i === idx ? { ...w, title: e.target.value } : w
                        );
                        onChangeDraft({ ...draft, whyChooseItems: next });
                      }}
                      className="h-9 flex-1 border border-brand-lightgrey bg-brand-white px-3 text-xs font-semibold"
                    />
                    <select
                      value={item.icon}
                      onChange={(e) => {
                        const next = draft.whyChooseItems.map((w, i) =>
                          i === idx
                            ? { ...w, icon: e.target.value as WhyChooseItem["icon"] }
                            : w
                        );
                        onChangeDraft({ ...draft, whyChooseItems: next });
                      }}
                      className="h-9 border border-brand-lightgrey bg-brand-white px-2 text-xs"
                    >
                      <option value="layers">Layers</option>
                      <option value="sparkles">Finishes</option>
                      <option value="grid">Range</option>
                      <option value="headphones">Support</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const next = draft.whyChooseItems.map((w, i) =>
                        i === idx ? { ...w, description: e.target.value } : w
                      );
                      onChangeDraft({ ...draft, whyChooseItems: next });
                    }}
                    className="w-full border border-brand-lightgrey bg-brand-white p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Bundles with Included Products Picker */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Curated Bundles (&quot;Complete Your Project&quot;)
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    bundles: [
                      ...draft.bundles,
                      {
                        id: `bundle-${Date.now().toString(36)}`,
                        name: "New Project Bundle",
                        description: "Curated combination of products.",
                        items: draft.products[0]
                          ? [
                              {
                                productId: draft.products[0].id,
                                variantId: draft.products[0].variants?.[0]?.id,
                                quantity: 1,
                              },
                            ]
                          : [],
                        overridePrice: null,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Bundle
              </button>
            </div>

            <div className="space-y-4">
              {draft.bundles.map((bundle, idx) => (
                <div
                  key={bundle.id}
                  className="space-y-3 border border-brand-lightgrey bg-brand-offwhite p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      value={bundle.name}
                      onChange={(e) => {
                        const next = draft.bundles.map((b, i) =>
                          i === idx ? { ...b, name: e.target.value } : b
                        );
                        onChangeDraft({ ...draft, bundles: next });
                      }}
                      className="h-9 flex-1 border border-brand-lightgrey bg-brand-white px-3 text-sm font-medium"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Custom price (leave blank for exact sum)"
                      value={bundle.overridePrice ?? ""}
                      onChange={(e) => {
                        const val = e.target.value === "" ? null : Number(e.target.value);
                        const next = draft.bundles.map((b, i) =>
                          i === idx ? { ...b, overridePrice: val } : b
                        );
                        onChangeDraft({ ...draft, bundles: next });
                      }}
                      className="h-9 w-64 border border-brand-lightgrey bg-brand-white px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          bundles: draft.bundles.filter((_, i) => i !== idx),
                        })
                      }
                      className="border border-red-300 bg-brand-white p-2 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={bundle.description}
                    onChange={(e) => {
                      const next = draft.bundles.map((b, i) =>
                        i === idx ? { ...b, description: e.target.value } : b
                      );
                      onChangeDraft({ ...draft, bundles: next });
                    }}
                    className="w-full border border-brand-lightgrey bg-brand-white p-2.5 text-xs"
                  />

                  {/* Bundle Included Products Editor */}
                  <div className="space-y-2 border-t border-brand-lightgrey pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        Included Products ({bundle.items.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!draft.products[0]) return;
                          const first = draft.products[0];
                          const next = draft.bundles.map((b, i) =>
                            i === idx
                              ? {
                                  ...b,
                                  items: [
                                    ...b.items,
                                    {
                                      productId: first.id,
                                      variantId: first.variants?.[0]?.id,
                                      quantity: 1,
                                    },
                                  ],
                                }
                              : b
                          );
                          onChangeDraft({ ...draft, bundles: next });
                        }}
                        className="border border-brand-black bg-brand-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider"
                      >
                        + Add Item to Bundle
                      </button>
                    </div>

                    {bundle.items.map((ref, itemIdx) => {
                      const prod = draft.products.find((p) => p.id === ref.productId);
                      return (
                        <div key={itemIdx} className="flex flex-wrap items-center gap-2">
                          <select
                            value={ref.productId}
                            onChange={(e) => {
                              const picked = draft.products.find(
                                (p) => p.id === e.target.value
                              );
                              const next = draft.bundles.map((b, i) =>
                                i === idx
                                  ? {
                                      ...b,
                                      items: b.items.map((it, j) =>
                                        j === itemIdx
                                          ? {
                                              ...it,
                                              productId: e.target.value,
                                              variantId: picked?.variants?.[0]?.id,
                                            }
                                          : it
                                      ),
                                    }
                                  : b
                              );
                              onChangeDraft({ ...draft, bundles: next });
                            }}
                            className="h-8 flex-1 border border-brand-lightgrey bg-brand-white px-2 text-xs"
                          >
                            {draft.products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>

                          {prod?.variants && prod.variants.length > 0 && (
                            <select
                              value={ref.variantId || prod.variants[0].id}
                              onChange={(e) => {
                                const next = draft.bundles.map((b, i) =>
                                  i === idx
                                    ? {
                                        ...b,
                                        items: b.items.map((it, j) =>
                                          j === itemIdx
                                            ? { ...it, variantId: e.target.value }
                                            : it
                                        ),
                                      }
                                    : b
                                );
                                onChangeDraft({ ...draft, bundles: next });
                              }}
                              className="h-8 border border-brand-lightgrey bg-brand-white px-2 text-xs"
                            >
                              {prod.variants.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          )}

                          <input
                            type="number"
                            min={1}
                            value={ref.quantity}
                            onChange={(e) => {
                              const next = draft.bundles.map((b, i) =>
                                i === idx
                                  ? {
                                      ...b,
                                      items: b.items.map((it, j) =>
                                        j === itemIdx
                                          ? {
                                              ...it,
                                              quantity: Math.max(1, Number(e.target.value) || 1),
                                            }
                                          : it
                                      ),
                                    }
                                  : b
                              );
                              onChangeDraft({ ...draft, bundles: next });
                            }}
                            className="h-8 w-16 border border-brand-lightgrey bg-brand-white px-2 text-xs"
                          />

                          <button
                            type="button"
                            onClick={() => {
                              const next = draft.bundles.map((b, i) =>
                                i === idx
                                  ? {
                                      ...b,
                                      items: b.items.filter((_, j) => j !== itemIdx),
                                    }
                                  : b
                              );
                              onChangeDraft({ ...draft, bundles: next });
                            }}
                            className="h-8 border border-red-300 bg-brand-white px-2 text-[10px] text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Customer Reviews */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Customer Reviews / Testimonials
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    reviews: [
                      ...draft.reviews,
                      {
                        id: `rev-${Date.now().toString(36)}`,
                        author: "Customer Name",
                        role: "Verified Customer",
                        rating: 5,
                        text: "Share customer feedback here.",
                        productName: draft.products[0]?.name || "Product",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Review
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                Reviews Notice Banner (Clear blank once real customer reviews are live)
              </label>
              <input
                type="text"
                value={draft.homepage.reviewsNote}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    homepage: { ...draft.homepage, reviewsNote: e.target.value },
                  })
                }
                className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
              />
            </div>

            <div className="space-y-3">
              {draft.reviews.map((rev, idx) => (
                <div
                  key={rev.id}
                  className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-4"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={rev.author}
                      onChange={(e) => {
                        const next = draft.reviews.map((r, i) =>
                          i === idx ? { ...r, author: e.target.value } : r
                        );
                        onChangeDraft({ ...draft, reviews: next });
                      }}
                      placeholder="Author"
                      className="h-9 border border-brand-lightgrey bg-brand-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={rev.role}
                      onChange={(e) => {
                        const next = draft.reviews.map((r, i) =>
                          i === idx ? { ...r, role: e.target.value } : r
                        );
                        onChangeDraft({ ...draft, reviews: next });
                      }}
                      placeholder="Role / Label"
                      className="h-9 border border-brand-lightgrey bg-brand-white px-3 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={rev.productName}
                        onChange={(e) => {
                          const next = draft.reviews.map((r, i) =>
                            i === idx ? { ...r, productName: e.target.value } : r
                          );
                          onChangeDraft({ ...draft, reviews: next });
                        }}
                        placeholder="Product"
                        className="h-9 flex-1 border border-brand-lightgrey bg-brand-white px-3 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChangeDraft({
                            ...draft,
                            reviews: draft.reviews.filter((_, i) => i !== idx),
                          })
                        }
                        className="border border-red-300 bg-brand-white px-2.5 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={rev.text}
                    onChange={(e) => {
                      const next = draft.reviews.map((r, i) =>
                        i === idx ? { ...r, text: e.target.value } : r
                      );
                      onChangeDraft({ ...draft, reviews: next });
                    }}
                    className="w-full border border-brand-lightgrey bg-brand-white p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUBTAB 3: Navigation, About & Contact */}
      {subTab === "navigation_pages" && (
        <div className="space-y-6">
          {/* Navigation Menu */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Navigation Menu Links
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    navigation: [
                      ...draft.navigation,
                      {
                        id: `nav-${Date.now().toString(36)}`,
                        label: "New Link",
                        href: "/shop",
                        enabled: true,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Menu Link
              </button>
            </div>

            <div className="space-y-2">
              {draft.navigation.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 items-center gap-2 border border-brand-lightgrey bg-brand-offwhite p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = draft.navigation.map((n, i) =>
                        i === idx ? { ...n, label: e.target.value } : n
                      );
                      onChangeDraft({ ...draft, navigation: next });
                    }}
                    className="h-9 border border-brand-lightgrey bg-brand-white px-3 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => {
                      const next = draft.navigation.map((n, i) =>
                        i === idx ? { ...n, href: e.target.value } : n
                      );
                      onChangeDraft({ ...draft, navigation: next });
                    }}
                    className="h-9 border border-brand-lightgrey bg-brand-white px-3 text-xs sm:col-span-4"
                  />
                  <label className="flex items-center gap-1.5 text-xs sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={(e) => {
                        const next = draft.navigation.map((n, i) =>
                          i === idx ? { ...n, enabled: e.target.checked } : n
                        );
                        onChangeDraft({ ...draft, navigation: next });
                      }}
                      className="h-4 w-4 accent-brand-black"
                    />
                    Visible
                  </label>
                  <div className="flex items-center justify-end gap-1 sm:col-span-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          navigation: moveArrayItem(draft.navigation, idx, idx - 1),
                        })
                      }
                      aria-label="Move up"
                      className="flex h-8 w-8 items-center justify-center border border-brand-lightgrey bg-brand-white disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.navigation.length - 1}
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          navigation: moveArrayItem(draft.navigation, idx, idx + 1),
                        })
                      }
                      aria-label="Move down"
                      className="flex h-8 w-8 items-center justify-center border border-brand-lightgrey bg-brand-white disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          navigation: draft.navigation.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Delete link"
                      className="flex h-8 w-8 items-center justify-center border border-red-300 bg-brand-white text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* About Us Page */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              About Us Page Content
            </h3>

            <div className="flex flex-wrap items-center gap-4 border border-brand-lightgrey bg-brand-offwhite p-4">
              <img
                src={draft.about.image || "/images/hero-interior.jpg"}
                alt="About preview"
                className="h-20 w-32 border border-brand-lightgrey object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 bg-brand-black px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-white">
                <Upload className="h-3.5 w-3.5" />
                {uploadingKey === "about" ? "Uploading..." : "Change About Page Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files, "about", (url) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, image: url },
                      })
                    )
                  }
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Main Heading
                </label>
                <input
                  type="text"
                  value={draft.about.heading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      about: { ...draft.about, heading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Introduction Text
                </label>
                <textarea
                  rows={2}
                  value={draft.about.intro}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      about: { ...draft.about, intro: e.target.value },
                    })
                  }
                  className="w-full border border-brand-lightgrey p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-brand-lightgrey pt-4 sm:grid-cols-3">
                <div className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-3">
                  <input
                    type="text"
                    value={draft.about.pillar1Title}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar1Title: e.target.value },
                      })
                    }
                    className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draft.about.pillar1Body}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar1Body: e.target.value },
                      })
                    }
                    className="w-full border border-brand-lightgrey bg-brand-white p-2 text-xs"
                  />
                </div>
                <div className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-3">
                  <input
                    type="text"
                    value={draft.about.pillar2Title}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar2Title: e.target.value },
                      })
                    }
                    className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draft.about.pillar2Body}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar2Body: e.target.value },
                      })
                    }
                    className="w-full border border-brand-lightgrey bg-brand-white p-2 text-xs"
                  />
                </div>
                <div className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-3">
                  <input
                    type="text"
                    value={draft.about.pillar3Title}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar3Title: e.target.value },
                      })
                    }
                    className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={draft.about.pillar3Body}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        about: { ...draft.about, pillar3Body: e.target.value },
                      })
                    }
                    className="w-full border border-brand-lightgrey bg-brand-white p-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Company Story / Showroom Heading
                </label>
                <input
                  type="text"
                  value={draft.about.storyHeading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      about: { ...draft.about, storyHeading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Company Story / Showroom Section Text
                </label>
                <textarea
                  rows={3}
                  value={draft.about.storyBody}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      about: { ...draft.about, storyBody: e.target.value },
                    })
                  }
                  className="w-full border border-brand-lightgrey p-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Contact Us Page */}
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Contact Page Headings
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Page Heading
                </label>
                <input
                  type="text"
                  value={draft.contactPage.heading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      contactPage: { ...draft.contactPage, heading: e.target.value },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Supporting Text
                </label>
                <input
                  type="text"
                  value={draft.contactPage.subheading}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      contactPage: {
                        ...draft.contactPage,
                        subheading: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full border border-brand-lightgrey px-3 text-sm"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SUBTAB 4: FAQs & Policies */}
      {subTab === "faqs_policies" && (
        <div className="space-y-6">
          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-brand-black">
                Frequently Asked Questions (FAQs)
              </h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    faqs: [
                      ...draft.faqs,
                      {
                        id: `faq-${Date.now().toString(36)}`,
                        question: "New Question?",
                        answer: "Provide clear answer here.",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </div>

            <div className="space-y-3">
              {draft.faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="space-y-2 border border-brand-lightgrey bg-brand-offwhite p-4"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = draft.faqs.map((f, i) =>
                          i === idx ? { ...f, question: e.target.value } : f
                        );
                        onChangeDraft({ ...draft, faqs: next });
                      }}
                      className="h-9 flex-1 border border-brand-lightgrey bg-brand-white px-3 text-sm font-medium"
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          faqs: moveArrayItem(draft.faqs, idx, idx - 1),
                        })
                      }
                      aria-label="Move FAQ up"
                      className="border border-brand-lightgrey bg-brand-white px-2 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.faqs.length - 1}
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          faqs: moveArrayItem(draft.faqs, idx, idx + 1),
                        })
                      }
                      aria-label="Move FAQ down"
                      className="border border-brand-lightgrey bg-brand-white px-2 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          faqs: draft.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="border border-red-300 bg-brand-white px-2.5 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = draft.faqs.map((f, i) =>
                        i === idx ? { ...f, answer: e.target.value } : f
                      );
                      onChangeDraft({ ...draft, faqs: next });
                    }}
                    className="w-full border border-brand-lightgrey bg-brand-white p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 border border-brand-lightgrey bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Store Policies (Displayed on FAQ / Info Sections)
            </h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Shipping Policy Title
                </label>
                <input
                  type="text"
                  value={draft.policies.shippingPolicyTitle}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        shippingPolicyTitle: e.target.value,
                      },
                    })
                  }
                  className="mb-2 h-9 w-full border border-brand-lightgrey px-3 text-sm"
                />
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Shipping Policy Details
                </label>
                <textarea
                  rows={2}
                  value={draft.policies.shippingPolicyBody}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        shippingPolicyBody: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-brand-lightgrey p-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Returns & Exchange Policy Title
                </label>
                <input
                  type="text"
                  value={draft.policies.returnPolicyTitle}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        returnPolicyTitle: e.target.value,
                      },
                    })
                  }
                  className="mb-2 h-9 w-full border border-brand-lightgrey px-3 text-sm"
                />
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Returns & Exchange Policy Details
                </label>
                <textarea
                  rows={2}
                  value={draft.policies.returnPolicyBody}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        returnPolicyBody: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-brand-lightgrey p-3 text-sm"
                />
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
