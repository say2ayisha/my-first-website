import fs from "fs";
import path from "path";
import { cache } from "react";
import { BUNDLES, COLLECTIONS, PRODUCTS } from "@/data/products";
import { FAQ_ITEMS, SAMPLE_REVIEWS, WHY_CHOOSE_ITEMS } from "@/data/content";
import { siteConfig } from "@/data/siteConfig";
import { CmsDatabaseFile, CmsProduct, SiteCmsData } from "@/lib/cmsTypes";
import { getDataDir } from "@/lib/dataDir";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";

const DATA_DIR = getDataDir();
const CMS_FILE = path.join(DATA_DIR, "cms.json");
const BACKUPS_DIR = path.join(DATA_DIR, "backups");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const CMS_ROW_ID = "main";

export function ensureCmsDirs() {
  for (const dir of [DATA_DIR, BACKUPS_DIR, UPLOADS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

export function getUploadsDir(): string {
  ensureCmsDirs();
  return UPLOADS_DIR;
}

export function getBackupsDir(): string {
  ensureCmsDirs();
  return BACKUPS_DIR;
}

export function buildDefaultSiteCmsData(): SiteCmsData {
  return {
    company: {
      brandName: siteConfig.brandName,
      brandTagline: siteConfig.brandTagline,
      brandShortMark: siteConfig.brandShortMark,
      logoImage: "",
      companyDescription:
        "Curated paints, solar reflective roof coatings, and stone-inspired decorative wall finishes for homeowners, interior designers, architects, and contractors across India.",
      email: siteConfig.contact.email,
      supportEmail: siteConfig.contact.email,
      phone: siteConfig.contact.phone,
      whatsappNumber: "+91 00000 00000",
      addressLine1: siteConfig.contact.addressLine1,
      addressLine2: siteConfig.contact.addressLine2,
      workingHours: siteConfig.contact.workingHours,
      copyrightText: `Prices displayed in INR (₹).`,
      footerTagline:
        "Curated paints, solar reflective roof coatings, and stone-inspired decorative wall finishes.",
      socialLinks: siteConfig.contact.socialLinks.map((s, idx) => ({
        id: `social-${idx + 1}`,
        label: s.label,
        href: s.href,
        handle: s.handle,
      })),
    },
    settings: {
      standardShippingRate: siteConfig.shipping.standardRate,
      freeShippingThreshold: siteConfig.shipping.freeShippingThreshold,
      shippingPolicyNote: siteConfig.shipping.policyNote,
      enableCOD: siteConfig.payments.enableCOD,
      currencySymbol: "₹",
    },
    announcement: {
      enabled: false,
      text: "Free standard delivery on orders above ₹3,000 across India.",
      promoCodeText: "",
      linkLabel: "Shop Now",
      linkHref: "/shop",
    },
    navigation: [
      { id: "nav-home", label: "Home", href: "/", enabled: true },
      { id: "nav-shop", label: "Shop All", href: "/shop", enabled: true },
      { id: "nav-collections", label: "Collections", href: "/collections", enabled: true },
      { id: "nav-about", label: "About", href: "/about", enabled: true },
      { id: "nav-faq", label: "FAQ", href: "/faq", enabled: true },
      { id: "nav-contact", label: "Contact", href: "/contact", enabled: true },
    ],
    homepage: {
      heroEyebrow: "Architectural Coatings & Surface Finishes",
      heroHeadline: "Transform Your Walls. Elevate Your Space.",
      heroSubheading:
        "Discover premium paints, protective coatings and decorative wall finishes designed to bring your vision to life.",
      heroImage: "/images/hero-interior.jpg",
      heroPrimaryCtaLabel: "Shop Now",
      heroPrimaryCtaHref: "/shop",
      heroSecondaryCtaLabel: "Explore Collections",
      heroSecondaryCtaHref: "/collections",
      featuredHeading: "Explore Our Products",
      featuredSubheading:
        "Discover quality finishes and coatings designed to transform and protect your spaces.",
      collectionsEyebrow: "By Surface & Application",
      collectionsHeading: "Browse Collections",
      bundlesEyebrow: "Curated Project Combinations",
      bundlesHeading: "Complete Your Project",
      bundlesSubheading:
        "Combine complementary roof protection and decorative wall stone textures in a single click. Prices reflect the exact combined catalogue total (bundle pricing configurable in catalog settings).",
      whyChooseEyebrow: "Our Approach",
      whyChooseHeading: "Thoughtful Finishes, Dependable Service",
      reviewsEyebrow: "Sample Customer Feedback Layout",
      reviewsHeading: "What Our Customers Say",
      reviewsNote:
        "Note: Sample placeholder reviews shown below until verified customer testimonials are supplied.",
      newsletterEyebrow: "Newsletter",
      newsletterHeading: "Get Inspired. Stay Updated.",
      newsletterSubheading:
        "Subscribe to receive product updates, inspiration and exclusive offers.",
    },
    about: {
      eyebrow: `About ${siteConfig.brandName}`,
      heading: "Bringing Spaces to Life Through Better Finishes.",
      intro: `${siteConfig.brandName} is dedicated to offering thoughtfully curated paints, protective coatings, and decorative wall finishes for residential and architectural projects.`,
      image: "/images/hero-interior.jpg",
      pillar1Title: "Paints & Protective Coatings",
      pillar1Body:
        "From solar reflective cool roof coatings designed for exposed roof surfaces to stone-inspired decorative wall finishes, every product in our catalogue is presented with transparent pricing and straightforward pack-size options.",
      pillar2Title: "Decorative Wall Finishes",
      pillar2Body:
        "Our Truly Texture stone finishes span six distinct mineral palettes—Arctic Granite, Amber Royale, Emerald Quartz, Glacier Blue, Rustic Gold, and Ivory—allowing homeowners, interior designers, and architects to create tactile accent walls.",
      pillar3Title: "Product Selection & Customer Satisfaction",
      pillar3Body:
        "We serve homeowners, renovation customers, interior designers, architects, contractors, and professional painters with clear online ordering and responsive pre- and post-order support.",
      storyEyebrow: "Editable Company Profile Section",
      storyHeading: "Our Story & Showroom Details",
      storyBody:
        "[Editable Placeholder] Add your founding year, team background, regional service areas, and showroom details here once finalized. No unverified awards, certifications, or technical performance claims are displayed until supplied.",
    },
    contactPage: {
      eyebrow: "Get in Touch",
      heading: "Contact Us",
      subheading:
        "Have a question about LuminX Cool Roof Coating or Truly Texture stone finishes? Send us a message and our team will respond promptly.",
      studioHeading: "Studio & Support Desk",
      formHeading: "Send an Inquiry",
      formSubheading: "All fields marked with * are required.",
    },
    policies: {
      shippingPolicyTitle: "Shipping & Delivery Policy",
      shippingPolicyBody:
        "[Configurable Policy Placeholder] Standard dispatch and transit timelines across India depend on your PIN code and order volume.",
      returnPolicyTitle: "Returns & Exchange Policy",
      returnPolicyBody:
        "[Configurable Policy Placeholder] Unopened, undamaged containers may be eligible for return or exchange within the store's specified return window.",
      privacyNote:
        "Customer contact and delivery details are used strictly for order fulfillment and enquiry support.",
    },
    whyChooseItems: WHY_CHOOSE_ITEMS.map((item) => ({ ...item })),
    reviews: SAMPLE_REVIEWS.map((r) => ({ ...r })),
    faqs: FAQ_ITEMS.map((f) => ({ ...f })),
    products: PRODUCTS.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: p.image,
      images: [p.image],
      imageAlt: p.imageAlt,
      category: p.category,
      collections: [...p.collections],
      shortDescription: p.shortDescription,
      applicationNote: p.applicationNote,
      packInfo: p.packInfo,
      availability: "available",
      featured: true,
      featuredOrder: p.featuredOrder,
      variants: p.variants ? p.variants.map((v) => ({ ...v })) : undefined,
    })),
    collections: COLLECTIONS.map((c) => ({ ...c })),
    bundles: BUNDLES.map((b) => ({
      ...b,
      items: b.items.map((item) => ({ ...item })),
    })),
  };
}

function atomicWriteJson(filePath: string, data: unknown) {
  ensureCmsDirs();
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

async function syncPublishedProductsToSupabase(products: CmsProduct[]): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = getSupabaseAdmin();
    const now = new Date().toISOString();

    if (products.length > 0) {
      const rows = products.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        category: p.category,
        availability: p.availability,
        featured: p.featured,
        featured_order: p.featuredOrder,
        image: p.image,
        images: p.images,
        variants: p.variants ?? null,
        collections: p.collections,
        short_description: p.shortDescription,
        updated_at: now,
      }));
      await supabase.from("products").upsert(rows, { onConflict: "id" });
    }

    const { data: existingRows } = await supabase.from("products").select("id");
    if (existingRows) {
      const activeIds = new Set(products.map((p) => p.id));
      const staleIds = existingRows
        .map((r: { id: string }) => r.id)
        .filter((id) => !activeIds.has(id));
      if (staleIds.length > 0) {
        await supabase.from("products").delete().in("id", staleIds);
      }
    }
  } catch (err) {
    console.warn("[cmsStore] Products mirror sync skipped:", err);
  }
}

export function mergeSiteDataWithDefaults(raw: Partial<SiteCmsData> | null | undefined): SiteCmsData {
  const defaults = buildDefaultSiteCmsData();
  if (!raw || typeof raw !== "object") return defaults;

  return {
    company: {
      ...defaults.company,
      ...(raw.company || {}),
      socialLinks: Array.isArray(raw.company?.socialLinks)
        ? raw.company.socialLinks
        : defaults.company.socialLinks,
    },
    settings: { ...defaults.settings, ...(raw.settings || {}) },
    announcement: { ...defaults.announcement, ...(raw.announcement || {}) },
    navigation: Array.isArray(raw.navigation) ? raw.navigation : defaults.navigation,
    homepage: { ...defaults.homepage, ...(raw.homepage || {}) },
    about: { ...defaults.about, ...(raw.about || {}) },
    contactPage: { ...defaults.contactPage, ...(raw.contactPage || {}) },
    policies: { ...defaults.policies, ...(raw.policies || {}) },
    whyChooseItems: Array.isArray(raw.whyChooseItems)
      ? raw.whyChooseItems
      : defaults.whyChooseItems,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : defaults.reviews,
    faqs: Array.isArray(raw.faqs) ? raw.faqs : defaults.faqs,
    products: Array.isArray(raw.products) ? raw.products : defaults.products,
    collections: Array.isArray(raw.collections) ? raw.collections : defaults.collections,
    bundles: Array.isArray(raw.bundles) ? raw.bundles : defaults.bundles,
  };
}

export async function readCmsDatabase(): Promise<CmsDatabaseFile> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("site_cms")
        .select("published, draft, published_at, draft_updated_at, has_unpublished_changes")
        .eq("id", CMS_ROW_ID)
        .maybeSingle();

      if (error) {
        throw new Error(`Supabase site_cms read error: ${error.message}`);
      }

      if (!data) {
        const initial = buildDefaultSiteCmsData();
        const now = new Date().toISOString();
        const db: CmsDatabaseFile = {
          published: initial,
          draft: JSON.parse(JSON.stringify(initial)),
          publishedAt: now,
          draftUpdatedAt: now,
          hasUnpublishedChanges: false,
        };
        await writeCmsDatabase(db);
        return db;
      }

      return {
        published: mergeSiteDataWithDefaults(data.published as Partial<SiteCmsData>),
        draft: mergeSiteDataWithDefaults(data.draft as Partial<SiteCmsData>),
        publishedAt: data.published_at,
        draftUpdatedAt: data.draft_updated_at,
        hasUnpublishedChanges: Boolean(data.has_unpublished_changes),
      };
    } catch (err) {
      console.error("[cmsStore] Falling back to local/default CMS data:", err);
    }
  }

  try {
    ensureCmsDirs();
    if (!fs.existsSync(CMS_FILE)) {
      const initial = buildDefaultSiteCmsData();
      const db: CmsDatabaseFile = {
        published: initial,
        draft: JSON.parse(JSON.stringify(initial)),
        publishedAt: new Date().toISOString(),
        draftUpdatedAt: new Date().toISOString(),
        hasUnpublishedChanges: false,
      };
      atomicWriteJson(CMS_FILE, db);
      return db;
    }

    const raw = fs.readFileSync(CMS_FILE, "utf8");
    const parsed = JSON.parse(raw) as CmsDatabaseFile;
    if (!parsed.published || !parsed.draft) {
      throw new Error("Malformed CMS database");
    }
    return {
      ...parsed,
      published: mergeSiteDataWithDefaults(parsed.published),
      draft: mergeSiteDataWithDefaults(parsed.draft),
    };
  } catch {
    const initial = buildDefaultSiteCmsData();
    return {
      published: initial,
      draft: JSON.parse(JSON.stringify(initial)),
      publishedAt: new Date().toISOString(),
      draftUpdatedAt: new Date().toISOString(),
      hasUnpublishedChanges: false,
    };
  }
}

const readCmsDatabaseCached = cache(readCmsDatabase);

export async function writeCmsDatabase(db: CmsDatabaseFile): Promise<void> {
  assertPersistentStorageReady();

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("site_cms").upsert(
      {
        id: CMS_ROW_ID,
        published: db.published,
        draft: db.draft,
        published_at: db.publishedAt,
        draft_updated_at: db.draftUpdatedAt,
        has_unpublished_changes: db.hasUnpublishedChanges,
      },
      { onConflict: "id" }
    );
    if (error) {
      throw new Error(`Supabase site_cms write error: ${error.message}`);
    }
    await syncPublishedProductsToSupabase(db.published.products);
    return;
  }

  atomicWriteJson(CMS_FILE, db);
}

export async function getPublishedSiteData(): Promise<SiteCmsData> {
  const db = await readCmsDatabaseCached();
  return db.published;
}

export async function getDraftSiteData(): Promise<SiteCmsData> {
  const db = await readCmsDatabaseCached();
  return db.draft;
}

export async function saveDraftSiteData(nextDraft: SiteCmsData): Promise<CmsDatabaseFile> {
  const db = await readCmsDatabase();
  db.draft = normalizeSiteData(nextDraft);
  db.draftUpdatedAt = new Date().toISOString();
  db.hasUnpublishedChanges =
    JSON.stringify(db.draft) !== JSON.stringify(db.published);
  await writeCmsDatabase(db);
  return db;
}

export async function publishDraftSiteData(
  overrideDraft?: SiteCmsData
): Promise<CmsDatabaseFile> {
  const db = await readCmsDatabase();
  if (overrideDraft) {
    db.draft = normalizeSiteData(overrideDraft);
    db.draftUpdatedAt = new Date().toISOString();
  }
  db.published = JSON.parse(JSON.stringify(db.draft));
  db.publishedAt = new Date().toISOString();
  db.hasUnpublishedChanges = false;
  await writeCmsDatabase(db);
  return db;
}

export async function discardDraftChanges(): Promise<CmsDatabaseFile> {
  const db = await readCmsDatabase();
  db.draft = JSON.parse(JSON.stringify(db.published));
  db.draftUpdatedAt = new Date().toISOString();
  db.hasUnpublishedChanges = false;
  await writeCmsDatabase(db);
  return db;
}

function normalizeSiteData(data: SiteCmsData): SiteCmsData {
  const normalizedProducts: CmsProduct[] = (data.products || []).map((p, idx) => {
    const cleanImages = (p.images && p.images.length > 0 ? p.images : [p.image]).filter(
      (img) => typeof img === "string" && img.trim().length > 0
    );
    const primaryImage = cleanImages[0] || "/images/products/luminx-cool-roof-coating.webp";
    const variants =
      p.variants && p.variants.length > 0
        ? p.variants.map((v) => ({
            ...v,
            price: Number(Number(v.price || 0).toFixed(2)),
          }))
        : undefined;
    const basePrice = variants ? variants[0].price : Number(Number(p.price || 0).toFixed(2));

    return {
      ...p,
      price: basePrice,
      image: primaryImage,
      images: cleanImages.length > 0 ? cleanImages : [primaryImage],
      featuredOrder: Number.isFinite(p.featuredOrder) ? p.featuredOrder : idx + 1,
      variants,
    };
  });

  return {
    ...data,
    products: normalizedProducts,
  };
}

export function getCmsProductById(data: SiteCmsData, productId: string): CmsProduct | undefined {
  return data.products.find((p) => p.id === productId);
}

export function getCmsVariantPrice(product: CmsProduct, variantId?: string): number {
  if (product.variants && product.variants.length > 0) {
    const matched = variantId
      ? product.variants.find((v) => v.id === variantId)
      : product.variants[0];
    return matched ? matched.price : product.variants[0].price;
  }
  return product.price;
}

export function getCmsBundleDetails(data: SiteCmsData, bundleId: string) {
  const bundle = data.bundles.find((b) => b.id === bundleId);
  if (!bundle) return null;
  const resolvedItems = bundle.items
    .map((item) => {
      const product = getCmsProductById(data, item.productId);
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
