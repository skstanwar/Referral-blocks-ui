"use client";

import Link from "next/link";
import { Search, UserRound } from "lucide-react";

export default function Header({ onSearch }: { onSearch?: (value: string) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">R</span>
          <span>Refral<span className="text-indigo-600">Box</span></span>
        </Link>
        {onSearch && (
          <div className="mx-auto hidden w-full max-w-xl md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                onChange={(event) => onSearch(event.target.value)}
                className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                placeholder="Search products, brands..."
              />
            </div>
          </div>
        )}
        <Link href="/admin" className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600" aria-label="Admin">
          <UserRound className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}
