"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";
import type { Pagination, Product } from "@/lib/types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [platform, setPlatform] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ status: "active", page: String(page), limit: "12" });
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (platform) params.set("platform", platform);
        const data = await api<{ items: Product[]; pagination: Pagination }>(`/products?${params}`);
        setProducts(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load products");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, search, category, platform]);

  const categories = useMemo(() => [...new Set(products.map((item) => item.category))], [products]);
  const platforms = useMemo(() => [...new Set(products.map((item) => item.platform))], [products]);

  return (
    <main className="min-h-screen">
      <Header onSearch={setSearch} />
      <section className="border-b border-slate-200 bg-[radial-gradient(circle_at_top_right,#dbeafe,transparent_38%),linear-gradient(135deg,#ffffff,#f8fafc)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700"><Sparkles className="h-3.5 w-3.5" /> Handpicked deals, updated daily</div>
            <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">Better finds.<br /><span className="text-indigo-600">Smarter savings.</span></h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">Discover the products everyone is talking about—from trusted brands to exclusive offers.</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-2xl font-black text-slate-950">Discover deals</h2><p className="mt-1 text-sm text-slate-500">{pagination?.total ?? 0} curated products</p></div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <div className="relative min-w-40"><SlidersHorizontal className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-sm outline-none"><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
            <select value={platform} onChange={(e) => { setPlatform(e.target.value); setPage(1); }} className="h-10 min-w-36 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none"><option value="">All platforms</option>{platforms.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
        </div>
        {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((n) => <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-200" />)}</div> :
          error ? <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div> :
          products.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 py-20 text-center"><Search className="mx-auto h-8 w-8 text-slate-400" /><h3 className="mt-3 font-bold">No deals found</h3><p className="mt-1 text-sm text-slate-500">Try a different search or filter.</p></div> :
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>}
        {pagination && pagination.pages > 1 && <div className="mt-10 flex justify-center gap-2">{Array.from({ length: pagination.pages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPage(n)} className={`h-10 min-w-10 rounded-lg text-sm font-bold ${n === page ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white"}`}>{n}</button>)}</div>}
      </section>
    </main>
  );
}
