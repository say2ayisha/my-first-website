/**
 * Editorial Content, FAQs, and Clearly Labelled Sample Reviews
 */

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  icon: "layers" | "sparkles" | "grid" | "headphones";
}

export interface SampleReview {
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

export const WHY_CHOOSE_ITEMS: WhyChooseItem[] = [
  {
    id: "quality-selection",
    title: "Quality Product Selection",
    description:
      "Curated paints, protective roof coatings, and stone-textured finishes chosen for consistency and visual appeal.",
    icon: "layers",
  },
  {
    id: "premium-finishes",
    title: "Premium Finishes",
    description:
      "Tactile decorative stone wall textures and reflective coatings tailored for refined architectural spaces.",
    icon: "sparkles",
  },
  {
    id: "wide-range",
    title: "Wide Product Range",
    description:
      "Options spanning protective solar reflective roof coatings and six distinct decorative stone texture tones.",
    icon: "grid",
  },
  {
    id: "customer-support",
    title: "Customer Support",
    description:
      "Responsive guidance for homeowners, interior designers, architects, contractors, and professional painters.",
    icon: "headphones",
  },
];

export const SAMPLE_REVIEWS: SampleReview[] = [
  {
    id: "sample-1",
    author: "Aarav Mehta (Sample)",
    role: "Homeowner — Sample Placeholder",
    rating: 5,
    text: "Sample review placeholder: Loved how the Arctic Granite stone texture elevated our living room accent wall. Ordering online was straightforward.",
    productName: "Truly Texture Arctic Granite-10kg",
  },
  {
    id: "sample-2",
    author: "Neha Kulkarni (Sample)",
    role: "Interior Designer — Sample Placeholder",
    rating: 5,
    text: "Sample review placeholder: Clean ordering flow and helpful 5 kg, 10 kg, and 20 kg pack options on LuminX Cool Roof Coating for residential projects.",
    productName: "LuminX Solar Reflective Cool Roof Coating",
  },
  {
    id: "sample-3",
    author: "Rohan Verma (Sample)",
    role: "Architectural Contractor — Sample Placeholder",
    rating: 5,
    text: "Sample review placeholder: Truly Texture Ivory and Amber Royale gave our renovation clients calm, architectural wall surfaces.",
    productName: "Truly Texture Ivory-10kg",
  },
  {
    id: "sample-4",
    author: "Priya Nair (Sample)",
    role: "Home Renovation Customer — Sample Placeholder",
    rating: 5,
    text: "Sample review placeholder: Subtle mineral depth on Emerald Quartz and Rustic Gold. Looking forward to using more finishes on upcoming rooms.",
    productName: "Truly Texture Emerald Quartz-10kg",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What types of paints and coatings do you offer?",
    answer:
      "We currently offer solar reflective protective roof coatings (LuminX Solar Reflective Cool Roof Coating in 5 kg, 10 kg, and 20 kg sizes) and decorative stone wall textures across six curated Truly Texture finishes (Arctic Granite, Amber Royale, Emerald Quartz, Glacier Blue, Rustic Gold, and Ivory).",
  },
  {
    id: "faq-2",
    question: "What are decorative wall finishes?",
    answer:
      "Decorative wall finishes are textured surface coatings—such as stone-inspired mineral textures—designed to add tactile depth, colour variation, and architectural character to feature walls beyond flat standard paint.",
  },
  {
    id: "faq-3",
    question: "How do I choose the right product?",
    answer:
      "Select LuminX Solar Reflective Cool Roof Coating when your project involves exposed roof or terrace protection (choose 5 kg, 10 kg, or 20 kg based on project area). Choose Truly Texture 10 kg stone finishes for decorative interior accent walls or textured architectural walls. Contact our team for project-specific guidance.",
  },
  {
    id: "faq-4",
    question: "Are your products suitable for interior and exterior applications?",
    answer:
      "LuminX Solar Reflective Cool Roof Coating is specifically intended for exterior roof applications. Truly Texture decorative stone finishes are showcased across interior living spaces and can be explored under both our Interior Finishes and Decorative Wall Textures collections. Please verify substrate preparation details with your applicator prior to exterior exposure.",
  },
  {
    id: "faq-5",
    question: "How can I place an order?",
    answer:
      "Browse Shop All or our Collections, select your desired package size (for LuminX) and quantity, click Add to Cart, and proceed to Checkout from your Shopping Cart to enter delivery details and confirm your order.",
  },
  {
    id: "faq-6",
    question: "What payment methods are available?",
    answer:
      "Our checkout is architected for Razorpay (supporting UPI, Credit Cards, Debit Cards, Net Banking, and supported Digital Wallets) as well as Cash on Delivery where enabled. Note: Live online payments activate once Razorpay merchant credentials are configured by the store administrator.",
    isConfigurablePlaceholder: true,
  },
  {
    id: "faq-7",
    question: "How long does delivery take?",
    answer:
      "[Configurable Policy Placeholder] Standard dispatch and transit timelines across India depend on your PIN code and order volume. Update this section with your confirmed logistics partner SLA (for example, 3–7 business days) before launch.",
    isConfigurablePlaceholder: true,
  },
  {
    id: "faq-8",
    question: "Can I return or exchange a product?",
    answer:
      "[Configurable Policy Placeholder] Unopened, undamaged containers may be eligible for return or exchange within the store's specified return window. Please configure your exact return window, eligibility criteria, and inspection process here.",
    isConfigurablePlaceholder: true,
  },
  {
    id: "faq-9",
    question: "How can I contact customer support?",
    answer:
      "You can reach us through the Contact Us page form, or via the editable business email, phone number, and working hours listed in our Contact section.",
    isConfigurablePlaceholder: true,
  },
];
