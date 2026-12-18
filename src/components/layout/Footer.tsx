import Link from "next/link";
import { Plane } from "lucide-react";

const cols = [
  { title: "Product", items: [["Plan a trip", "/create-trip"], ["Explore", "/explore"], ["Dashboard", "/dashboard"]] },
  { title: "Company", items: [["How it works", "/#how-it-works"], ["Features", "/#features"], ["Reviews", "/#testimonials"]] },
  { title: "Account", items: [["Log in", "/login"], ["Sign up", "/register"]] },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold"><Plane size={20} className="text-brand-500" /> TripMind</div>
          <p className="mt-3 text-sm text-slate-500">AI-powered itineraries, maps and budgets for every kind of traveler.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-semibold">{c.title}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              {c.items.map(([label, href]) => <li key={href}><Link href={href} className="hover:text-brand-600">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800">© {new Date().getFullYear()} TripMind. All rights reserved.</p>
    </footer>
  );
}
