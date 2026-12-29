"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, UserRound, Heart } from "lucide-react";

export default function Header({ onSearch }: { onSearch?: (value: string) => void }) {
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    setLoggedIn(Boolean(token));
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-3 sm:px-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">R</span>
          <span>REFRAL <span className="text-pink-600">BOX</span></span>
        </Link>
        {onSearch && (
          <div className="mx-auto hidden w-full max-w-xl md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                onChange={(event) => onSearch(event.target.value)}
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-pink-400 focus:bg-white"
                placeholder="Search products, brands..."
              />
            </div>
          </div>
        )}
        <Link href={loggedIn ? "/wishlist" : "/account"} className="hidden h-10 flex-col items-center justify-center text-slate-600 sm:flex" aria-label="Wishlist">
          <Heart className="h-5 w-5" /><span className="text-[10px] font-bold">Wishlist</span>
        </Link>
        <Link href={loggedIn ? "/account" : "/account"} className="grid h-10 flex-col items-center justify-center rounded-md text-slate-600 hover:text-pink-600" aria-label={loggedIn ? "Account" : "Login"}>
          <UserRound className="h-4 w-4" /><span className="hidden text-[10px] font-bold sm:block">{loggedIn ? "Account" : "Login"}</span>
        </Link>
      </div>
    </header>
  );
}
