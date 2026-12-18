"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, Plane, X } from "lucide-react";
import AuthButtons from "./AuthButtons";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#testimonials", label: "Reviews" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 text-white"><Plane size={18} /></span>
          TripMind
        </Link>
        <ul className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-brand-600">{l.label}</Link></li>)}
        </ul>
        <div className="hidden items-center gap-3 md:flex">
          <AuthButtons />
        </div>
        <button aria-label="Toggle menu" className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="space-y-1 border-t border-slate-100 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          {[...links, { href: "/login", label: "Log in" }, { href: "/register", label: "Get started" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 font-medium hover:bg-brand-50 dark:hover:bg-slate-900">{l.label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
