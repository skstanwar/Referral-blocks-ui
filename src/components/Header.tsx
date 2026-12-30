"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, UserRound, Heart } from "lucide-react";
import { getCurrentUser } from "@/lib/api";

export default function Header({ onSearch }: { onSearch?: (value: string) => void }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [displayName, setDisplayName] = useState("");
  useEffect(() => {
    getCurrentUser<{ id: string; name?: string }>()
      .then((user) => {
        setLoggedIn(true);
        setDisplayName(user.name?.trim().split(/\s+/)[0] || "Account");
      })
      .catch(() => setLoggedIn(false));
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/82 backdrop-blur-2xl shadow-[0_8px_30px_rgba(124,58,237,.045)]">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-3 sm:px-5">
        <Link href="/" className="flex h-12 items-center">
          <img
            src="/aosctrl-logo.png"
            alt="AOSctrl"
            className="h-10 w-auto max-w-40 object-contain"
          />
        </Link>
        {onSearch && (
          <div className="mx-auto hidden w-full max-w-xl md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                onChange={(event) => onSearch(event.target.value)}
                className="h-10 w-full rounded-full border border-violet-100 bg-gradient-to-r from-white via-pink-50/50 to-violet-50/60 pl-10 pr-4 text-sm outline-none transition focus:border-pink-300 focus:bg-white focus:ring-4 focus:ring-pink-100/50"
                placeholder="Search products, brands..."
              />
            </div>
          </div>
        )}
        <Link href="/about" className="hidden h-10 items-center text-xs font-black uppercase tracking-wide text-slate-600 transition hover:text-pink-600 md:flex">About</Link>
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
