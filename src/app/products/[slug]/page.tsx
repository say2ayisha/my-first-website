import React from "react";
import type { Metadata } from "next";
import { getPublishedSiteData } from "@/lib/cmsStore";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getPublishedSiteData();
    const product = data.products.find((p) => p.slug === slug || p.id === slug);
    if (product) {
      return {
        title: product.name,
        description: product.shortDescription,
      };
    }
  } catch {
    // Fallback metadata
  }
  return {
    title: "Product Details",
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
