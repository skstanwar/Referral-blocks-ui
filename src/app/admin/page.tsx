"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Boxes, ExternalLink, LogOut, Pencil, Plus, Search, Sparkles, Trash2, Upload, X } from "lucide-react";
import { api, getCurrentUser, clearCurrentUserCache } from "@/lib/api";
import type { Pagination, Product } from "@/lib/types";
import CompactPagination from "@/components/CompactPagination";

type Analytics = { total: number; active: number; featured: number; platforms: { name: string; count: number }[] };
type CustomCondition = { field: string; operator: "eq" | "neq" | "contains"; value: string };
const emptyForm = { title: "", description: "", affiliateUrl: "", originalUrl: "", bannerImage: "", bannerImages: "", platform: "", category: "", gender: "", price: "", originalPrice: "", discount: "", status: "active", featured: false };

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [analytics, setAnalytics] = useState<Analytics>();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [addedByFilter, setAddedByFilter] = useState("");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [filterOptions, setFilterOptions] = useState({ categories: [] as string[], platforms: [] as string[] });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("");
  const [bulkFeatured, setBulkFeatured] = useState("");
  const [bulkApproval, setBulkApproval] = useState("");
  const [bulkGender, setBulkGender] = useState("");
  const [platformOptions, setPlatformOptions] = useState<string[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [role, setRole] = useState("");
  const [contributorScrapingEnabled, setContributorScrapingEnabled] = useState(true);
  const [scrapingSaving, setScrapingSaving] = useState(false);
  const [customConditions, setCustomConditions] = useState<CustomCondition[]>([]);
  const [customLogic, setCustomLogic] = useState<"and" | "or">("and");
  const [activeCustomFilters, setActiveCustomFilters] = useState<{ conditions: CustomCondition[]; logic: "and" | "or" } | null>(null);

  useEffect(() => {
    getCurrentUser<{ id: string }>()
      .then(() => setToken("cookie"))
      .catch(() => setToken(""));
  }, []);

  useEffect(() => {
    if (token) { loadData(); }
  }, [token, page, search, categoryFilter, statusFilter, approvalFilter, featuredFilter, selectedPlatforms, addedByFilter, dateFromFilter, dateToFilter, activeCustomFilters]);

  useEffect(() => {
    if (!token) return;
    api<{ items: Product[] }>("/products/admin/all?limit=50")
      .then((data) => setFilterOptions({
        categories: [...new Set(data.items.map((item) => item.category))].sort(),
        platforms: [...new Set(data.items.map((item) => item.platform))].sort(),
      }))
      .catch(() => setFilterOptions({ categories: [], platforms: [] }));
  }, [token]);

  useEffect(() => {
    api<{ platforms: string[]; categories: string[] }>("/products/features")
      .then((data) => {
        setPlatformOptions(data.platforms);
        setCategoryOptions(data.categories);
      })
      .catch(() => {
        setPlatformOptions([]);
        setCategoryOptions([]);
      });
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    try {
      const data = await api<{ token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setToken(data.token);
    } catch (err) { setLoginError(err instanceof Error ? err.message : "Login failed"); }
  }

  async function loadData() {
    setLoading(true);
    try {
      const me = await getCurrentUser<{ role: string; contributorScrapingEnabled: boolean }>();
      setRole(me.role);
      setContributorScrapingEnabled(me.contributorScrapingEnabled !== false);
      const privileged = ["super_admin", "admin", "approver"].includes(me.role);
      const [stats, list] = await Promise.all([
        privileged ? api<Analytics>("/analytics") : Promise.resolve(undefined),
        api<{ items: Product[]; pagination: Pagination }>(
          privileged
            ? `/products/admin/all?page=${page}&limit=10&search=${encodeURIComponent(search)}&category=${encodeURIComponent(categoryFilter)}&status=${encodeURIComponent(statusFilter)}&approvalStatus=${encodeURIComponent(approvalFilter)}&featured=${featuredFilter}&platform=${encodeURIComponent(selectedPlatforms.join(","))}&addedBy=${encodeURIComponent(addedByFilter)}&dateFrom=${encodeURIComponent(dateFromFilter)}&dateTo=${encodeURIComponent(dateToFilter)}${activeCustomFilters ? `&customFilters=${encodeURIComponent(JSON.stringify(activeCustomFilters))}` : ""}`
            : `/products/mine?page=${page}&limit=10`
        ),
      ]);
      if (stats) setAnalytics(stats);
      setProducts(list.items); setPagination(list.pagination);
    } catch (err) {
      if (err instanceof Error && err.message.includes("token")) logout();
    } finally { setLoading(false); }
  }

  function applyCustomFilters() {
    const conditions = customConditions.filter((condition) => condition.value.trim());
    if (!conditions.length) {
      setActiveCustomFilters(null);
      setNotice("Add at least one custom filter value");
      return;
    }

    setActiveCustomFilters({ conditions, logic: customLogic });
    setPage(1);
  }

  function updateCustomCondition(index: number, patch: Partial<CustomCondition>) {
    setCustomConditions((current) => current.map((condition, conditionIndex) => conditionIndex === index ? { ...condition, ...patch } : condition));
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    clearCurrentUserCache();
    setToken("");
  }

  async function toggleContributorScraping() {
    setScrapingSaving(true);
    setNotice("");
    try {
      const result = await api<{ contributorScrapingEnabled: boolean }>("/settings/contributor-scraping", {
        method: "PATCH",
        body: JSON.stringify({ enabled: !contributorScrapingEnabled }),
      });
      setContributorScrapingEnabled(result.contributorScrapingEnabled);
      setNotice(`Contributor scraping ${result.contributorScrapingEnabled ? "enabled" : "disabled"}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not update scraping access");
    } finally {
      setScrapingSaving(false);
    }
  }

  function openCreate() {
    setEditing(null); setForm(emptyForm); setFiles([]); setPreview(""); setModal(true);
  }

  async function autofillFromUrl() {
    const sourceUrl = form.originalUrl.trim() || form.affiliateUrl.trim();
    if (!sourceUrl) {
      setAiError("Enter an Original URL or Affiliate URL first.");
      return;
    }
    if (!/^https?:\/\//i.test(sourceUrl)) {
      setAiError("Enter a valid HTTP or HTTPS source URL.");
      return;
    }
    setAiLoading(true);
    setNotice("");
    setAiError("");
    try {
      const data = await api<{
        title: string;
        description: string;
        originalUrl: string;
        platform: string;
        category: string;
        bannerImage: string;
        bannerImages?: string[];
        price: number | null;
        originalPrice: number | null;
        discount: string | null;
        sourceNotice?: string;
      }>("/products/autofill", {
        method: "POST",
        body: JSON.stringify({
          affiliateUrl: form.affiliateUrl || sourceUrl,
          originalUrl: form.originalUrl || sourceUrl,
        }),
      });
      setForm({
        ...form,
        title: data.title || form.title,
        description: data.description || form.description,
        originalUrl: data.originalUrl || form.originalUrl,
        platform: data.platform || form.platform,
        category: data.category || form.category,
        bannerImage: data.bannerImage || "",
        bannerImages: (data.bannerImages?.length ? data.bannerImages : data.bannerImage ? [data.bannerImage] : []).join("\n"),
        price: data.price?.toString() || "",
        originalPrice: data.originalPrice?.toString() || "",
        discount: data.discount || "",
      });
      if (data.bannerImage) setPreview(data.bannerImage);
      setNotice(data.sourceNotice ? `${data.sourceNotice} Please review all populated fields.` : "Product details were filled from ScrapingDog. Please review before saving.");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not autofill this product");
    } finally {
      setAiLoading(false);
    }
  }

  function openEdit(product: Product) {
    setEditing(product);
    const images = product.bannerImages?.length ? product.bannerImages : [product.bannerImage].filter(Boolean);
    setForm({ title: product.title, description: product.description, affiliateUrl: product.affiliateUrl, originalUrl: product.originalUrl || "", bannerImage: images[0] || "", bannerImages: images.slice(1).join("\n"), platform: product.platform, category: product.category, gender: product.gender || "", price: product.price?.toString() || "", originalPrice: product.originalPrice?.toString() || "", discount: product.discount || "", status: product.status, featured: product.featured });
    setFiles([]); setPreview(product.bannerImage); setModal(true);
  }

  function selectFiles(selected: FileList | null) {
    const selectedFiles = Array.from(selected || []).slice(0, 10);
    setFiles(selectedFiles);
    setPreview(selectedFiles[0] ? URL.createObjectURL(selectedFiles[0]) : "");
  }

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();
    setNotice("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if ((key === "price" || key === "originalPrice" || key === "discount") && !String(value).trim()) return;
        if (key === "bannerImages") {
          const extraImages = String(value).split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
          body.set("bannerImages", JSON.stringify(extraImages));
        } else {
          body.set(key, String(value));
        }
      });
      files.forEach((file) => body.append("images", file));
      await api(editing ? `/products/${editing._id}` : "/products", { method: editing ? "PUT" : "POST", body });
      setNotice(editing ? "Product updated successfully" : "Product created successfully");
      setModal(false); await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Save failed"); }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    try {
      await api(`/products/${product._id}`, { method: "DELETE" });
      setNotice("Product deleted successfully"); await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Delete failed"); }
  }

  async function runBulkUpdate() {
    if (!selectedIds.length) return;
    if (!bulkStatus && !bulkFeatured && !bulkApproval && !bulkGender) {
      setNotice("Choose at least one bulk update");
      return;
    }
    try {
      const body: Record<string, unknown> = { ids: selectedIds };
      if (bulkStatus) body.status = bulkStatus;
      if (bulkFeatured) body.featured = bulkFeatured === "featured";
      if (bulkGender) body.gender = bulkGender;
      if (bulkApproval) body.approvalStatus = bulkApproval;
      await api("/products/bulk/update", { method: "PATCH", body: JSON.stringify(body) });
      setNotice(`${selectedIds.length} products updated`);
      setSelectedIds([]);
      setBulkStatus("");
      setBulkFeatured("");
      setBulkApproval("");
      setBulkGender("");
      await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Bulk update failed"); }
  }

  async function runBulkDelete() {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected products?`)) return;
    try {
      await api("/products/bulk/delete", { method: "DELETE", body: JSON.stringify({ ids: selectedIds }) });
      setNotice(`${selectedIds.length} products deleted`);
      setSelectedIds([]);
      await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Bulk delete failed"); }
  }

  async function approveProduct(product: Product) {
    try {
      await api(`/products/${product._id}/approve`, { method: "PATCH" });
      setNotice("Product approved and published");
      await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Approval failed"); }
  }

  async function rejectProduct(product: Product) {
    const reason = window.prompt("Reason for rejection:");
    if (!reason) return;
    try {
      await api(`/products/${product._id}/reject`, { method: "PATCH", body: JSON.stringify({ reason }) });
      setNotice("Product rejected");
      await loadData();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Rejection failed"); }
  }

  if (!token) return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4">
      <form onSubmit={login} className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-xl font-black text-white">R</div>
        <h1 className="mt-5 text-3xl font-black text-slate-950">Welcome back</h1><p className="mt-2 text-sm text-slate-500">Sign in to manage referral links.</p>
        {loginError && <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{loginError}</div>}
        <label className="mt-6 block text-sm font-bold text-slate-700">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
        <label className="mt-4 block text-sm font-bold text-slate-700">Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
        <button className="mt-6 h-12 w-full rounded-xl bg-indigo-600 font-bold text-white hover:bg-indigo-700">Sign in</button>
      </form>
    </main>
  );

  return (
    <main className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-slate-950 p-5 text-white lg:flex">
        <div className="flex items-center gap-2 text-xl font-black"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-pink-500 to-violet-600">A</span>AOSctrl</div>
        <nav className="mt-10 space-y-2">
          <Link href="/admin" className="flex h-11 w-full items-center gap-3 rounded-xl bg-white/10 px-3 text-sm font-bold"><BarChart3 className="h-4 w-4" /> Dashboard</Link>
          <Link href="/admin/users" className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-300 hover:bg-white/5"><Boxes className="h-4 w-4" /> Users & Roles</Link>
          <Link href="/admin/profile" className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-300 hover:bg-white/5"><ExternalLink className="h-4 w-4" /> My Profile</Link>
        </nav>
        <button onClick={logout} className="mt-auto flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-400 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Sign out</button>
      </aside>
      <nav className="flex overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <Link href="/admin" className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 text-sm font-bold text-white">Dashboard</Link>
        <Link href="/admin/users" className="shrink-0 px-3 py-2 text-sm font-bold text-slate-600">Users</Link>
        <Link href="/admin/profile" className="shrink-0 px-3 py-2 text-sm font-bold text-slate-600">Profile</Link>
      </nav>
      <div className="lg:pl-64">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <h1 className="font-black text-slate-950">Dashboard</h1>
          <div className="flex items-center gap-2">
            {role === "super_admin" && <button type="button" onClick={toggleContributorScraping} disabled={scrapingSaving} className="h-9 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-bold text-violet-700 disabled:opacity-60">{scrapingSaving ? "Updating..." : contributorScrapingEnabled ? "Disable contributor scraping" : "Enable contributor scraping"}</button>}
            <button onClick={logout} className="lg:hidden"><LogOut className="h-5 w-5" /></button>
          </div>
        </header>
        <div className="p-4 sm:p-8">
          {notice && <div className="mb-5 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700"><span>{notice}</span><button onClick={() => setNotice("")}><X className="h-4 w-4" /></button></div>}
          <section className="grid gap-4 sm:grid-cols-3">
            {[{ label: "Total products", value: analytics?.total ?? 0, icon: Boxes }, { label: "Active links", value: analytics?.active ?? 0, icon: ExternalLink }, { label: "Featured", value: analytics?.featured ?? 0, icon: BarChart3 }].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-bold text-slate-500">{stat.label}</span><stat.icon className="h-5 w-5 text-indigo-500" /></div><div className="mt-3 text-3xl font-black">{stat.value}</div></div>
            ))}
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="relative w-full max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-400" /></div>
                <button onClick={openCreate} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"><Plus className="h-4 w-4" /> Add product</button>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">All categories</option>{filterOptions.categories.map((item) => <option key={item}>{item}</option>)}</select>
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
                <select value={approvalFilter} onChange={(e) => { setApprovalFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">All approvals</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
                <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-bold"><input type="checkbox" checked={featuredFilter} onChange={(e) => { setFeaturedFilter(e.target.checked); setPage(1); }} className="accent-indigo-600" />Featured only</label>
                <input value={addedByFilter} onChange={(e) => { setAddedByFilter(e.target.value); setPage(1); }} placeholder="Added by name or email" className="h-10 rounded-lg border border-slate-200 px-3 text-sm" />
                <input type="date" value={dateFromFilter} onChange={(e) => { setDateFromFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 px-3 text-sm" />
                <input type="date" value={dateToFilter} onChange={(e) => { setDateToFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 px-3 text-sm" />
                <button onClick={() => { setCategoryFilter(""); setStatusFilter(""); setApprovalFilter(""); setFeaturedFilter(false); setSelectedPlatforms([]); setAddedByFilter(""); setDateFromFilter(""); setDateToFilter(""); setSearch(""); setCustomConditions([]); setActiveCustomFilters(null); setPage(1); }} className="h-10 rounded-lg border border-slate-200 text-sm font-bold text-slate-500">Clear filters</button>
              </div>
              <div className="mt-3">
                <p className="mb-2 text-xs font-bold uppercase text-slate-500">Platforms</p>
                <div className="flex flex-wrap gap-2">
                  {filterOptions.platforms.map((item) => {
                    const checked = selectedPlatforms.includes(item);
                    return <label key={item} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold ${checked ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"}`}><input type="checkbox" checked={checked} onChange={(e) => { setSelectedPlatforms((current) => e.target.checked ? [...current, item] : current.filter((value) => value !== item)); setPage(1); }} className="sr-only" />{item}</label>;
                  })}
                </div>
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><h3 className="text-sm font-black text-indigo-800">Custom filter</h3><p className="text-xs text-indigo-600">Use =, !=, or contains. Contains supports `%text%` LIKE patterns.</p></div>
                    <div className="flex items-center gap-2">
                      <select value={customLogic} onChange={(e) => setCustomLogic(e.target.value as "and" | "or")} className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-bold"><option value="and">AND</option><option value="or">OR</option></select>
                      <button type="button" onClick={() => setCustomConditions((current) => [...current, { field: "title", operator: "contains", value: "" }])} className="h-9 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-bold text-indigo-700">Add condition</button>
                    </div>
                  </div>
                  {customConditions.map((condition, index) => (
                    <div key={index} className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_1fr_36px]">
                      <select value={condition.field} onChange={(e) => updateCustomCondition(index, { field: e.target.value })} className="h-9 rounded-lg border border-indigo-200 bg-white px-2 text-xs font-bold">
                        <option value="title">Title</option><option value="description">Description</option><option value="platform">Platform</option><option value="category">Category</option><option value="gender">Gender</option><option value="status">Status</option><option value="approvalStatus">Approval status</option><option value="featured">Featured</option><option value="price">Price</option><option value="originalPrice">MRP</option><option value="discount">Discount</option>
                      </select>
                      <select value={condition.operator} onChange={(e) => updateCustomCondition(index, { operator: e.target.value as CustomCondition["operator"] })} className="h-9 rounded-lg border border-indigo-200 bg-white px-2 text-xs font-bold"><option value="eq">=</option><option value="neq">!=</option><option value="contains">Contains / LIKE</option></select>
                      <input value={condition.value} onChange={(e) => updateCustomCondition(index, { value: e.target.value })} placeholder={condition.operator === "contains" ? "%sometext%" : "Value"} className="h-9 rounded-lg border border-indigo-200 px-3 text-xs" />
                      <button type="button" onClick={() => setCustomConditions((current) => current.filter((_, conditionIndex) => conditionIndex !== index))} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-red-50"><X className="h-4 w-4" /></button>
                    </div>
                  ))}
                  {customConditions.length > 0 && <div className="mt-3 flex gap-2"><button type="button" onClick={applyCustomFilters} className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-bold text-white">Apply custom filter</button><button type="button" onClick={() => { setCustomConditions([]); setActiveCustomFilters(null); setPage(1); }} className="h-9 rounded-lg border border-indigo-200 bg-white px-4 text-xs font-bold text-indigo-700">Clear custom filter</button></div>}
                </div>
              </div>
            </div>
            {selectedIds.length > 0 && (
              <div className="flex flex-col gap-2 border-b border-indigo-100 bg-indigo-50/70 p-3 md:flex-row md:items-center">
                <span className="text-sm font-black text-indigo-700">{selectedIds.length} selected</span>
                <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)} className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-bold">
                  <option value="">Set status</option><option value="active">Active</option><option value="inactive">Inactive</option>
                </select>
                <select value={bulkFeatured} onChange={(e) => setBulkFeatured(e.target.value)} className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-bold">
                  <option value="">Set featured</option><option value="featured">Featured</option><option value="not-featured">Not featured</option>
                </select>
                <select value={bulkApproval} onChange={(e) => setBulkApproval(e.target.value)} className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-bold">
                  <option value="">Set approval</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
                </select>
                <select value={bulkGender} onChange={(e) => setBulkGender(e.target.value)} className="h-9 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-bold">
                  <option value="">Set gender</option><option value="Men">Men</option><option value="Women">Women</option><option value="Unisex">Unisex</option>
                </select>
                <button type="button" onClick={runBulkUpdate} className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-bold text-white">Apply updates</button>
                <button type="button" onClick={runBulkDelete} className="h-9 rounded-lg border border-red-200 bg-white px-4 text-xs font-bold text-red-600">Delete selected</button>
              </div>
            )}
            {loading ? <div className="p-10 text-center text-sm text-slate-500">Loading...</div> : products.length === 0 ? <div className="p-12 text-center text-slate-500">No products found</div> :
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all products" checked={products.length > 0 && products.every((product) => selectedIds.includes(product._id))} onChange={(e) => setSelectedIds(e.target.checked ? [...new Set([...selectedIds, ...products.map((product) => product._id)])] : selectedIds.filter((id) => !products.some((product) => product._id === id)))} className="accent-indigo-600" /></th>
                      <th className="px-4 py-3">Product</th><th className="px-4 py-3">Platform</th><th className="px-4 py-3">Added by</th><th className="px-4 py-3">Added on</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>{products.map((product) => (
                    <tr key={product._id} className={`border-t border-slate-100 ${selectedIds.includes(product._id) ? "bg-indigo-50/40" : ""}`}>
                      <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${product.title}`} checked={selectedIds.includes(product._id)} onChange={(e) => setSelectedIds((current) => e.target.checked ? [...current, product._id] : current.filter((id) => id !== product._id))} className="accent-indigo-600" /></td>
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={product.bannerImage} alt="" className="h-11 w-14 rounded-lg object-cover" /><div><div className="font-bold text-slate-900">{product.title}</div><div className="text-xs text-slate-400">{product.category}</div></div></div></td>
                      <td className="px-4 py-3 text-slate-600">{product.platform}</td>
                      <td className="px-4 py-3"><div className="text-xs font-bold text-slate-700">{typeof product.submittedBy === "object" ? product.submittedBy.name : "Seed / Admin"}</div><div className="text-[11px] text-slate-400">{typeof product.submittedBy === "object" ? product.submittedBy.email : ""}</div></td>
                      <td className="px-4 py-3 text-xs text-slate-500">{new Date(product.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${product.approvalStatus === "pending" ? "bg-amber-100 text-amber-700" : product.approvalStatus === "rejected" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>{product.approvalStatus || product.status}</span></td>
                      <td className="px-4 py-3"><div className="flex justify-end gap-1">{product.approvalStatus === "pending" && <button onClick={() => approveProduct(product)} className="h-8 rounded-lg bg-emerald-50 px-2 text-xs font-bold text-emerald-700">Approve</button>}{product.approvalStatus === "pending" && <button onClick={() => rejectProduct(product)} className="h-8 rounded-lg bg-red-50 px-2 text-xs font-bold text-red-700">Reject</button>}<button onClick={() => openEdit(product)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button><button onClick={() => deleteProduct(product)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>}
            {pagination && <div className="border-t border-slate-200 px-4"><CompactPagination page={page} pages={pagination.pages} onPageChange={setPage} align="right" /></div>}
          </section>
        </div>
      </div>

      {modal && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4"><form onSubmit={saveProduct} className="my-2 max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-black">{editing ? "Edit product" : "Add product"}</h2><button type="button" onClick={() => setModal(false)}><X className="h-5 w-5" /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-bold sm:col-span-2">Title<input required minLength={2} maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="text-sm font-bold sm:col-span-2">Description<textarea required minLength={10} maxLength={5000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
          <div className="text-sm font-bold sm:col-span-2">
            <label>Affiliate URL</label>
            <input required type="url" value={form.affiliateUrl} onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" />
          </div>
          <div className="text-sm font-bold">
            <label htmlFor="original-url">Original URL</label>
            <div className="mt-1.5 flex gap-2">
              <input id="original-url" type="url" value={form.originalUrl} onChange={(e) => setForm({ ...form, originalUrl: e.target.value })} className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 px-3" />
              <button
                type="button"
                disabled={aiLoading || (role === "contributor" && !contributorScrapingEnabled)}
                onClick={() => void autofillFromUrl()}
                title={role === "contributor" && !contributorScrapingEnabled ? "Product scraping is disabled by the super admin" : "Fill product details from Myntra or Amazon"}
                aria-label="Fill product details from Myntra or Amazon"
                className="z-10 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg bg-violet-600 text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles className={`h-5 w-5 ${aiLoading ? "animate-pulse" : ""}`} />
              </button>
            </div>
          </div>
          <label className="text-sm font-bold">Platform<select required value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="">Select platform</option>{form.platform && !platformOptions.includes(form.platform) && <option value={form.platform}>{form.platform} (current)</option>}{platformOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="text-sm font-bold">Category<select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="">Select category</option>{form.category && !categoryOptions.includes(form.category) && <option value={form.category}>{form.category} (current)</option>}{categoryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="text-sm font-bold">Gender<select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="">No gender</option><option value="Men">Men</option><option value="Women">Women</option><option value="Unisex">Unisex</option></select></label>
          <label className="text-sm font-bold">Price<input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="text-sm font-bold">MRP<input type="number" min="0" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="text-sm font-bold">Discount<input value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="text-sm font-bold">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured product</label>
          <div className="sm:col-span-2">
            <label className="text-sm font-bold">Primary banner image URL <span className="font-normal text-slate-400">(preferred)</span></label>
            <input type="url" value={form.bannerImage} onChange={(e) => { setForm({ ...form, bannerImage: e.target.value }); setPreview(e.target.value); setFiles([]); }} placeholder="https://m.media-amazon.com/images/I/..." className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" />
            <label className="mt-3 block text-sm font-bold">Additional image URLs <span className="font-normal text-slate-400">(one per line)</span></label>
            <textarea rows={3} value={form.bannerImages} onChange={(e) => setForm({ ...form, bannerImages: e.target.value })} placeholder={"https://example.com/image-1.jpg\nhttps://example.com/image-2.jpg"} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2" />
            <label className="mt-3 block text-sm font-bold">Optional local uploads</label>
            <label className="mt-1.5 flex h-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50">
              {preview ? <img src={preview} alt="Preview" className="h-full w-full object-cover" /> : <span className="flex items-center gap-2 text-sm text-slate-500"><Upload className="h-4 w-4" /> Upload up to 10 images (optional)</span>}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => selectFiles(e.target.files)} className="hidden" />
            </label>
            {files.length > 0 && <p className="mt-2 text-xs font-bold text-indigo-600">{files.length} local image(s) selected</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="h-11 rounded-lg border border-slate-200 px-4 text-sm font-bold">Cancel</button><button className="h-11 rounded-lg bg-indigo-600 px-5 text-sm font-bold text-white">{editing ? "Save changes" : "Create product"}</button></div>
      </form></div>}
      {aiError && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-violet-100 text-violet-600"><Sparkles className="h-6 w-6" /></div>
            <h2 className="mt-4 text-lg font-black text-slate-950">Could not fill this product</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{aiError}</p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button type="button" onClick={() => setAiError("")} className="h-11 flex-1 rounded-lg border border-slate-200 text-sm font-bold">Enter manually</button>
              <button type="button" disabled={aiLoading} onClick={autofillFromUrl} className="h-11 flex-1 rounded-lg bg-violet-600 text-sm font-bold text-white disabled:opacity-60">Try again</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
