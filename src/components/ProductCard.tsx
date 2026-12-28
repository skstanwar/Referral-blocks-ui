"use client";

import Link from "next/link";
import { ArrowUpRight, BadgePercent } from "lucide-react";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img src={product.bannerImage} alt={product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        {product.featured && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-indigo-700 shadow">Featured</span>}
        {product.discount && <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"><BadgePercent className="h-3.5 w-3.5" />{product.discount}</span>}
      </Link>
      <div className="p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600">
          <span>{product.platform}</span><span className="h-1 w-1 rounded-full bg-slate-300" /><span className="text-slate-500">{product.category}</span>
        </div>
        <Link href={`/product/${product.slug}`}><h3 className="line-clamp-1 text-lg font-bold text-slate-900">{product.title}</h3></Link>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{product.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-black text-slate-900">{product.price ? `₹${product.price.toLocaleString("en-IN")}` : "View deal"}</span>
          <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-indigo-600">
            View Deal <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
