"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, LogOut, Package } from "lucide-react";
import Header from "@/components/Header";
import { api, clearCurrentUserCache, getCurrentUser } from "@/lib/api";

type UserInfo = { id: string; name: string; email: string; role: string; pincode?: string; majorPlatforms?: string[] };

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [token, setToken] = useState("");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pincode, setPincode] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCurrentUser<UserInfo>()
      .then((me) => { setToken("cookie"); setUser(me); setName(me.name || ""); setPincode(me.pincode || ""); })
      .catch(() => { setToken(""); setUser(null); });
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true); setNotice("");
    try {
      const data = await api<{ token: string; user: UserInfo }>(mode === "signup" ? "/auth/signup" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(mode === "signup" ? { name, email, password, pincode } : { email, password }),
      });
      setToken(data.token); setUser(data.user); setName(data.user.name);
    } catch (err) { setNotice(err instanceof Error ? err.message : "Unable to continue"); }
    finally { setLoading(false); }
  }

  async function updateProfile(event: React.FormEvent) {
    event.preventDefault();
    try {
      const updated = await api<UserInfo>("/users/me/profile", { method: "PATCH", body: JSON.stringify({ name, pincode, majorPlatforms: user?.majorPlatforms || [] }) });
      setUser(updated); setNotice("Profile updated successfully");
    } catch (err) { setNotice(err instanceof Error ? err.message : "Profile update failed"); }
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    clearCurrentUserCache();
    setToken(""); setUser(null);
  }

  if (token && user) {
    const partner = ["super_admin", "admin", "approver", "contributor"].includes(user.role);
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,rgba(236,72,153,.10),transparent_22rem),radial-gradient(circle_at_90%_20%,rgba(124,58,237,.11),transparent_24rem),#fbfaff]">
        <Header />
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <h1 className="text-2xl font-black">My Account</h1>
          {notice && <div className="mt-4 rounded-lg bg-pink-50 px-4 py-3 text-sm font-bold text-pink-700">{notice}</div>}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/wishlist" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 font-bold shadow-sm"><Heart className="h-5 w-5 text-pink-600" /> My Wishlist</Link>
            {partner && <Link href="/admin" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 font-bold shadow-sm"><Package className="h-5 w-5 text-indigo-600" /> Partner Dashboard</Link>}
          </div>
          <form onSubmit={updateProfile} className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-black">Profile details</h2>
            <label className="mt-4 block text-sm font-bold">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="mt-4 block text-sm font-bold">Email<input value={user.email} disabled className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-500" /></label>
            <label className="mt-4 block text-sm font-bold">Pincode<input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <div className="mt-6 flex gap-3"><button className="h-11 rounded-lg bg-pink-600 px-5 text-sm font-bold text-white">Save changes</button><button type="button" onClick={logout} className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-bold"><LogOut className="h-4 w-4" /> Logout</button></div>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,rgba(236,72,153,.10),transparent_22rem),radial-gradient(circle_at_90%_20%,rgba(124,58,237,.11),transparent_24rem),#fbfaff]">
      <Header />
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-5xl place-items-center px-4 py-8">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-violet-100 bg-white/90 p-6 shadow-[0_24px_60px_rgba(124,58,237,.14)] backdrop-blur-xl">
          <h1 className="text-2xl font-black">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-slate-500">{mode === "login" ? "Login to save and manage your wishlist." :           "Join AOSctrl and save your favorite deals."}</p>
          {notice && <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{notice}</div>}
          {mode === "signup" && <label className="mt-5 block text-sm font-bold">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>}
          <label className="mt-5 block text-sm font-bold">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          {mode === "signup" && <label className="mt-4 block text-sm font-bold">Pincode<input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>}
          <label className="mt-4 block text-sm font-bold">Password<input required type="password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <button disabled={loading} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-pink-600 font-bold text-white disabled:opacity-60">{loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}<ArrowRight className="h-4 w-4" /></button>
          <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setNotice(""); }} className="mt-4 w-full text-center text-sm font-bold text-pink-600">{mode === "login" ? "New here? Create an account" : "Already have an account? Login"}</button>
          <Link href="/" className="mt-4 block text-center text-sm text-slate-500">Continue as guest</Link>
        </form>
      </div>
    </main>
  );
}
