"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, LogOut, MapPin, Package, Ruler, UserRound } from "lucide-react";
import Header from "@/components/Header";
import { api, clearCurrentUserCache, getCurrentUser } from "@/lib/api";

type Address = {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
};

type Measurements = {
  chest?: number;
  waist?: number;
  hips?: number;
  shoulder?: number;
  sleeveLength?: number;
  shirtLength?: number;
  pantLength?: number;
  inseam?: number;
  neck?: number;
  unit: "cm" | "inch";
};

type UserInfo = {
  id: string;
  name: string;
  gender?: "male" | "female" | "other" | "prefer_not_to_say";
  phone?: string;
  email: string;
  role: string;
  pincode?: string;
  majorPlatforms?: string[];
  addresses?: Address[];
  measurements?: Measurements;
};

const emptyAddress = (name = "", phone = "", pincode = ""): Address => ({
  label: "Home",
  fullName: name,
  phone,
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode,
  country: "India",
  isDefault: false,
});

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [token, setToken] = useState("");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pincode, setPincode] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other" | "prefer_not_to_say">("prefer_not_to_say");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [measurements, setMeasurements] = useState<Measurements>({ unit: "cm" });
  const [activeSection, setActiveSection] = useState<"overview" | "profile" | "addresses" | "measurements">("overview");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCurrentUser<UserInfo>()
      .then((me) => {
        setToken("cookie");
        setUser(me);
        setName(me.name || "");
        setPincode(me.pincode || "");
        setGender(me.gender || "prefer_not_to_say");
        setPhone(me.phone || "");
        setAddresses(me.addresses || []);
        setMeasurements(me.measurements || { unit: "cm" });
      })
      .catch(() => {
        setToken("");
        setUser(null);
      });
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setNotice("");
    try {
      const data = await api<{ token: string; user: UserInfo }>(
        mode === "signup" ? "/auth/signup" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(
            mode === "signup"
              ? { name, gender, phone, email, password, pincode }
              : { email, password }
          ),
        }
      );
      clearCurrentUserCache();
      setToken(data.token);
      setUser(data.user);
      setName(data.user.name);
      getCurrentUser<UserInfo>(true)
        .then((me) => {
          setGender(me.gender || "prefer_not_to_say");
          setPhone(me.phone || "");
          setPincode(me.pincode || "");
          setAddresses(me.addresses || []);
          setMeasurements(me.measurements || { unit: "cm" });
        })
        .catch(() => undefined);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Unable to continue");
    } finally {
      setLoading(false);
    }
  }

  async function updateProfile(event: React.FormEvent) {
    event.preventDefault();
    try {
      const updated = await api<UserInfo>("/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, gender, phone, pincode, majorPlatforms: user?.majorPlatforms || [] }),
      });
      clearCurrentUserCache();
      setUser(updated);
      setNotice("Profile updated successfully");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Profile update failed");
    }
  }

  async function saveAddresses() {
    try {
      const result = await api<{ addresses: Address[] }>("/users/me/addresses", {
        method: "PUT",
        body: JSON.stringify({ addresses }),
      });
      setAddresses(result.addresses);
      setNotice("Addresses updated successfully");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Address update failed");
    }
  }

  async function saveMeasurements() {
    try {
      const result = await api<{ measurements: Measurements }>("/users/me/measurements", {
        method: "PATCH",
        body: JSON.stringify(measurements),
      });
      setMeasurements(result.measurements);
      setNotice("Measurements updated successfully");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Measurement update failed");
    }
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    clearCurrentUserCache();
    setToken("");
    setUser(null);
  }

  if (token && user) {
    const partner = ["super_admin", "admin", "approver", "contributor"].includes(user.role);
    const navItems = [
      { key: "overview" as const, label: "Overview", icon: Heart },
      { key: "profile" as const, label: "Profile", icon: UserRound },
      { key: "addresses" as const, label: "Saved addresses", icon: MapPin },
      { key: "measurements" as const, label: "Dress measurements", icon: Ruler },
    ];

    return (
      <main className="account-page min-h-screen bg-[#f5f5f6]">
        <Header />
        <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
          <div className="mb-5">
            <p className="text-xs text-slate-400">Account</p>
            <h1 className="mt-1 text-[22px] font-black text-slate-950">{name || "My Account"}</h1>
          </div>
          {notice && (
            <div className="mb-4 rounded-sm border border-pink-100 bg-pink-50 px-4 py-3 text-xs font-bold text-pink-700">
              {notice}
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="h-fit rounded-sm border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-pink-500 to-violet-600 text-base font-black text-white">
                  {name?.charAt(0).toUpperCase() || "U"}
                </div>
                <p className="mt-3 text-sm font-black text-slate-900">{name}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">{user.email}</p>
              </div>
              <nav className="p-2 text-sm">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveSection(item.key)}
                      className={`mb-1 flex h-11 w-full items-center gap-3 rounded-sm px-3 text-left ${
                        activeSection === item.key
                          ? "border-l-2 border-pink-500 bg-pink-50 font-black text-pink-600"
                          : "font-bold text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
                <Link href="/wishlist" className="mb-1 flex h-11 items-center gap-3 rounded-sm px-3 font-bold text-slate-600 hover:bg-slate-50">
                  <Heart className="h-4 w-4" /> Wishlist
                </Link>
                {partner && (
                  <Link href="/admin" className="mb-1 flex h-11 items-center gap-3 rounded-sm px-3 font-bold text-slate-600 hover:bg-slate-50">
                    <Package className="h-4 w-4" /> Partner dashboard
                  </Link>
                )}
                <button type="button" onClick={logout} className="flex h-11 w-full items-center gap-3 rounded-sm px-3 font-bold text-slate-500 hover:bg-slate-50">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </nav>
            </aside>

            <div className="min-w-0">
              {activeSection === "overview" && (
                <section className="grid gap-4 sm:grid-cols-2">
                  <button type="button" onClick={() => setActiveSection("profile")} className="rounded-sm border border-slate-200 bg-white p-5 text-left shadow-sm">
                    <UserRound className="h-5 w-5 text-pink-600" />
                    <h2 className="mt-3 text-sm font-black">Profile information</h2>
                    <p className="mt-1 text-xs text-slate-500">Update name, gender and phone.</p>
                  </button>
                  <button type="button" onClick={() => setActiveSection("addresses")} className="rounded-sm border border-slate-200 bg-white p-5 text-left shadow-sm">
                    <MapPin className="h-5 w-5 text-violet-600" />
                    <h2 className="mt-3 text-sm font-black">Saved addresses</h2>
                    <p className="mt-1 text-xs text-slate-500">{addresses.length} address(es) saved</p>
                  </button>
                  <button type="button" onClick={() => setActiveSection("measurements")} className="rounded-sm border border-slate-200 bg-white p-5 text-left shadow-sm">
                    <Ruler className="h-5 w-5 text-cyan-600" />
                    <h2 className="mt-3 text-sm font-black">Dress measurements</h2>
                    <p className="mt-1 text-xs text-slate-500">Manage size preferences.</p>
                  </button>
                  <Link href="/wishlist" className="rounded-sm border border-slate-200 bg-white p-5 shadow-sm">
                    <Heart className="h-5 w-5 text-pink-600" />
                    <h2 className="mt-3 text-sm font-black">My wishlist</h2>
                    <p className="mt-1 text-xs text-slate-500">View saved deals.</p>
                  </Link>
                </section>
              )}

              {activeSection === "profile" && (
                <form onSubmit={updateProfile} className="rounded-sm border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-base font-black">Personal information</h2>
                    <p className="mt-1 text-xs text-slate-400">Update your account details</p>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-bold text-slate-700">Name
                      <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
                    </label>
                    <label className="text-xs font-bold text-slate-700">Gender
                      <select value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm">
                        <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option><option value="prefer_not_to_say">Prefer not to say</option>
                      </select>
                    </label>
                    <label className="text-xs font-bold text-slate-700">Email
                      <input value={user.email} disabled className="mt-1.5 h-11 w-full rounded-sm border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500" />
                    </label>
                    <label className="text-xs font-bold text-slate-700">Phone number
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
                    </label>
                    <label className="text-xs font-bold text-slate-700 sm:col-span-2">Pincode
                      <input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
                    </label>
                  </div>
                  <button className="mt-5 h-11 rounded-sm bg-pink-600 px-6 text-xs font-black uppercase tracking-wide text-white">Save profile</button>
                </form>
              )}

              {activeSection === "addresses" && (
                <section className="rounded-sm border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div><h2 className="text-base font-black">Saved addresses</h2><p className="mt-1 text-xs text-slate-400">Manage delivery locations</p></div>
                    <button type="button" onClick={() => setAddresses((current) => [...current, emptyAddress(name, phone, pincode)])} className="h-9 rounded-sm border border-pink-300 px-3 text-xs font-black text-pink-600">ADD ADDRESS</button>
                  </div>
                  {addresses.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">No saved addresses yet.</p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {addresses.map((address, index) => (
                        <div key={index} className="rounded-sm border border-slate-200 p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            {([
                              ["label", "Label", "text"],
                              ["fullName", "Full name", "text"],
                              ["phone", "Phone", "tel"],
                              ["line1", "Address line 1", "text"],
                              ["line2", "Address line 2", "text"],
                              ["city", "City", "text"],
                              ["state", "State", "text"],
                              ["pincode", "Pincode", "text"],
                              ["country", "Country", "text"],
                            ] as const).map(([field, label, type]) => (
                              <label key={field} className="text-xs font-bold text-slate-700">
                                {label}
                                <input type={type} value={address[field] || ""} onChange={(e) => setAddresses((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: e.target.value } : item))} className="mt-1 h-10 w-full rounded-sm border border-slate-300 px-3 text-sm" />
                              </label>
                            ))}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <label className="flex items-center gap-2 text-xs font-bold">
                              <input type="checkbox" checked={address.isDefault} onChange={(e) => setAddresses((current) => current.map((item, itemIndex) => ({ ...item, isDefault: itemIndex === index ? e.target.checked : e.target.checked ? false : item.isDefault })))} />
                              Default address
                            </label>
                            <button type="button" onClick={() => setAddresses((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="text-xs font-bold text-red-600">REMOVE</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button type="button" onClick={saveAddresses} className="mt-5 h-11 rounded-sm bg-pink-600 px-6 text-xs font-black uppercase tracking-wide text-white">Save addresses</button>
                </section>
              )}

              {activeSection === "measurements" && (
                <section className="rounded-sm border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div><h2 className="text-base font-black">Dress measurements</h2><p className="mt-1 text-xs text-slate-400">Used for personalized size recommendations</p></div>
                    <select value={measurements.unit} onChange={(e) => setMeasurements((current) => ({ ...current, unit: e.target.value as "cm" | "inch" }))} className="h-9 rounded-sm border border-slate-300 px-3 text-xs">
                      <option value="cm">Centimeters</option><option value="inch">Inches</option>
                    </select>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {([
                      ["chest", "Chest"], ["waist", "Waist"], ["hips", "Hips"], ["shoulder", "Shoulder"], ["sleeveLength", "Sleeve length"], ["shirtLength", "Shirt length"], ["pantLength", "Pant length"], ["inseam", "Inseam"], ["neck", "Neck"],
                    ] as const).map(([field, label]) => (
                      <label key={field} className="text-xs font-bold text-slate-700">
                        {label}
                        <div className="mt-1 flex">
                          <input type="number" min="0" max="300" value={measurements[field] ?? ""} onChange={(e) => setMeasurements((current) => ({ ...current, [field]: e.target.value === "" ? undefined : Number(e.target.value) }))} className="h-10 min-w-0 flex-1 rounded-l-sm border border-slate-300 px-3 text-sm" />
                          <span className="grid h-10 w-10 place-items-center rounded-r-sm border border-l-0 border-slate-300 bg-slate-50 text-[10px] text-slate-500">{measurements.unit}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                  <button type="button" onClick={saveMeasurements} className="mt-5 h-11 rounded-sm bg-pink-600 px-6 text-xs font-black uppercase tracking-wide text-white">Update measurements</button>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="account-page min-h-screen bg-[#f5f5f6]">
      <Header />
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-5xl place-items-center px-4 py-8">
        <form onSubmit={submit} className="w-full max-w-md rounded-sm border border-slate-200 bg-white p-6 shadow-[0_16px_40px_rgba(40,44,63,.12)]">
          <h1 className="text-[22px] font-black text-slate-950">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-slate-500">{mode === "login" ? "Login to manage your wishlist and profile." : "Join AOSctrl and save your favorite deals."}</p>
          {notice && <div className="mt-4 rounded-sm bg-pink-50 px-3 py-2 text-xs font-bold text-pink-700">{notice}</div>}
          {mode === "signup" && (
            <>
              <label className="mt-5 block text-xs font-bold text-slate-700">Name
                <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
              </label>
              <label className="mt-4 block text-xs font-bold text-slate-700">Gender
                <select required value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm">
                  <option value="prefer_not_to_say">Prefer not to say</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </label>
              <label className="mt-4 block text-xs font-bold text-slate-700">Phone number
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
              </label>
            </>
          )}
          <label className="mt-5 block text-xs font-bold text-slate-700">Email
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
          </label>
          {mode === "signup" && (
            <label className="mt-4 block text-xs font-bold text-slate-700">Pincode
              <input value={pincode} onChange={(e) => setPincode(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
            </label>
          )}
          <label className="mt-4 block text-xs font-bold text-slate-700">Password
            <input required type="password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-slate-300 px-3 text-sm" />
          </label>
          <button disabled={loading} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-pink-600 text-xs font-black uppercase tracking-wide text-white disabled:opacity-60">
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"} <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setNotice(""); }} className="mt-4 w-full text-center text-xs font-bold text-pink-600">
            {mode === "login" ? "New here? Create an account" : "Already have an account? Login"}
          </button>
          <Link href="/" className="mt-4 block text-center text-xs text-slate-500">Continue as guest</Link>
        </form>
      </div>
    </main>
  );
}
