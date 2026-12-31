"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { api, getCurrentUser } from "@/lib/api";
import type { Pagination } from "@/lib/types";
import type { AdminUser } from "@/components/AdminAdditions";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>();
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "contributor", pincode: "", majorPlatforms: "" });
  const [currentRole, setCurrentRole] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [groups, setGroups] = useState<Record<string, Record<string, boolean>>>({});
  const [savingPermission, setSavingPermission] = useState("");

  const permissionLabels: Record<string, string> = {
    web_scraping: "Web Scraping",
    add_product_url: "Add New URL",
    update_product: "Update Product",
    delete_product: "Delete Product",
    approve_product: "Approve / Reject Product",
    manage_users: "Manage Users",
    manage_roles: "Manage Roles",
    view_analytics: "View Analytics",
    manage_permission_groups: "Manage Permission Groups",
  };

  async function load() {
    try {
      const data = await api<{ items: AdminUser[]; pagination: Pagination }>("/users");
      setUsers(data.items);
      setPagination(data.pagination);
      const me = await getCurrentUser<{ role: string }>();
      setCurrentRole(me.role);
      if (me.role === "super_admin") {
        const permissionData = await api<{ permissions: string[]; groups: Record<string, Record<string, boolean>> }>("/settings/permissions");
        setPermissions(permissionData.permissions);
        setGroups(permissionData.groups);
      }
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

  async function saveGroup(role: string, permission: string, enabled: boolean) {
    setSavingPermission(`${role}:${permission}`);
    try {
      const next = { ...groups[role], [permission]: enabled };
      const result = await api<Record<string, Record<string, boolean>>>(`/settings/permissions/${role}`, {
        method: "PATCH",
        body: JSON.stringify(next),
      });
      setGroups(result);
      setNotice(`${role} permission updated`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not update permission group");
    } finally {
      setSavingPermission("");
    }
  }

  async function saveUserOverride(user: AdminUser, permission: string, value: string) {
    const overrides = { ...(user.permissionOverrides || {}) };
    overrides[permission] = value === "inherit" ? null : value === "allow";
    setSavingPermission(`${user._id}:${permission}`);
    try {
      await api(`/users/${user._id}`, {
        method: "PATCH",
        body: JSON.stringify({ permissionOverrides: overrides }),
      });
      setNotice(`${user.name} permission updated`);
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not update user permission");
    } finally {
      setSavingPermission("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-4"><div><h1 className="text-xl font-black">Users & Roles</h1><p className="text-sm text-slate-500">{pagination?.total ?? 0} accounts</p></div><button onClick={() => setModal(true)} className="flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add user</button></div>
          {notice && <div className="border-b border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700">{notice}</div>}
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Platforms</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody>{users.map((user) => <tr key={user._id} className="border-t border-slate-100"><td className="px-4 py-3"><div className="font-bold">{user.name}</div><div className="text-xs text-slate-400">{user.email}</div></td><td className="px-4 py-3"><select value={user.role} onChange={(e) => changeRole(user, e.target.value)} className="h-9 rounded-lg border border-slate-200 px-2"><option value="customer">Customer</option><option value="contributor">Contributor</option><option value="approver">Approver</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></td><td className="px-4 py-3 text-slate-600">{user.majorPlatforms?.join(", ") || "-"}</td><td className="px-4 py-3 text-right"><button onClick={() => removeUser(user)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td></tr>)}</tbody></table></div>
        </div>
        {currentRole === "super_admin" && permissions.length > 0 && (
          <>
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-black">Permission Groups</h2>
              <p className="mt-1 text-sm text-slate-500">Defaults applied to every user in each role.</p>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {["super_admin", "admin", "approver", "contributor", "customer"].map((role) => (
                  <div key={role} className="rounded-xl border border-slate-200 p-4">
                    <h3 className="font-black capitalize">{role.replace("_", " ")}</h3>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {permissions.map((permission) => (
                        <label key={permission} className="flex items-center gap-2 text-xs font-bold text-slate-600">
                          <input type="checkbox" checked={groups[role]?.[permission] === true} disabled={role === "super_admin" || savingPermission === `${role}:${permission}`} onChange={(e) => saveGroup(role, permission, e.target.checked)} className="accent-indigo-600" />
                          {permissionLabels[permission] || permission}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 p-4"><h2 className="text-lg font-black">All User Permissions</h2><p className="text-sm text-slate-500">Inherit uses the role group. Allow or Deny overrides the role group for this user.</p></div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 uppercase text-slate-500"><tr><th className="sticky left-0 z-10 bg-slate-50 px-3 py-3">User</th><th className="px-3 py-3">Role</th>{permissions.map((permission) => <th key={permission} className="min-w-32 px-3 py-3">{permissionLabels[permission] || permission}</th>)}</tr></thead>
                  <tbody>{users.map((user) => <tr key={user._id} className="border-t border-slate-100"><td className="sticky left-0 z-10 bg-white px-3 py-3 font-bold">{user.name}</td><td className="px-3 py-3 capitalize">{user.role.replace("_", " ")}</td>{permissions.map((permission) => {
                    const override = user.permissionOverrides?.[permission];
                    const value = override === null || override === undefined ? "inherit" : override ? "allow" : "deny";
                    return <td key={permission} className="px-3 py-2"><select value={value} disabled={user.role === "super_admin" || savingPermission === `${user._id}:${permission}`} onChange={(e) => saveUserOverride(user, permission, e.target.value)} className="h-8 rounded border border-slate-200 px-1"><option value="inherit">Inherit</option><option value="allow">Allow</option><option value="deny">Deny</option></select></td>;
                  })}</tr>)}</tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
      {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4"><form onSubmit={createUser} className="w-full max-w-lg rounded-2xl bg-white p-6"><h2 className="text-xl font-black">Add user</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Password<input required minLength={10} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3"><option value="customer">Customer</option><option value="contributor">Contributor</option><option value="approver">Approver</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></label><label className="text-sm font-bold">Pincode<input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm font-bold sm:col-span-2">Major platforms<input value={form.majorPlatforms} onChange={(e) => setForm({ ...form, majorPlatforms: e.target.value })} placeholder="Amazon, Myntra" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label></div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-bold">Cancel</button><button className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white">Create user</button></div></form></div>}
    </main>
  );
}
