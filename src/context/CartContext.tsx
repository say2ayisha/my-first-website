"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CmsBundle, CmsProduct } from "@/lib/cmsTypes";
import { useStorefront } from "@/context/StorefrontContext";
import { calculateShipping, makeCartItemKey } from "@/lib/format";

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  variantId?: string;
  variantLabel?: string;
  unitPrice: number;
  image: string;
  imageAlt: string;
  quantity: number;
  availability?: CmsProduct["availability"];
}

interface ToastMessage {
  id: number;
  title: string;
  subtitle?: string;
}

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalCount: number;
  subtotal: number;
  shippingCharges: number;
  totalAmount: number;
  toast: ToastMessage | null;
  dismissToast: () => void;
  addItem: (product: CmsProduct, variantId?: string, quantity?: number) => void;
  addBundle: (bundle: CmsBundle) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "atelier_surface_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

function getLiveVariantPrice(product: CmsProduct, variantId?: string): number {
  if (product.variants && product.variants.length > 0) {
    const matched = variantId
      ? product.variants.find((v) => v.id === variantId)
      : product.variants[0];
    return matched ? matched.price : product.variants[0].price;
  }
  return product.price;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: cmsData } = useStorefront();
  const [rawItems, setRawItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRawItems(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rawItems));
    } catch {
      // Ignore quota errors
    }
  }, [rawItems, isHydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Always reconcile cart prices, names, images, and availability against live CMS products
  const items = useMemo(() => {
    return rawItems.map((item) => {
      const liveProduct = cmsData.products.find((p) => p.id === item.productId);
      if (!liveProduct) {
        return { ...item, availability: "discontinued" as const };
      }
      const matchedVariant =
        liveProduct.variants && liveProduct.variants.length > 0
          ? liveProduct.variants.find((v) => v.id === item.variantId) || liveProduct.variants[0]
          : undefined;
      const livePrice = getLiveVariantPrice(liveProduct, matchedVariant?.id);
      return {
        ...item,
        name: liveProduct.name,
        variantId: matchedVariant?.id ?? item.variantId,
        variantLabel: matchedVariant?.label ?? item.variantLabel,
        unitPrice: livePrice,
        image: matchedVariant?.image || liveProduct.image,
        imageAlt: liveProduct.imageAlt,
        availability: liveProduct.availability,
      };
    });
  }, [rawItems, cmsData.products]);

  const showToast = useCallback((title: string, subtitle?: string) => {
    setToast({ id: Date.now(), title, subtitle });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const addItem = useCallback(
    (product: CmsProduct, variantId?: string, quantity = 1) => {
      if (product.availability !== "available") {
        showToast(
          "Product currently unavailable",
          `${product.name} is marked ${product.availability.replace(/_/g, " ")}.`
        );
        return;
      }

      const qty = Math.max(1, Math.floor(quantity));
      const matchedVariant =
        product.variants && product.variants.length > 0
          ? product.variants.find((v) => v.id === variantId) || product.variants[0]
          : undefined;
      const resolvedVariantId = matchedVariant?.id;
      const resolvedVariantLabel = matchedVariant?.label;
      const unitPrice = getLiveVariantPrice(product, resolvedVariantId);
      const key = makeCartItemKey(product.id, resolvedVariantId);

      setRawItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            variantId: resolvedVariantId,
            variantLabel: resolvedVariantLabel,
            unitPrice,
            image: matchedVariant?.image || product.image,
            imageAlt: product.imageAlt,
            quantity: qty,
          },
        ];
      });

      const variantSuffix = resolvedVariantLabel ? ` (${resolvedVariantLabel})` : "";
      showToast("Added to cart", `${qty} × ${product.name}${variantSuffix}`);
    },
    [showToast]
  );

  const addBundle = useCallback(
    (bundle: CmsBundle) => {
      const resolvedEntries = bundle.items
        .map((ref) => {
          const product = cmsData.products.find((p) => p.id === ref.productId);
          if (!product || product.availability !== "available") return null;
          const variant = ref.variantId
            ? product.variants?.find((v) => v.id === ref.variantId)
            : product.variants?.[0];
          const unitPrice = variant ? variant.price : product.price;
          return {
            product,
            variant,
            quantity: ref.quantity,
            unitPrice,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (resolvedEntries.length === 0) {
        showToast("Bundle unavailable", "Included products are currently unavailable.");
        return;
      }

      setRawItems((prev) => {
        const updated = [...prev];
        for (const entry of resolvedEntries) {
          const variantId = entry.variant?.id;
          const key = makeCartItemKey(entry.product.id, variantId);
          const idx = updated.findIndex((item) => item.key === key);
          if (idx >= 0) {
            updated[idx] = {
              ...updated[idx],
              quantity: updated[idx].quantity + entry.quantity,
            };
          } else {
            updated.push({
              key,
              productId: entry.product.id,
              name: entry.product.name,
              variantId,
              variantLabel: entry.variant?.label,
              unitPrice: entry.unitPrice,
              image: entry.variant?.image || entry.product.image,
              imageAlt: entry.product.imageAlt,
              quantity: entry.quantity,
            });
          }
        }
        return updated;
      });

      showToast(
        "Bundle added to cart",
        `${bundle.name} (${resolvedEntries.length} products)`
      );
    },
    [cmsData.products, showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const qty = Math.floor(quantity);
    setRawItems((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      return prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item));
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setRawItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setRawItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Number(
        items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
      ),
    [items]
  );

  const shippingCharges = useMemo(
    () =>
      calculateShipping(
        subtotal,
        cmsData.settings.standardShippingRate,
        cmsData.settings.freeShippingThreshold
      ),
    [subtotal, cmsData.settings.standardShippingRate, cmsData.settings.freeShippingThreshold]
  );

  const totalAmount = useMemo(
    () => Number((subtotal + shippingCharges).toFixed(2)),
    [subtotal, shippingCharges]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      totalCount,
      subtotal,
      shippingCharges,
      totalAmount,
      toast,
      dismissToast,
      addItem,
      addBundle,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isHydrated,
      totalCount,
      subtotal,
      shippingCharges,
      totalAmount,
      toast,
      dismissToast,
      addItem,
      addBundle,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
