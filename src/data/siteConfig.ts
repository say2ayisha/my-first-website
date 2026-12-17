/**
 * Centralized Editable Brand & Store Configuration
 * ------------------------------------------------
 * Update brand identity, contact placeholders, shipping rules,
 * and feature toggles from this single file.
 */

export const siteConfig = {
  // Temporary editable brand name placeholder
  brandName: "ATELIER SURFACE",
  brandTagline: "Architectural Paints, Protective Coatings & Decorative Finishes",
  brandShortMark: "AS",

  // Contact & Business Information (Editable Placeholders)
  contact: {
    email: "concierge@ateliersurface.example", // Editable placeholder
    phone: "+91 00000 00000", // Editable placeholder
    addressLine1: "[Editable Business Address Line 1]",
    addressLine2: "[City, State, PIN Code - India]",
    workingHours: "Monday – Saturday, 9:30 AM – 6:30 PM IST (Configurable)",
    socialLinks: [
      { label: "Instagram", href: "#instagram-placeholder", handle: "@ateliersurface.placeholder" },
      { label: "Pinterest", href: "#pinterest-placeholder", handle: "ateliersurface" },
      { label: "LinkedIn", href: "#linkedin-placeholder", handle: "Atelier Surface" },
    ],
  },

  // Configurable Shipping Rules (INR)
  shipping: {
    standardRate: 199, // ₹199 flat shipping below threshold (configurable)
    freeShippingThreshold: 3000, // Free shipping on orders ₹3,000+ (configurable)
    policyNote: "Configurable standard shipping rate. Free delivery threshold can be adjusted in siteConfig.ts.",
  },

  // Payment Configuration Status
  payments: {
    currency: "INR",
    currencySymbol: "₹",
    enableCOD: process.env.NEXT_PUBLIC_ENABLE_COD !== "false",
    razorpayConfigured: Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
  },
} as const;
