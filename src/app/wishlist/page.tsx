"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ items: Product[] }>("/users/me/wishlist")
      .then((data) => setItems(data.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen">
      <Header />
      <div className="relative mx-auto max-w-[1600px] px-3 py-6">
        <div className="rounded-2xl bg-gradient-to-r from-pink-50 via-fuchsia-50 to-violet-50 px-4 py-4"><h1 className="text-xl font-black">My Wishlist</h1><p className="mt-1 text-sm text-violet-600">Your saved deals, all in one place</p></div>
        {loading ? <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{[1,2,3,4].map((n) => <div key={n} className="aspect-[3/4.5] animate-pulse bg-slate-200" />)}</div> :
          items.length ? <div className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8">{items.map((item) => <ProductCard key={item._id} product={item} initialWishlisted />)}</div> :
          <div className="mt-12 text-center"><h2 className="font-black">Your wishlist is empty</h2><Link href="/" className="mt-3 inline-block text-sm font-bold text-pink-600">Discover products</Link></div>}
      </div>
    </main>
  );
}
