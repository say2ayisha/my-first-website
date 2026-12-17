"use client";

import React, { useState } from "react";
import { Edit2, Plus, Trash2, Upload, X } from "lucide-react";
import { CmsCollection, CmsProduct, ProductAvailability, ProductVariant } from "@/lib/cmsTypes";
import { formatINR } from "@/lib/format";

interface AdminProductsTabProps {
  products: CmsProduct[];
  collections: CmsCollection[];
  onChangeProducts: (nextProducts: CmsProduct[]) => void;
}

function createEmptyProduct(order: number): CmsProduct {
  return {
    id: `product-${Date.now().toString(36)}`,
    slug: `new-product-${Date.now().toString(36)}`,
    name: "",
    price: 0,
    image: "",
    images: [],
    imageAlt: "",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures"],
    shortDescription: "",
    applicationNote: "",
    packInfo: "",
    availability: "available",
    featured: true,
    featuredOrder: order,
    variants: undefined,
  };
}

export function AdminProductsTab({
  products,
  collections,
  onChangeProducts,
}: AdminProductsTabProps) {
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<CmsProduct | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openNewProduct = () => {
    setFormError(null);
    setIsNew(true);
    setEditingProduct(createEmptyProduct(products.length + 1));
  };

  const openEditProduct = (product: CmsProduct) => {
    setFormError(null);
    setIsNew(false);
    setEditingProduct(JSON.parse(JSON.stringify(product)));
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editingProduct) return;
    setUploading(true);
    setFormError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Upload failed");
        }
        uploadedUrls.push(json.url);
      }

      const nextImages = [...(editingProduct.images || []), ...uploadedUrls];
      setEditingProduct({
        ...editingProduct,
        images: nextImages,
        image: nextImages[0] || editingProduct.image,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (idx: number) => {
    if (!editingProduct) return;
    const nextImages = editingProduct.images.filter((_, i) => i !== idx);
    setEditingProduct({
      ...editingProduct,
      images: nextImages,
      image: nextImages[0] || "",
    });
  };

  const handleMakePrimaryImage = (idx: number) => {
    if (!editingProduct) return;
    const chosen = editingProduct.images[idx];
    const rest = editingProduct.images.filter((_, i) => i !== idx);
    const nextImages = [chosen, ...rest];
    setEditingProduct({
      ...editingProduct,
      images: nextImages,
      image: chosen,
    });
  };

  const toggleCollection = (slug: string) => {
    if (!editingProduct) return;
    const exists = editingProduct.collections.includes(slug);
    const next = exists
      ? editingProduct.collections.filter((c) => c !== slug)
      : [...editingProduct.collections, slug];
    setEditingProduct({ ...editingProduct, collections: next });
  };

  const enableVariantsMode = (enable: boolean) => {
    if (!editingProduct) return;
    if (enable) {
      const base = editingProduct.price || 1000;
      setEditingProduct({
        ...editingProduct,
        variants: editingProduct.variants?.length
          ? editingProduct.variants
          : [{ id: "std", label: "Standard", price: base }],
      });
    } else {
      const firstPrice = editingProduct.variants?.[0]?.price ?? editingProduct.price;
      setEditingProduct({
        ...editingProduct,
        price: firstPrice,
        variants: undefined,
      });
    }
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editingProduct || !editingProduct.variants) return;
    const next = editingProduct.variants.map((v, i) =>
      i === idx ? { ...v, ...patch } : v
    );
    setEditingProduct({ ...editingProduct, variants: next });
  };

  const addVariantRow = () => {
    if (!editingProduct) return;
    const next = [
      ...(editingProduct.variants || []),
      { id: `size-${Date.now().toString(36)}`, label: "New Size", price: 0 },
    ];
    setEditingProduct({ ...editingProduct, variants: next });
  };

  const removeVariantRow = (idx: number) => {
    if (!editingProduct || !editingProduct.variants) return;
    const next = editingProduct.variants.filter((_, i) => i !== idx);
    setEditingProduct({
      ...editingProduct,
      variants: next.length > 0 ? next : undefined,
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (!editingProduct.name.trim()) {
      setFormError("Product name is required.");
      return;
    }

    const images =
      editingProduct.images.length > 0
        ? editingProduct.images
        : editingProduct.image
        ? [editingProduct.image]
        : [];

    if (images.length === 0) {
      setFormError("Please upload or provide at least one product image.");
      return;
    }

    const cleanSlug =
      editingProduct.slug.trim() ||
      editingProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const normalized: CmsProduct = {
      ...editingProduct,
      name: editingProduct.name.trim(),
      slug: cleanSlug,
      images,
      image: images[0],
      imageAlt: editingProduct.imageAlt.trim() || editingProduct.name.trim(),
      price: editingProduct.variants?.length
        ? Number(editingProduct.variants[0].price || 0)
        : Number(editingProduct.price || 0),
      variants: editingProduct.variants?.map((v) => ({
        ...v,
        id:
          v.id.trim() ||
          v.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "") ||
          `var-${Date.now()}`,
        price: Number(v.price || 0),
      })),
    };

    if (isNew) {
      onChangeProducts([...products, normalized]);
    } else {
      onChangeProducts(
        products.map((p) => (p.id === normalized.id ? normalized : p))
      );
    }

    setEditingProduct(null);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteId) return;
    onChangeProducts(products.filter((p) => p.id !== confirmDeleteId));
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-medium text-brand-black">
            Product Catalogue Management
          </h2>
          <p className="mt-1 text-xs text-brand-charcoal/80">
            Add new products, upload multiple images, update prices or pack sizes, and set
            availability. Click Save Draft or Publish Live above when ready.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex h-10 shrink-0 items-center gap-2 bg-brand-black px-5 text-xs font-medium uppercase tracking-[0.14em] text-brand-white hover:bg-brand-charcoal"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center justify-between gap-4 border border-brand-lightgrey bg-brand-offwhite p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or category..."
          className="h-10 w-full max-w-md border border-brand-lightgrey bg-brand-white px-3 text-sm focus:border-brand-black focus:outline-none"
        />
        <span className="shrink-0 text-xs text-brand-charcoal">
          {filtered.length} products
        </span>
      </div>

      {/* Product List */}
      <div className="divide-y divide-brand-lightgrey border border-brand-lightgrey bg-brand-white">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 border border-brand-lightgrey bg-brand-offwhite p-1">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-lg font-medium text-brand-black">
                    {product.name}
                  </h3>
                  <span
                    className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      product.availability === "available"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-amber-300 bg-amber-50 text-amber-800"
                    }`}
                  >
                    {product.availability.replace(/_/g, " ")}
                  </span>
                  {product.featured && (
                    <span className="border border-brand-lightgrey bg-brand-offwhite px-2 py-0.5 text-[10px] uppercase tracking-wider text-brand-charcoal">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-brand-charcoal/80">
                  {product.category} · {product.images?.length || 1} image(s)
                </p>
                <p className="mt-1 text-xs font-semibold text-brand-black">
                  {product.variants?.length
                    ? product.variants
                        .map((v) => `${v.label}: ${formatINR(v.price)}`)
                        .join(" | ")
                    : formatINR(product.price)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditProduct(product)}
                className="inline-flex h-9 items-center gap-1.5 border border-brand-black px-3.5 text-xs font-medium uppercase tracking-wider text-brand-black hover:bg-brand-black hover:text-brand-white"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(product.id)}
                className="inline-flex h-9 items-center gap-1.5 border border-red-300 px-3 text-xs font-medium uppercase tracking-wider text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-brand-black bg-brand-white p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-brand-lightgrey pb-4">
              <h3 className="font-serif text-2xl font-medium text-brand-black">
                {isNew ? "Add New Product" : `Edit: ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close product editor"
                className="p-1 text-brand-charcoal hover:text-brand-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, slug: e.target.value })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Image Alt Text (SEO & Accessibility)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.imageAlt}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, imageAlt: e.target.value })
                    }
                    placeholder="Describe the product image"
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Category Label
                  </label>
                  <input
                    type="text"
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Availability Status
                  </label>
                  <select
                    value={editingProduct.availability}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        availability: e.target.value as ProductAvailability,
                      })
                    }
                    className="h-10 w-full border border-brand-lightgrey bg-brand-white px-3 text-sm focus:border-brand-black focus:outline-none"
                  >
                    <option value="available">Available</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="unavailable">Unavailable</option>
                    <option value="discontinued">Discontinued (Hidden)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editingProduct.featuredOrder}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        featuredOrder: Number(e.target.value) || 1,
                      })
                    }
                    className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="prod-featured"
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-black"
                  />
                  <label htmlFor="prod-featured" className="text-xs font-medium text-brand-black">
                    Show in Homepage Featured Products
                  </label>
                </div>
              </div>

              {/* Collections */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider">
                  Assign to Collections
                </p>
                <div className="flex flex-wrap gap-3">
                  {collections.map((col) => {
                    const checked = editingProduct.collections.includes(col.slug);
                    return (
                      <label
                        key={col.slug}
                        className={`inline-flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-xs ${
                          checked
                            ? "border-brand-black bg-brand-black text-brand-white"
                            : "border-brand-lightgrey bg-brand-offwhite text-brand-black"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCollection(col.slug)}
                          className="sr-only"
                        />
                        {col.name}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Descriptions */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortDescription: e.target.value,
                      })
                    }
                    className="w-full border border-brand-lightgrey p-3 text-sm focus:border-brand-black focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                      Pack Info
                    </label>
                    <input
                      type="text"
                      value={editingProduct.packInfo}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, packInfo: e.target.value })
                      }
                      className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                      Application Note
                    </label>
                    <input
                      type="text"
                      value={editingProduct.applicationNote}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          applicationNote: e.target.value,
                        })
                      }
                      className="h-10 w-full border border-brand-lightgrey px-3 text-sm focus:border-brand-black focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Variants */}
              <div className="border border-brand-lightgrey bg-brand-offwhite p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Pricing & Size Variants
                  </span>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.variants?.length)}
                      onChange={(e) => enableVariantsMode(e.target.checked)}
                      className="h-4 w-4 accent-brand-black"
                    />
                    Enable Multiple Size Variants
                  </label>
                </div>

                {editingProduct.variants?.length ? (
                  <div className="mt-4 space-y-3">
                    {editingProduct.variants.map((v, idx) => (
                      <div key={idx} className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={v.label}
                          onChange={(e) => updateVariant(idx, { label: e.target.value })}
                          placeholder="Size (e.g. 5 kg)"
                          className="h-9 w-28 border border-brand-lightgrey bg-brand-white px-2.5 text-xs"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={v.price}
                          onChange={(e) =>
                            updateVariant(idx, { price: Number(e.target.value) })
                          }
                          placeholder="Price (₹)"
                          className="h-9 w-32 border border-brand-lightgrey bg-brand-white px-2.5 text-xs"
                        />
                        {editingProduct.images.length > 0 && (
                          <select
                            value={v.image || ""}
                            onChange={(e) =>
                              updateVariant(idx, {
                                image: e.target.value || undefined,
                              })
                            }
                            className="h-9 max-w-[11rem] border border-brand-lightgrey bg-brand-white px-2 text-xs"
                          >
                            <option value="">Default Primary Image</option>
                            {editingProduct.images.map((img, i) => (
                              <option key={`${img}-${i}`} value={img}>
                                Image #{i + 1}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="h-9 border border-red-300 bg-brand-white px-2.5 text-xs text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addVariantRow}
                      className="border border-brand-black bg-brand-white px-3 py-1.5 text-xs font-medium uppercase tracking-wider"
                    >
                      + Add Size Variant
                    </button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label className="mb-1 block text-xs font-medium text-brand-charcoal">
                      Unit Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Number(e.target.value),
                        })
                      }
                      className="h-10 w-48 border border-brand-lightgrey bg-brand-white px-3 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Multiple Product Images */}
              <div className="border border-brand-lightgrey p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider">
                      Product Images ({editingProduct.images.length})
                    </p>
                    <p className="text-[11px] text-brand-charcoal/75">
                      Upload multiple images. The first image is used as the primary card photo.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 bg-brand-black px-4 py-2 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Images"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {editingProduct.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingProduct.images.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="border border-brand-lightgrey bg-brand-offwhite p-2"
                      >
                        <div className="aspect-square bg-brand-white p-1">
                          <img
                            src={imgUrl}
                            alt={`Product ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-1 text-[10px]">
                          {idx === 0 ? (
                            <span className="font-semibold text-emerald-700">Primary</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMakePrimaryImage(idx)}
                              className="underline hover:text-brand-black"
                            >
                              Make Primary
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="text-red-700 underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-brand-lightgrey pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="h-10 border border-brand-lightgrey px-5 text-xs font-medium uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 bg-brand-black px-6 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal"
                >
                  Apply to Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium text-brand-black">
              Confirm Permanent Product Deletion
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-brand-charcoal">
              Are you sure you want to remove this product from your catalogue? Existing customer
              orders containing this product will remain intact.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-9 bg-red-700 px-4 text-xs font-medium uppercase tracking-wider text-white hover:bg-red-800"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
