/**
 * Authoritative Product Catalogue, Collections & Curated Bundles
 * --------------------------------------------------------------
 * IMPORTANT: Exact product names, prices, and matched product images.
 * Edit prices or descriptions here; server-side APIs also import this
 * module so checkout totals are always verified against catalogue prices.
 */

export type CollectionSlug =
  | "protective-roof-coatings"
  | "decorative-wall-textures"
  | "interior-finishes"
  | "exterior-finishes";

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number; // Base / default price (used when no variants, or default variant price)
  image: string;
  imageAlt: string;
  category: "Protective Roof Coatings" | "Decorative Wall Textures";
  collections: CollectionSlug[];
  shortDescription: string;
  applicationNote: string;
  packInfo: string;
  variants?: ProductVariant[];
  featuredOrder: number;
}

export interface CollectionInfo {
  slug: CollectionSlug;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface BundleItemRef {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface ProductBundle {
  id: string;
  name: string;
  description: string;
  items: BundleItemRef[];
  /**
   * Set to null to calculate exact sum of included items automatically
   * without inventing discounted pricing. Provide a number only when
   * approved bundle pricing is established.
   */
  overridePrice: number | null;
}

export const PRODUCTS: Product[] = [
  {
    id: "luminx-cool-roof-coating",
    slug: "luminx-solar-reflective-cool-roof-coating",
    name: "LuminX Solar Reflective Cool Roof Coating",
    price: 1440.68,
    image: "/images/products/luminx-cool-roof-coating.webp",
    imageAlt: "LuminX Solar Reflective Cool Roof Coating protective white bucket with yellow high SRI value label",
    category: "Protective Roof Coatings",
    collections: ["protective-roof-coatings", "exterior-finishes"],
    shortDescription:
      "Solar reflective protective roof coating designed for exterior roof surfaces.",
    applicationNote: "Exterior roofs and terrace surfaces.",
    packInfo: "Available in 5 kg, 10 kg, and 20 kg containers.",
    variants: [
      {
        id: "5kg",
        label: "5 kg",
        price: 1440.68,
        image: "/images/products/luminx-cool-roof-coating.webp",
      },
      {
        id: "10kg",
        label: "10 kg",
        price: 2627.12,
        image: "/images/products/luminx-cool-roof-coating.webp",
      },
      {
        id: "20kg",
        label: "20 kg",
        price: 5084.75,
        image: "/images/products/luminx-cool-roof-coating.webp",
      },
    ],
    featuredOrder: 1,
  },
  {
    id: "truly-texture-arctic-granite",
    slug: "truly-texture-arctic-granite-10kg",
    name: "Truly Texture Arctic Granite-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-arctic-granite.jpg",
    imageAlt: "Truly Texture Arctic Granite-10kg bucket with cool grey and white speckled granite stone wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Granite-inspired speckled stone decorative wall texture in cool arctic grey tones.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 2,
  },
  {
    id: "truly-texture-amber-royale",
    slug: "truly-texture-amber-royale-10kg",
    name: "Truly Texture Amber Royale-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-amber-royale.jpg",
    imageAlt: "Truly Texture Amber Royale-10kg bucket with warm terracotta amber stone texture wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Warm amber and terracotta mineral stone texture for expressive feature walls.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 3,
  },
  {
    id: "truly-texture-emerald-quartz",
    slug: "truly-texture-emerald-quartz-10kg",
    name: "Truly Texture Emerald Quartz-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-emerald-quartz.jpg",
    imageAlt: "Truly Texture Emerald Quartz-10kg bucket with deep emerald green stone texture wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Rich emerald quartz stone-textured wall finish bringing depth to modern rooms.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 4,
  },
  {
    id: "truly-texture-glacier-blue",
    slug: "truly-texture-glacier-blue-10kg",
    name: "Truly Texture Glacier Blue-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-glacier-blue.jpg",
    imageAlt: "Truly Texture Glacier Blue-10kg bucket with blue and white speckled stone texture wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Crisp glacier blue and mineral white speckled wall stone texture finish.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 5,
  },
  {
    id: "truly-texture-rustic-gold",
    slug: "truly-texture-rustic-gold-10kg",
    name: "Truly Texture Rustic Gold-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-rustic-gold.jpg",
    imageAlt: "Truly Texture Rustic Gold-10kg bucket with warm golden ochre and dark speckled stone wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Earthy rustic gold and dark mineral fleck stone texture for warm architectural walls.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 6,
  },
  {
    id: "truly-texture-ivory",
    slug: "truly-texture-ivory-10kg",
    name: "Truly Texture Ivory-10kg",
    price: 1355.93,
    image: "/images/products/truly-texture-ivory.jpg",
    imageAlt: "Truly Texture Ivory-10kg bucket with soft ivory neutral stone texture wall finish",
    category: "Decorative Wall Textures",
    collections: ["decorative-wall-textures", "interior-finishes", "exterior-finishes"],
    shortDescription:
      "Subtle neutral ivory stone texture offering understated architectural warmth.",
    applicationNote: "Decorative interior accent walls and architectural wall surfaces.",
    packInfo: "10 kg bucket",
    featuredOrder: 7,
  },
];

export const COLLECTIONS: CollectionInfo[] = [
  {
    slug: "protective-roof-coatings",
    name: "Protective Roof Coatings",
    description:
      "Solar reflective roof coatings formulated to protect exposed terrace and roof slabs.",
    image: "/images/products/luminx-cool-roof-coating.webp",
    imageAlt: "LuminX Solar Reflective Cool Roof Coating bucket",
  },
  {
    slug: "decorative-wall-textures",
    name: "Decorative Wall Textures",
    description:
      "Natural stone-inspired textured finishes in curated mineral palettes for feature walls.",
    image: "/images/products/truly-texture-arctic-granite.jpg",
    imageAlt: "Truly Texture Arctic Granite decorative wall finish",
  },
  {
    slug: "interior-finishes",
    name: "Interior Finishes",
    description:
      "Refined stone textures showcased across serene living rooms and contemporary interiors.",
    image: "/images/products/truly-texture-ivory.jpg",
    imageAlt: "Truly Texture Ivory interior living room wall finish",
  },
  {
    slug: "exterior-finishes",
    name: "Exterior Finishes",
    description:
      "Protective roof coatings and stone wall textures suited for exterior architectural surfaces.",
    image: "/images/products/truly-texture-rustic-gold.jpg",
    imageAlt: "Truly Texture Rustic Gold architectural wall finish",
  },
];

export const BUNDLES: ProductBundle[] = [
  {
    id: "bundle-roof-and-living",
    name: "Roof Protection & Living Space Duo",
    description:
      "Pairs solar reflective roof coating with a signature cool granite interior stone texture.",
    items: [
      { productId: "luminx-cool-roof-coating", variantId: "10kg", quantity: 1 },
      { productId: "truly-texture-arctic-granite", quantity: 1 },
    ],
    overridePrice: null,
  },
  {
    id: "bundle-warm-stone-pairing",
    name: "Warm Architectural Accent Set",
    description:
      "Combines Amber Royale and Ivory stone textures for balanced, layered room elevations.",
    items: [
      { productId: "truly-texture-amber-royale", quantity: 1 },
      { productId: "truly-texture-ivory", quantity: 1 },
    ],
    overridePrice: null,
  },
  {
    id: "bundle-complete-surface-trio",
    name: "Complete Exterior & Feature Wall Kit",
    description:
      "5 kg LuminX roof coating alongside Emerald Quartz and Rustic Gold decorative finishes.",
    items: [
      { productId: "luminx-cool-roof-coating", variantId: "5kg", quantity: 1 },
      { productId: "truly-texture-emerald-quartz", quantity: 1 },
      { productId: "truly-texture-rustic-gold", quantity: 1 },
    ],
    overridePrice: null,
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getVariantPrice(product: Product, variantId?: string): number {
  if (product.variants && product.variants.length > 0) {
    const matched = variantId
      ? product.variants.find((v) => v.id === variantId)
      : product.variants[0];
    return matched ? matched.price : product.variants[0].price;
  }
  return product.price;
}

export function getBundleDetails(bundle: ProductBundle) {
  const resolvedItems = bundle.items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      const variant = item.variantId
        ? product.variants?.find((v) => v.id === item.variantId)
        : product.variants?.[0];
      const unitPrice = variant ? variant.price : product.price;
      return {
        product,
        variant,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Number((unitPrice * item.quantity).toFixed(2)),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const calculatedTotal = Number(
    resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0).toFixed(2)
  );

  return {
    ...bundle,
    resolvedItems,
    totalPrice: bundle.overridePrice !== null ? bundle.overridePrice : calculatedTotal,
  };
}
