"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, UserRound, Heart, Moon, Sun } from "lucide-react";
import { getCurrentUser } from "@/lib/api";

export default function Header({ onSearch, searchValue }: { onSearch?: (value: string) => void; searchValue?: string }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    getCurrentUser<{ id: string; name?: string }>()
      .then((user) => {
        setLoggedIn(true);
        setDisplayName(user.name?.trim().split(/\s+/)[0] || "Account");
      })
      .catch(() => setLoggedIn(false));
  }, []);
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const initial = saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)
      ? "dark"
      : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  }
  return (
    <header className="theme-header sticky top-0 z-40 border-b border-white/70 bg-white/82 backdrop-blur-2xl shadow-[0_8px_30px_rgba(124,58,237,.045)]">
      <div className="mx-auto flex h-auto min-h-16 max-w-[1600px] flex-wrap items-center gap-3 px-3 py-2 sm:px-5 md:flex-nowrap md:gap-4 md:py-0">
        <Link href="/" className="flex h-12 items-center">
          <img
            src="/aosctrl-logo.png"
            alt="AOSctrl"
            className="h-10 w-auto max-w-40 object-contain"
          />
        </Link>
        {onSearch && (
          <div className="order-3 mx-auto block w-full md:order-none md:max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                onChange={(event) => onSearch(event.target.value)}
                value={searchValue || ""}
                className="h-10 w-full rounded-full border border-violet-100 bg-gradient-to-r from-white via-pink-50/50 to-violet-50/60 pl-10 pr-4 text-sm outline-none transition focus:border-pink-300 focus:bg-white focus:ring-4 focus:ring-pink-100/50"
                placeholder="Search products, brands..."
              />
            </div>
          </div>
        )}
        <Link href="/about" className="hidden h-10 items-center text-xs font-black uppercase tracking-wide text-slate-600 transition hover:text-pink-600 md:flex">About</Link>
        <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-pink-50 hover:text-pink-600">
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <Link href={loggedIn ? "/wishlist" : "/account"} className="hidden h-10 flex-col items-center justify-center text-slate-600 sm:flex" aria-label="Wishlist">
          <Heart className="h-5 w-5" /><span className="text-[10px] font-bold">Wishlist</span>
        </Link>
        <Link href={loggedIn ? "/account" : "/account"} className="grid h-10 flex-col items-center justify-center rounded-md text-slate-600 hover:text-pink-600" aria-label={loggedIn ? "Account" : "Login"}>
          <UserRound className="h-4 w-4" /><span className="hidden max-w-24 truncate text-[10px] font-bold sm:block">{loggedIn ? displayName : "Login"}</span>
        </Link>
      </div>
    </header>
  );
}
