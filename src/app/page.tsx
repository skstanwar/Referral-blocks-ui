"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import CompactPagination from "@/components/CompactPagination";
import { api } from "@/lib/api";
import type { Pagination, Product } from "@/lib/types";
import { boundedGridScale } from "@/lib/grid";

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
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [platformOptions, setPlatformOptions] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [openNavDropdown, setOpenNavDropdown] = useState("");
  const hasActiveFilters =
    Boolean(search || selectedCategories.length || selectedPlatforms.length || selectedGenders.length || minPrice || maxPrice || featuredOnly);
  const [heroProgress, setHeroProgress] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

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
    function updateHeroProgress() {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const range = Math.max(1, hero.offsetHeight - window.innerHeight);
      setHeroProgress(Math.min(1, Math.max(0, -rect.top / range)));
    }
    updateHeroProgress();
    window.addEventListener("scroll", updateHeroProgress, { passive: true });
    window.addEventListener("resize", updateHeroProgress);
    return () => {
      window.removeEventListener("scroll", updateHeroProgress);
      window.removeEventListener("resize", updateHeroProgress);
    };
  }, []);

  useEffect(() => {
    api<{ items: Product[] }>("/users/me/wishlist")
      .then((data) => setWishlistIds(data.items.map((item) => item._id)))
      .catch(() => setWishlistIds([]));
  }, []);

  const categories = categoryOptions;
  const platforms = platformOptions;
  const heroProducts = useMemo(() => {
    if (!products.length) return [];
    return Array.from({ length: 5 }, (_, index) => products[index % products.length]);
  }, [products]);
  const sortedProducts = useMemo(() => {
    const items = [...products];
    return items.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
  }, [products]);
  const featuredProduct = sortedProducts[0] || products[0];

  function scrollToDeals() {
    document.getElementById("deals-feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetAll() {
    setSelectedCategories([]);
    setSelectedGenders([]);
    setSelectedPlatforms([]);
    setMinPrice("");
    setMaxPrice("");
    setFeaturedOnly(false);
    setSearch("");
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectGender(gender: string) {
    setSelectedGenders((current) => current.includes(gender) ? current.filter((item) => item !== gender) : [...current, gender]);
    setPage(1);
  }

  function selectCategory(category: string) {
    setSelectedCategories((current) => current.includes(category) ? current.filter((item) => item !== category) : [...current, category]);
    setPage(1);
  }

  function selectPlatform(platform: string) {
    setSelectedPlatforms((current) => current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform]);
    setPage(1);
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <Header onSearch={setSearch} searchValue={search} />
      <nav className="relative z-30 flex w-full items-center border-b border-slate-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-600 md:px-6">
        <button type="button" onClick={resetAll} className="shrink-0 px-4 py-2 text-pink-600">All</button>
        <div className="relative">
          <button type="button" onClick={() => setOpenNavDropdown(openNavDropdown === "Category" ? "" : "Category")} className="flex shrink-0 items-center gap-1 px-4 py-2 transition hover:text-pink-600">Category<ChevronDown className="h-3 w-3" /></button>
          {openNavDropdown === "Category" && <div className="absolute left-0 top-full min-w-48 rounded-sm border border-slate-200 bg-white p-2 shadow-xl">{categories.map((category) => <button key={category} type="button" onClick={() => selectCategory(category)} className={`block w-full rounded px-3 py-2 text-left text-xs font-bold normal-case hover:bg-pink-50 hover:text-pink-600 ${selectedCategories.includes(category) ? "bg-pink-50 text-pink-600" : "text-slate-600"}`}>{category}</button>)}</div>}
        </div>
        <div className="relative">
          <button type="button" onClick={() => setOpenNavDropdown(openNavDropdown === "Gender" ? "" : "Gender")} className="flex shrink-0 items-center gap-1 px-4 py-2 transition hover:text-pink-600">Gender<ChevronDown className="h-3 w-3" /></button>
          {openNavDropdown === "Gender" && <div className="absolute left-0 top-full min-w-48 rounded-sm border border-slate-200 bg-white p-2 shadow-xl">{["Men", "Women", "Unisex"].map((gender) => <button key={gender} type="button" onClick={() => selectGender(gender)} className={`block w-full rounded px-3 py-2 text-left text-xs font-bold normal-case hover:bg-pink-50 hover:text-pink-600 ${selectedGenders.includes(gender) ? "bg-pink-50 text-pink-600" : "text-slate-600"}`}>{gender}</button>)}</div>}
        </div>
        <div className="relative">
          <button type="button" onClick={() => setOpenNavDropdown(openNavDropdown === "Platform" ? "" : "Platform")} className="flex shrink-0 items-center gap-1 px-4 py-2 transition hover:text-pink-600">Platform<ChevronDown className="h-3 w-3" /></button>
          {openNavDropdown === "Platform" && <div className="absolute left-0 top-full min-w-48 rounded-sm border border-slate-200 bg-white p-2 shadow-xl">{platforms.map((platform) => <button key={platform} type="button" onClick={() => selectPlatform(platform)} className={`block w-full rounded px-3 py-2 text-left text-xs font-bold normal-case hover:bg-pink-50 hover:text-pink-600 ${selectedPlatforms.includes(platform) ? "bg-pink-50 text-pink-600" : "text-slate-600"}`}>{platform}</button>)}</div>}
        </div>
      </nav>
      {!hasActiveFilters && <section className="relative w-screen overflow-hidden bg-[#f7f3ef]">
        <div className="hero-promotional-grid grid min-h-[58vh] lg:grid-cols-[.88fr_1.12fr]">
          <div className="relative order-2 min-h-[42vh] overflow-hidden lg:order-1 lg:min-h-[58vh]">
            {featuredProduct ? (
              <>
                <img src={featuredProduct.bannerImage} alt={featuredProduct.title} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-l from-[#f4efff]/70 via-transparent to-black/10" />
                <div className="absolute bottom-6 left-6 right-6 rounded-sm bg-white/92 p-4 shadow-xl backdrop-blur-sm sm:left-10 sm:right-auto sm:w-72">
                  <p className="text-[10px] font-black uppercase tracking-wide text-pink-600">{featuredProduct.platform}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-black text-slate-900">{featuredProduct.title}</p>
                  {featuredProduct.price && <p className="mt-2 text-lg font-black text-slate-950">₹{featuredProduct.price.toLocaleString("en-IN")}</p>}
                </div>
              </>
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(236,72,153,.25),transparent_32%),linear-gradient(135deg,#f8e7ef,#ddd4ff)]" />
            )}
          </div>
          <div className="hero-copy relative order-1 z-10 flex items-center bg-[radial-gradient(circle_at_80%_20%,rgba(236,72,153,.13),transparent_32%),linear-gradient(225deg,#fff8f6,#f4efff)] px-6 py-12 sm:px-10 lg:order-2 lg:px-[8vw]">
            <div className="max-w-xl">
              <p className="text-xs font-black uppercase tracking-[0.26em] text-pink-600">New season / Curated deals</p>
              <h1 className="mt-4 text-[clamp(2rem,5vw,4.25rem)] font-black leading-[1.04] tracking-tight text-slate-950">Everyday finds.<br />Better prices.</h1>
              <p className="mt-5 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">Discover trending products, verified links, and curated offers across your favorite platforms.</p>
              <button type="button" onClick={scrollToDeals} className="mt-8 h-12 rounded-sm bg-slate-950 px-7 text-xs font-black uppercase tracking-wide text-white shadow-lg transition hover:bg-pink-600">Shop trending deals</button>
            </div>
          </div>
        </div>
      </section>}
      {!hasActiveFilters && <section ref={heroRef} className="relative h-[135vh] w-screen overflow-hidden bg-[#09090d]">
        <div className="hero-camera sticky top-28 h-[calc(100vh-7rem)] overflow-hidden md:top-16 md:h-[calc(100vh-4rem)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(124,58,237,.24),transparent_28%),radial-gradient(circle_at_20%_70%,rgba(236,72,153,.12),transparent_24%),linear-gradient(145deg,#08080b,#15111b_55%,#09090d)]" />
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:52px_52px]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.78)_0%,rgba(0,0,0,.16)_48%,rgba(0,0,0,.72)_100%)]" />
          <div className="hero-camera-copy absolute left-4 top-1/2 z-20 max-w-xl -translate-y-1/2 px-3 text-white sm:left-8 sm:px-6 lg:left-auto lg:right-[8%] lg:text-right">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-pink-300">AOSctrl / Curated scene</p>
            <h1 className="mt-4 text-[clamp(2rem,5.5vw,4.75rem)] font-black leading-[1.04] tracking-tight">Find the next thing<br />worth keeping.</h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/65 sm:text-base">A scroll-responsive product scene with curated deals, depth, and motion.</p>
            <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">Scroll to explode the scene</p>
          </div>
          {heroProducts.length > 0 ? (
            <div className="absolute inset-0 z-10">
              {heroProducts.map((product, index) => {
                const positions = [
                  { x: -440, y: -135, r: -9, s: .92, blur: 3 },
                  { x: -230, y: 175, r: 7, s: .84, blur: 5 },
                  { x: 0, y: -45, r: 0, s: 1.08, blur: 0 },
                  { x: 235, y: 165, r: -6, s: .86, blur: 4 },
                  { x: 440, y: -125, r: 8, s: .94, blur: 3 },
                ][index];
                const progress = heroProgress;
                const scale = .72 + (positions.s - .72) * progress;
                const xOffset = positions.x * progress * Math.min(1, window.innerWidth / 1200);
                const yOffset = positions.y * progress * Math.min(1, window.innerHeight / 800);
                const xTransform = `calc(-50% ${xOffset >= 0 ? "+" : "-"} ${Math.abs(xOffset)}px)`;
                const yTransform = `calc(-50% ${yOffset >= 0 ? "+" : "-"} ${Math.abs(yOffset)}px)`;
                return (
                  <a key={`${product._id}-${index}`} href={`/product/${product.slug}`} className="hero-camera-card absolute left-1/2 top-1/2 block h-[42vh] w-[27vw] min-w-48 max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-[0_35px_90px_rgba(0,0,0,.55)] transition-[filter] duration-100"
                    style={{
                      transform: `translate3d(${xTransform}, ${yTransform}, ${index === 2 ? 80 : 0}px) rotate(${positions.r * progress}deg) scale(${scale})`,
                      filter: `blur(${positions.blur * (1 - progress) + (index === 2 ? 0 : positions.blur * progress)}px)`,
                      zIndex: index === 2 ? 5 : 2,
                    }}>
                    <img src={product.bannerImage} alt={product.title} className="h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-16 text-white"><p className="truncate text-xs font-bold">{product.title}</p><p className="mt-1 text-[10px] text-white/60">{product.platform}</p></div>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-3xl" />
          )}
          <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">{Math.round(heroProgress * 100)} / 100 camera</div>
          <div className="absolute bottom-0 left-0 right-0 z-30 grid h-[35vh] grid-cols-1 gap-px bg-white/10 sm:grid-cols-3">
            {heroProducts.slice(0, 3).map((product, index) => (
              <div key={`bottom-${product._id}`} className="relative overflow-hidden bg-[#111116]">
                <img src={product.bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-pink-300">{index === 0 ? "Curated edit" : index === 1 ? "Fresh finds" : "Style note"}</p>
                  <p className="mt-2 max-w-xs text-sm font-black leading-5">{index === 0 ? "Small details. Better everyday choices." : index === 1 ? "Explore products selected for real life." : "Useful offers, clear prices, no clutter."}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}
      <section id="deals-feed" className="mx-auto h-[calc(100vh-7rem)] max-w-[1600px] scroll-mt-16 px-2 sm:px-4 md:h-[calc(100vh-4rem)]">
        <div className="flex h-full border-b border-violet-100/80 py-3">
          <div className="scrollbar-none h-full min-w-0 flex-1 overflow-y-auto">
        {loading ? <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">{[1,2,3,4,5,6,7,8].map((n) => <div key={n} className="aspect-[3/4.5] animate-pulse bg-slate-200" />)}</div> :
          error ? <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div> :
          products.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 py-20 text-center"><Search className="mx-auto h-8 w-8 text-slate-400" /><h3 className="mt-3 font-bold">No deals found</h3><p className="mt-1 text-sm text-slate-500">Try a different search or filter.</p></div> :
          <div className="responsive-broken-grid items-start gap-x-2 gap-y-7 sm:gap-x-3">{sortedProducts.map((product, index) => {
            const offsets = ["translate-y-0", "translate-y-8", "-translate-y-3", "translate-y-4"];
            const scale = boundedGridScale(index);
            return <div key={product._id} style={{ transform: `scale(${scale})` }} className="bounded-grid-item transition-transform"><div className={`${offsets[index % offsets.length]} transition-transform`}><ProductCard product={product} initialWishlisted={wishlistIds.includes(product._id)} /></div></div>;
          })}</div>}
            {pagination && <CompactPagination page={page} pages={pagination.pages} onPageChange={setPage} />}
          </div>
        </div>
      </section>
    </main>
  );
}
