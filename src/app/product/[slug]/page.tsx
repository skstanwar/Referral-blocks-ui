import { ArrowLeft, ArrowUpRight, Share2 } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import type { Product } from "@/lib/types";
import type { Metadata } from "next";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";
import { boundedGridScale } from "@/lib/grid";

async function getProduct(slug: string): Promise<Product | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const response = await fetch(`${base}/products/slug/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    return response.json();
  } catch { return null; }
}

async function getRelatedProducts(slug: string): Promise<Product[]> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const response = await fetch(`${base}/products/related/${slug}`, { cache: "no-store" });
    if (!response.ok) return [];
    const data = await response.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }): Promise<Metadata> {
    const { slug } = await params;
    const product = await getProduct(slug);
    if (!product) {
      return {
        title: "Product not found",
        robots: { index: false, follow: false },
      };
    }
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.aosctrl.com").replace(/\/+$/, "");
    const image = product.bannerImages?.[0] || product.bannerImage;
    return {
      title: product.title,
      description: `${product.description} Browse this ${product.category} deal from ${product.platform} on AOSctrl.`,
      alternates: { canonical: `/product/${product.slug}` },
      openGraph: {
        type: "website",
        locale: "en_IN",
        url: `${siteUrl}/product/${product.slug}`,
        siteName: "AOSctrl",
        title: product.title,
        description: product.description,
        images: image ? [{ url: image, width: 1200, height: 1600, alt: product.title }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: product.title,
        description: product.description,
        images: image ? [image] : undefined,
      },
    };
  }

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  const relatedProducts = await getRelatedProducts(slug);
  if (!product) return <main><Header /><div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-black">Product not found</h1><Link href="/" className="mt-5 inline-flex items-center gap-2 text-indigo-600"><ArrowLeft className="h-4 w-4" /> Back to deals</Link></div></main>;
  const discountPercent = product.discount?.match(/(\d+(?:\.\d+)?)\s*%/);
  const percent = discountPercent ? Number(discountPercent[1]) : 0;
  const derivedOriginalPrice =
    product.originalPrice
    ?? (product.price && percent > 0 && percent < 100
      ? Math.round(product.price / (1 - percent / 100))
      : undefined);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.aosctrl.com").replace(/\/+$/, "");
  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/product/${product.slug}#webpage`,
        url: `${siteUrl}/product/${product.slug}`,
        name: product.title,
        description: product.description,
        image: product.bannerImages?.length ? product.bannerImages : [product.bannerImage],
        inLanguage: "en-IN",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: {
          "@type": "Thing",
          name: product.title,
          description: `${product.category} product recommended from ${product.platform}.`,
        },
        potentialAction: {
          "@type": "ViewAction",
          target: product.affiliateUrl,
          name: "View deal on merchant website",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "AOSctrl",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: product.category,
            item: `${siteUrl}/?category=${encodeURIComponent(product.category)}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.title,
            item: `${siteUrl}/product/${product.slug}`,
          },
        ],
      },
    ],
  };
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_12%,rgba(236,72,153,.08),transparent_22rem),radial-gradient(circle_at_90%_18%,rgba(124,58,237,.09),transparent_25rem),#fbfaff]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd).replace(/</g, "\\u003c") }} />
      <Header /><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600"><ArrowLeft className="h-4 w-4" /> All deals</Link>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr]">
        <ProductGallery images={product.bannerImages?.length ? product.bannerImages : [product.bannerImage]} title={product.title} />
        <div className="flex flex-col justify-center py-2">
          <div className="flex items-center gap-2"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{product.platform}</span><span className="text-xs font-bold text-slate-400">{product.category}</span></div>
          <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-3xl">{product.title}</h1>
          <p
            className="mt-5 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7"
            style={{
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 4,
              overflow: "hidden",
            }}
          >
            {product.description}
          </p>
          {product.price && (
            <div className="mt-6 flex flex-wrap items-baseline gap-2">
              <span className="text-xl font-black text-slate-950 sm:text-2xl">₹{product.price.toLocaleString("en-IN")}</span>
              {derivedOriginalPrice && derivedOriginalPrice > product.price && <span className="text-sm text-slate-400 line-through">₹{derivedOriginalPrice.toLocaleString("en-IN")}</span>}
              {product.discount && <span className="text-sm font-bold text-orange-600">{product.discount}</span>}
            </div>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center gap-2 rounded-xl bg-indigo-600 px-7 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">Get this deal <ArrowUpRight className="h-5 w-5" /></a>
            <button className="grid h-14 w-14 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500" aria-label="Share"><Share2 className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between">
            <div><p className="text-xs font-black uppercase text-pink-600">You may also like</p><h2 className="mt-1 text-2xl font-black text-slate-950">Related top deals</h2></div>
          </div>
          <div className="responsive-broken-grid items-start gap-x-2 gap-y-7 sm:gap-x-3">
            {relatedProducts.map((item, index) => {
              const offsets = ["translate-y-0", "translate-y-8", "-translate-y-3", "translate-y-4"];
              const scale = boundedGridScale(index);
              return <div key={item._id} style={{ transform: `scale(${scale})` }} className="bounded-grid-item transition-transform"><div className={`${offsets[index % offsets.length]} transition-transform`}><ProductCard product={item} /></div></div>;
            })}
          </div>
        </section>
      )}
    </div></main>
  );
}
