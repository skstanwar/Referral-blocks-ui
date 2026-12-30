import { ArrowLeft, ArrowUpRight, Share2 } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import type { Product } from "@/lib/types";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";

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

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  const relatedProducts = await getRelatedProducts(slug);
  if (!product) return <main><Header /><div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-black">Product not found</h1><Link href="/" className="mt-5 inline-flex items-center gap-2 text-indigo-600"><ArrowLeft className="h-4 w-4" /> Back to deals</Link></div></main>;
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_12%,rgba(236,72,153,.08),transparent_22rem),radial-gradient(circle_at_90%_18%,rgba(124,58,237,.09),transparent_25rem),#fbfaff]"><Header /><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600"><ArrowLeft className="h-4 w-4" /> All deals</Link>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr]">
        <ProductGallery images={product.bannerImages?.length ? product.bannerImages : [product.bannerImage]} title={product.title} />
        <div className="flex flex-col justify-center py-2">
          <div className="flex items-center gap-2"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{product.platform}</span><span className="text-xs font-bold text-slate-400">{product.category}</span></div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{product.title}</h1>
          {product.discount && <span className="mt-4 w-fit rounded-lg bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-700">{product.discount}</span>}
          <p className="mt-5 text-lg leading-8 text-slate-600">{product.description}</p>
          {product.price && <div className="mt-6 text-4xl font-black text-slate-950">₹{product.price.toLocaleString("en-IN")}</div>}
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
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {relatedProducts.map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </section>
      )}
    </div></main>
  );
}
