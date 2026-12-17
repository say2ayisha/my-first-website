/**
 * Shared Types for Persistent Storefront CMS, Products, Company Info, and Content
 */

export type ProductAvailability =
  | "available"
  | "unavailable"
  | "out_of_stock"
  | "discontinued";

export type CollectionSlug = string;

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  image?: string;
}

export interface CmsProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string; // Primary image (kept in sync with images[0])
  images: string[]; // Multiple product images supported
  imageAlt: string;
  category: string;
  collections: CollectionSlug[];
  shortDescription: string;
  applicationNote: string;
  packInfo: string;
  availability: ProductAvailability;
  featured: boolean;
  featuredOrder: number;
  variants?: ProductVariant[];
}

export interface CmsCollection {
  slug: string;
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

export interface CmsBundle {
  id: string;
  name: string;
  description: string;
  items: BundleItemRef[];
  overridePrice: number | null;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  handle: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  enabled: boolean;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  icon: "layers" | "sparkles" | "grid" | "headphones";
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  text: string;
  productName: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isConfigurablePlaceholder?: boolean;
}

export interface CompanyInfo {
  brandName: string;
  brandTagline: string;
  brandShortMark: string;
  logoImage: string;
  companyDescription: string;
  email: string;
  supportEmail: string;
  phone: string;
  whatsappNumber: string;
  addressLine1: string;
  addressLine2: string;
  workingHours: string;
  copyrightText: string;
  footerTagline: string;
  socialLinks: SocialLink[];
}

export interface StoreSettings {
  standardShippingRate: number;
  freeShippingThreshold: number;
  shippingPolicyNote: string;
  enableCOD: boolean;
  currencySymbol: string;
}

export interface AnnouncementBanner {
  enabled: boolean;
  text: string;
  promoCodeText: string;
  linkLabel: string;
  linkHref: string;
}

export interface HomePageContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheading: string;
  heroImage: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  featuredHeading: string;
  featuredSubheading: string;
  collectionsEyebrow: string;
  collectionsHeading: string;
  bundlesEyebrow: string;
  bundlesHeading: string;
  bundlesSubheading: string;
  whyChooseEyebrow: string;
  whyChooseHeading: string;
  reviewsEyebrow: string;
  reviewsHeading: string;
  reviewsNote: string;
  newsletterEyebrow: string;
  newsletterHeading: string;
  newsletterSubheading: string;
}

export interface AboutPageContent {
  eyebrow: string;
  heading: string;
  intro: string;
  image: string;
  pillar1Title: string;
  pillar1Body: string;
  pillar2Title: string;
  pillar2Body: string;
  pillar3Title: string;
  pillar3Body: string;
  storyEyebrow: string;
  storyHeading: string;
  storyBody: string;
}

export interface ContactPageContent {
  eyebrow: string;
  heading: string;
  subheading: string;
  studioHeading: string;
  formHeading: string;
  formSubheading: string;
}

export interface PoliciesContent {
  shippingPolicyTitle: string;
  shippingPolicyBody: string;
  returnPolicyTitle: string;
  returnPolicyBody: string;
  privacyNote: string;
}

export interface SiteCmsData {
  company: CompanyInfo;
  settings: StoreSettings;
  announcement: AnnouncementBanner;
  navigation: NavLinkItem[];
  homepage: HomePageContent;
  about: AboutPageContent;
  contactPage: ContactPageContent;
  policies: PoliciesContent;
  whyChooseItems: WhyChooseItem[];
  reviews: ReviewItem[];
  faqs: FaqItem[];
  products: CmsProduct[];
  collections: CmsCollection[];
  bundles: CmsBundle[];
}

export interface CmsDatabaseFile {
  published: SiteCmsData;
  draft: SiteCmsData;
  publishedAt: string;
  draftUpdatedAt: string;
  hasUnpublishedChanges: boolean;
}
