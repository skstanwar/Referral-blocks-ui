import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/favicon.png?v=20261230", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.aosctrl.com"),
  title: {
    default: "AOSctrl — Trending Affiliate Deals and Curated Products",
    template: "%s | AOSctrl",
  },
  description:
    "Discover verified affiliate deals, trending products, exclusive offers, and curated recommendations across leading brands with AOSctrl.",
  keywords: [
    "AOSctrl",
    "affiliate deals",
    "product deals",
    "discounts",
    "online shopping",
    "trending products",
    "referral links",
  ],
  authors: [{ name: "AOSctrl" }],
  creator: "AOSctrl",
  publisher: "AOSctrl",
  applicationName: "AOSctrl",
  category: "shopping",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "AOSctrl",
    title: "AOSctrl — Trending Affiliate Deals and Curated Products",
    description:
      "Discover verified affiliate deals and curated products from trusted platforms.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AOSctrl — Trending Affiliate Deals",
    description:
      "Find trending products, exclusive offers, and verified referral deals.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  other: process.env.NEXT_PUBLIC_MITGO_VERIFICATION
    ? { "mitgo-verification": process.env.NEXT_PUBLIC_MITGO_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const siteUrl =
    (process.env.NEXT_PUBLIC_SITE_URL || "https://www.aosctrl.com").replace(/\/+$/, "");
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AOSctrl",
    alternateName: "Affiliations of Services Controller",
    url: siteUrl,
    description:
      "AOSctrl helps users discover curated products and verified affiliate deals.",
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "AOSctrl",
    alternateName: "Affiliations of Services Controller",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, websiteJsonLd]).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
