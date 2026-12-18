import Link from "next/link";
import { Plane } from "lucide-react";

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-brand-50 via-white to-teal-50 px-4 py-10 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-lg font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 text-white"><Plane size={18} /></span>TripMind
        </Link>
        <div className="card">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6 space-y-4">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function Notice({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
  const c = type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700";
  return <p role="alert" className={`rounded-xl px-3 py-2 text-sm ${c}`}>{children}</p>;
}
