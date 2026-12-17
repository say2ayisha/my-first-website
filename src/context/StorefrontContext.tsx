"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { SiteCmsData } from "@/lib/cmsTypes";

interface StorefrontContextValue {
  data: SiteCmsData;
  previewMode: boolean;
  refreshStorefront: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue | undefined>(undefined);

export function StorefrontProvider({
  initialData,
  initialPreviewMode,
  children,
}: {
  initialData: SiteCmsData;
  initialPreviewMode: boolean;
  children: React.ReactNode;
}) {
  const [data, setData] = useState<SiteCmsData>(initialData);
  const [previewMode, setPreviewMode] = useState<boolean>(initialPreviewMode);

  useEffect(() => {
    setData(initialData);
    setPreviewMode(initialPreviewMode);
  }, [initialData, initialPreviewMode]);

  const refreshStorefront = async () => {
    try {
      const res = await fetch("/api/storefront", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setData(json.data);
          setPreviewMode(Boolean(json.previewMode));
        }
      }
    } catch {
      // Ignore refresh failure
    }
  };

  return (
    <StorefrontContext.Provider value={{ data, previewMode, refreshStorefront }}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used within StorefrontProvider");
  }
  return ctx;
}
