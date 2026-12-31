"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import CompactPagination from "@/components/CompactPagination";
import { api } from "@/lib/api";
import type { Pagination, Product } from "@/lib/types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>();
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [sort, setSort] = useState("trending");
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [platformOptions, setPlatformOptions] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ status: "active", page: String(page), limit: "40" });
        if (search) params.set("search", search);
        if (selectedCategories.length) params.set("category", selectedCategories.join(","));
        if (selectedPlatforms.length) params.set("platform", selectedPlatforms.join(","));
        if (selectedGenders.length) params.set("gender", selectedGenders.join(","));
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (featuredOnly) params.set("featured", "true");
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
  }, [page, search, selectedCategories, selectedPlatforms, selectedGenders, minPrice, maxPrice, featuredOnly]);

  useEffect(() => {
    api<{ items: Product[] }>("/products?status=active&limit=100")
      .then((data) => {
        setCategoryOptions([...new Set(data.items.map((item) => item.category))].sort());
        setPlatformOptions([...new Set(data.items.map((item) => item.platform))].sort());
      })
      .catch(() => {
        setCategoryOptions([]);
        setPlatformOptions([]);
      });
  }, []);

  useEffect(() => {
    api<{ items: Product[] }>("/users/me/wishlist")
      .then((data) => setWishlistIds(data.items.map((item) => item._id)))
      .catch(() => setWishlistIds([]));
  }, []);

  const categories = categoryOptions;
  const platforms = platformOptions;
  const sortedProducts = useMemo(() => {
    const items = [...products];
    if (sort === "price-low") return items.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sort === "discount") return items.sort((a, b) => b.discount?.localeCompare(a.discount || "") || 0);
    return items.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
  }, [products, sort]);

  return (
    <main className="min-h-screen overflow-hidden">
      <Header onSearch={setSearch} />
      <section className="mx-auto h-[calc(100vh-7rem)] max-w-[1600px] px-2 sm:px-4 md:h-[calc(100vh-4rem)]">
        <div className="flex h-full border-b border-violet-100/80 py-3">
          <aside className="scrollbar-none hidden h-full w-56 shrink-0 overflow-y-auto border-r border-slate-200 pr-5 lg:block">
            <div className="mb-3 flex h-10 items-center justify-between rounded-lg border border-pink-100/70 bg-gradient-to-r from-pink-50 to-violet-50 px-3"><h2 className="text-sm font-black uppercase tracking-wide text-slate-900">Filters</h2><button onClick={() => { setSelectedCategories([]); setSelectedPlatforms([]); setSelectedGenders([]); setMinPrice(""); setMaxPrice(""); setFeaturedOnly(false); setPage(1); }} className="rounded px-2 py-1 text-xs font-bold text-pink-600 hover:bg-pink-100/60">CLEAR ALL</button></div>
            <div className="border-t border-slate-200 py-4">
              <h3 className="mb-3 text-xs font-black uppercase">Category</h3>
              <div className="scrollbar-none max-h-56 space-y-2.5 overflow-y-auto pr-2">{categories.map((item) => <label key={item} className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={selectedCategories.includes(item)} onChange={(event) => { setSelectedCategories((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div>
            </div>
            <div className="border-t border-slate-200 py-4">
              <h3 className="mb-3 text-xs font-black uppercase">Gender</h3>
              <div className="space-y-2.5">{["Men", "Women", "Unisex"].map((item) => <label key={item} className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={selectedGenders.includes(item)} onChange={(event) => { setSelectedGenders((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div>
            </div>
            <div className="border-t border-slate-200 py-4">
              <h3 className="mb-3 text-xs font-black uppercase">Platform</h3>
              <div className="scrollbar-none max-h-56 space-y-2.5 overflow-y-auto pr-2">{platforms.map((item) => <label key={item} className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={selectedPlatforms.includes(item)} onChange={(event) => { setSelectedPlatforms((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div>
            </div>
            <div className="border-t border-slate-200 py-4">
              <h3 className="mb-3 text-xs font-black uppercase">Price range</h3>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min="0" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} placeholder="Min ₹" className="h-9 w-full rounded border border-slate-300 px-2 text-xs" />
                <input type="number" min="0" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Max ₹" className="h-9 w-full rounded border border-slate-300 px-2 text-xs" />
              </div>
            </div>
            <div className="border-t border-slate-200 py-4"><label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-700"><input type="checkbox" checked={featuredOnly} onChange={(event) => { setFeaturedOnly(event.target.checked); setPage(1); }} className="accent-pink-600" />Featured only</label></div>
          </aside>

          <div className="scrollbar-none h-full min-w-0 flex-1 overflow-y-auto lg:pl-5">
            <div className="mb-3 flex h-10 items-center justify-between">
              <div className="rounded-lg border border-pink-100/70 bg-gradient-to-r from-pink-50 via-fuchsia-50 to-violet-50 px-3 py-1.5"><h1 className="text-sm font-black uppercase tracking-wide text-slate-900">Trending Deals</h1><p className="hidden text-xs font-bold text-violet-600 sm:block">{pagination?.total ?? 0} products</p></div>
              <div className="flex items-center gap-2">
                <button onClick={() => setMobileFilters(true)} className="flex h-9 items-center gap-1.5 rounded-sm border border-slate-300 px-3 text-xs font-bold lg:hidden"><SlidersHorizontal className="h-3.5 w-3.5" />Filters</button>
                <div className="relative"><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 appearance-none rounded-sm border border-slate-300 bg-white pl-3 pr-8 text-xs font-bold outline-none"><option value="trending">Trending score</option><option value="discount">Best discount</option><option value="price-low">Price: low to high</option></select><ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2" /></div>
              </div>
            </div>
        {loading ? <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">{[1,2,3,4,5,6,7,8].map((n) => <div key={n} className="aspect-[3/4.5] animate-pulse bg-slate-200" />)}</div> :
          error ? <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div> :
          products.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 py-20 text-center"><Search className="mx-auto h-8 w-8 text-slate-400" /><h3 className="mt-3 font-bold">No deals found</h3><p className="mt-1 text-sm text-slate-500">Try a different search or filter.</p></div> :
          <div className="grid grid-cols-2 gap-x-1.5 gap-y-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">{sortedProducts.map((product) => <ProductCard key={product._id} product={product} initialWishlisted={wishlistIds.includes(product._id)} />)}</div>}
            {pagination && <CompactPagination page={page} pages={pagination.pages} onPageChange={setPage} />}
          </div>
        </div>
        {mobileFilters && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close filters" onClick={() => setMobileFilters(false)} className="absolute inset-0 bg-slate-950/50" /><aside className="scrollbar-none absolute bottom-0 right-0 top-0 w-[82%] max-w-xs overflow-y-auto bg-white p-4 shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 pb-3"><h2 className="font-black">Filters</h2><button onClick={() => setMobileFilters(false)}><X className="h-5 w-5" /></button></div><div className="py-4"><h3 className="mb-3 text-xs font-black uppercase">Category</h3><div className="scrollbar-none max-h-56 space-y-2 overflow-y-auto pr-2">{categories.map((item) => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selectedCategories.includes(item)} onChange={(event) => { setSelectedCategories((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div></div><div className="border-t border-slate-200 py-4"><h3 className="mb-3 text-xs font-black uppercase">Platform</h3><div className="scrollbar-none max-h-56 space-y-2 overflow-y-auto pr-2">{platforms.map((item) => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selectedPlatforms.includes(item)} onChange={(event) => { setSelectedPlatforms((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div></div><div className="border-t border-slate-200 py-4"><h3 className="mb-3 text-xs font-black uppercase">Gender</h3><div className="space-y-2">{["Men", "Women", "Unisex"].map((item) => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selectedGenders.includes(item)} onChange={(event) => { setSelectedGenders((current) => event.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="accent-pink-600" />{item}</label>)}</div></div><div className="border-t border-slate-200 py-4"><h3 className="mb-3 text-xs font-black uppercase">Price range</h3><div className="grid grid-cols-2 gap-2"><input type="number" min="0" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} placeholder="Min ₹" className="h-9 rounded border border-slate-300 px-2 text-xs" /><input type="number" min="0" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Max ₹" className="h-9 rounded border border-slate-300 px-2 text-xs" /></div></div><button onClick={() => setMobileFilters(false)} className="mt-4 h-11 w-full rounded-sm bg-pink-600 font-bold text-white">Show products</button></aside></div>}
      </section>
    </main>
  );
}
