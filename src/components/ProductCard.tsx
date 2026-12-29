"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BadgePercent, Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { api } from "@/lib/api";

export default function ProductCard({ product, initialWishlisted = false }: { product: Product; initialWishlisted?: boolean }) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);

  async function toggleWishlist() {
    if (typeof window === "undefined" || !localStorage.getItem("admin_token")) {
      window.location.href = "/account";
      return;
    }
    try {
      const result = await api<{ wishlisted: boolean }>(`/users/me/wishlist/${product._id}`, { method: "PUT" });
      setWishlisted(result.wishlisted);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Authentication")) window.location.href = "/account";
    }
  }

  return (
    <article className="group min-w-0 overflow-hidden bg-white transition duration-200 hover:shadow-[0_8px_24px_rgba(40,44,63,.12)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img src={product.bannerImage} alt={product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        </Link>
        {product.featured && <span className="absolute left-2 top-2 rounded-sm bg-white px-2 py-1 text-[10px] font-bold text-pink-600 shadow">FEATURED</span>}
        {product.discount && <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-sm bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white"><BadgePercent className="h-3 w-3" />{product.discount}</span>}
        <button type="button" onClick={toggleWishlist} aria-label="Toggle wishlist" className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow ${wishlisted ? "text-pink-600" : "text-slate-500"}`}><Heart className="h-4 w-4" fill={wishlisted ? "currentColor" : "none"} /></button>
      </div>
      <div className="px-2.5 pb-3 pt-2">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-800">{product.platform}</div>
        <Link href={`/product/${product.slug}`}><h3 className="mt-0.5 truncate text-[13px] text-slate-500">{product.title}</h3></Link>
        <div className="mt-1.5 flex items-center justify-between gap-1">
          <span className="text-sm font-black text-slate-900">{product.price ? `₹${product.price.toLocaleString("en-IN")}` : "Deal"}</span>
          <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex h-8 shrink-0 items-center gap-1 rounded-sm border border-pink-600 px-2 text-[11px] font-bold text-pink-600 transition hover:bg-pink-600 hover:text-white">
            View <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}
