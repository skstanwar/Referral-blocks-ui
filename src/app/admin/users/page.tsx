"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Pagination } from "@/lib/types";
import type { AdminUser } from "@/components/AdminAdditions";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>();
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "contributor", pincode: "", majorPlatforms: "" });

  async function load() {
    try {
      const data = await api<{ items: AdminUser[]; pagination: Pagination }>("/users");
      setUsers(data.items);
      setPagination(data.pagination);
    } catch (err) { setNotice(err instanceof Error ? err.message : "Could not load users"); }
  }

  useEffect(() => { load(); }, []);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api("/users", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          majorPlatforms: form.majorPlatforms.split(",").map((item) => item.trim()).filter(Boolean),
        }),
      });
      setModal(false);
      setForm({ name: "", email: "", password: "", role: "contributor", pincode: "", majorPlatforms: "" });
      setNotice("User created successfully");
      await load();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Could not create user"); }
  }

  async function changeRole(user: AdminUser, role: string) {
    try {
      await api(`/users/${user._id}`, { method: "PATCH", body: JSON.stringify({ role }) });
      setNotice("Role updated");
      await load();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Could not update role"); }
  }

  async function removeUser(user: AdminUser) {
    if (!window.confirm(`Delete ${user.name}?`)) return;
    try {
      await api(`/users/${user._id}`, { method: "DELETE" });
      setNotice("User deleted");
      await load();
    } catch (err) { setNotice(err instanceof Error ? err.message : "Could not delete user"); }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-4"><div><h1 className="text-xl font-black">Users & Roles</h1><p className="text-sm text-slate-500">{pagination?.total ?? 0} accounts</p></div><button onClick={() => setModal(true)} className="flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add user</button></div>
          {notice && <div className="border-b border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700">{notice}</div>}
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Platforms</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody>{users.map((user) => <tr key={user._id} className="border-t border-slate-100"><td className="px-4 py-3"><div className="font-bold">{user.name}</div><div className="text-xs text-slate-400">{user.email}</div></td><td className="px-4 py-3"><select value={user.role} onChange={(e) => changeRole(user, e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2"><option value="contributor">Contributor</option><option value="approver">Approver</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></td><td className="px-4 py-3 text-slate-600">{user.majorPlatforms?.join(", ") || "-"}</td><td className="px-4 py-3 text-right"><button onClick={() => removeUser(user)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td></tr>)}</tbody></table></div>
        </div>
      </div>
      {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4"><form onSubmit={createUser} className="w-full max-w-lg rounded-2xl bg-white p-6"><h2 className="text-xl font-black">Add user</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Password<input required minLength={10} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3"><option value="contributor">Contributor</option><option value="approver">Approver</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></label><label className="text-sm font-bold">Pincode<input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold sm:col-span-2">Major platforms<input value={form.majorPlatforms} onChange={(e) => setForm({ ...form, majorPlatforms: e.target.value })} placeholder="Amazon, Myntra" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label></div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-bold">Cancel</button><button className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white">Create user</button></div></form></div>}
    </main>
  );
}
