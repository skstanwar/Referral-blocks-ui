import { ArrowLeft, ArrowUpRight, ExternalLink, Share2 } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import type { Product } from "@/lib/types";

async function getProduct(slug: string): Promise<Product | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const response = await fetch(`${base}/products/slug/${slug}`, { cache: "no-store" });
    if (!response.ok) return null;
    return response.json();
  } catch { return null; }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return <main><Header /><div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-black">Product not found</h1><Link href="/" className="mt-5 inline-flex items-center gap-2 text-indigo-600"><ArrowLeft className="h-4 w-4" /> Back to deals</Link></div></main>;
  return (
    <main className="min-h-screen"><Header /><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600"><ArrowLeft className="h-4 w-4" /> All deals</Link>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr]">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm"><img src={product.bannerImage} alt={product.title} className="aspect-[4/3] w-full rounded-2xl object-cover" /></div>
        <div className="flex flex-col justify-center py-2">
          <div className="flex items-center gap-2"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{product.platform}</span><span className="text-xs font-bold text-slate-400">{product.category}</span></div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{product.title}</h1>
          {product.discount && <span className="mt-4 w-fit rounded-lg bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-700">{product.discount}</span>}
          <p className="mt-5 text-lg leading-8 text-slate-600">{product.description}</p>
          {product.price && <div className="mt-6 text-4xl font-black text-slate-950">₹{product.price.toLocaleString("en-IN")}</div>}
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center gap-2 rounded-xl bg-indigo-600 px-7 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">Get this deal <ArrowUpRight className="h-5 w-5" /></a>
            {product.originalUrl && <a href={product.originalUrl} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-bold text-slate-700"><ExternalLink className="h-4 w-4" /> Original</a>}
            <button className="grid h-14 w-14 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500" aria-label="Share"><Share2 className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
    </div></main>
  );
}
