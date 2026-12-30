import Link from "next/link";
import { ArrowRight, BadgeCheck, HeartHandshake, Sparkles, Users } from "lucide-react";
import Header from "@/components/Header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About AOSctrl",
  description:
    "Learn how AOSctrl helps users discover verified affiliate deals and how community partners contribute products.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: BadgeCheck, title: "Verified deals", text: "Products are reviewed before they reach the community." },
  { icon: Sparkles, title: "Smart discovery", text: "Trending scores and category matching help great offers rise faster." },
  { icon: Users, title: "Community partners", text: "Trusted contributors submit links and share useful product finds." },
  { icon: HeartHandshake, title: "User first", text: "Save favorites, build your wishlist, and browse freely as a guest." },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <Header />
      <section className="relative border-b border-violet-100/70">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(236,72,153,.14),transparent_23rem),radial-gradient(circle_at_85%_30%,rgba(124,58,237,.15),transparent_27rem),linear-gradient(135deg,#fff_0%,#fdf2f8_48%,#f5f3ff_100%)]" />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-pink-600 shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> About AOSctrl
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight text-slate-950 sm:text-6xl">
              Affiliations of
              <span className="block bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-600 bg-clip-text text-transparent">Services Controller</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              AOSctrl brings curated products, verified affiliate links, and trusted partners into one engaging discovery experience.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 px-6 text-sm font-black text-white shadow-[0_14px_30px_rgba(236,72,153,.22)] transition hover:-translate-y-0.5">
                Explore deals <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/account" className="flex h-12 items-center rounded-xl border border-violet-200 bg-white/80 px-6 text-sm font-black text-violet-700 backdrop-blur">Create account</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((item) => (
            <article key={item.title} className="group rounded-2xl border border-violet-100 bg-white p-5 shadow-[0_12px_35px_rgba(124,58,237,.07)] transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-[0_18px_40px_rgba(236,72,153,.12)]">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-pink-100 to-violet-100 text-violet-700"><item.icon className="h-5 w-5" /></div>
              <h2 className="mt-4 font-black text-slate-950">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
