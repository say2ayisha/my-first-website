import type { Metadata } from "next";
import "./globals.css";
import { StorefrontProvider } from "@/context/StorefrontContext";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartToast } from "@/components/CartToast";
import { DraftPreviewBanner } from "@/components/DraftPreviewBanner";
import { LiveChatWidget } from "@/components/LiveChatWidget";
import {
  buildDefaultSiteCmsData,
  getDraftSiteData,
  getPublishedSiteData,
} from "@/lib/cmsStore";
import { isDraftPreviewActive } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let data;
  try {
    data = await getPublishedSiteData();
  } catch (err) {
    console.error("[RootLayout] Metadata fallback:", err);
    data = buildDefaultSiteCmsData();
  }
  return {
    title: {
      default: `${data.company.brandName} | Paints, Protective Coatings & Decorative Wall Finishes`,
      template: `%s | ${data.company.brandName}`,
    },
    description: data.company.companyDescription,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let previewMode = false;
  let siteData;
  try {
    previewMode = await isDraftPreviewActive();
    siteData = previewMode ? await getDraftSiteData() : await getPublishedSiteData();
  } catch (err) {
    console.error("[RootLayout] Storefront data fallback:", err);
    previewMode = false;
    siteData = buildDefaultSiteCmsData();
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-brand-white font-sans text-brand-black antialiased">
        <StorefrontProvider initialData={siteData} initialPreviewMode={previewMode}>
          <CartProvider>
            <DraftPreviewBanner />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartToast />
            <LiveChatWidget />
          </CartProvider>
        </StorefrontProvider>
      </body>
    </html>
  );
}
