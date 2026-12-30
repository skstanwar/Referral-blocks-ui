"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { api } from "@/lib/api";
import { getCurrentUser } from "@/lib/api";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [pincode, setPincode] = useState("");
  const [platforms, setPlatforms] = useState("");
  const [role, setRole] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getCurrentUser<any>().then((user) => {
      setName(user.name || "");
      setPincode(user.pincode || "");
      setPlatforms((user.majorPlatforms || []).join(", "));
      setRole(user.role || "");
    }).catch(() => setNotice("Please sign in again"));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api("/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          pincode,
          majorPlatforms: platforms.split(",").map((item) => item.trim()).filter(Boolean),
        }),
      });
      setNotice("Profile updated successfully");
    } catch (err) { setNotice(err instanceof Error ? err.message : "Could not update profile"); }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-2xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
        <form onSubmit={save} className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between"><div><h1 className="text-2xl font-black">My profile</h1><p className="mt-1 text-sm text-slate-500">Update your account information.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{role}</span></div>
          {notice && <div className="mt-5 rounded-lg bg-indigo-50 p-3 text-sm font-bold text-indigo-700">{notice}</div>}
          <label className="mt-6 block text-sm font-bold">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="mt-4 block text-sm font-bold">Pincode<input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="mt-4 block text-sm font-bold">Major platforms<input value={platforms} onChange={(e) => setPlatforms(e.target.value)} placeholder="Amazon, Myntra, Flipkart" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /><span className="mt-1 block text-xs font-normal text-slate-400">Separate platform names with commas.</span></label>
          <button className="mt-6 flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-bold text-white"><Check className="h-4 w-4" /> Save profile</button>
        </form>
      </div>
    </main>
  );
}
