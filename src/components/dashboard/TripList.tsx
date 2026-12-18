"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Copy, Loader2, Pencil, RefreshCw, Star, Trash2 } from "lucide-react";
import type { TripSummary } from "@/types/trip";

const JSON_H = { "Content-Type": "application/json" };
const date = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const money = (n: number, c: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n);

export default function TripList({ trips }: { trips: TripSummary[] }) {
  const router = useRouter();
  const [items, setItems] = useState(trips);
  const [tab, setTab] = useState<"all" | "fav">("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => setItems(trips), [trips]);
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3500); };

  async function favorite(t: TripSummary) {
    setItems((xs) => xs.map((x) => (x.id === t.id ? { ...x, isFavorite: !x.isFavorite } : x)));
    const r = await fetch(`/api/trips/${t.id}`, { method: "PATCH", headers: JSON_H, body: JSON.stringify({ isFavorite: !t.isFavorite }) });
    if (!r.ok) { setItems(trips); say("Couldn't update favorite."); }
  }
  async function run(t: TripSummary, action: "duplicate" | "regenerate") {
    if (action === "regenerate" && !confirm("Regenerate the itinerary? This replaces the current plan and any budget edits.")) return;
    setBusy(t.id);
    const r = await fetch(`/api/trips/${t.id}/${action}`, { method: "POST" });
    setBusy(null);
    if (!r.ok) return say((await r.json().catch(() => null))?.error ?? "Something went wrong.");
    say(action === "duplicate" ? "Trip duplicated." : "Itinerary regenerated.");
    router.refresh();
  }
  async function remove(t: TripSummary) {
    if (!confirm(`Delete "${t.tripName}"? This can't be undone.`)) return;
    const r = await fetch(`/api/trips/${t.id}`, { method: "DELETE" });
    if (!r.ok) return say("Couldn't delete the trip.");
    setItems((xs) => xs.filter((x) => x.id !== t.id));
    say("Trip deleted.");
  }

  const shown = tab === "fav" ? items.filter((t) => t.isFavorite) : items;
  const pill = (on: boolean) => `rounded-full border px-4 py-1.5 text-sm font-medium ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"}`;
  const icon = "rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800";

  return (
    <>
      <div className="flex gap-2">
        <button className={pill(tab === "all")} onClick={() => setTab("all")}>All trips ({items.length})</button>
        <button className={pill(tab === "fav")} onClick={() => setTab("fav")}>Favorites ({items.filter((t) => t.isFavorite).length})</button>
      </div>
      {shown.length === 0 && <p className="card mt-6 text-center text-sm text-slate-500">{tab === "fav" ? "No favorites yet. Tap the star on a trip." : "No trips yet."}</p>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <article key={t.id} className="card flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/trips/${t.id}`} className="text-lg font-semibold hover:text-brand-600">{t.tripName}</Link>
              <button onClick={() => favorite(t)} aria-label={t.isFavorite ? "Remove favorite" : "Add favorite"} aria-pressed={t.isFavorite} className="text-amber-400"><Star size={20} fill={t.isFavorite ? "currentColor" : "none"} /></button>
            </div>
            <p className="text-sm text-slate-500">{date(t.startDate)} – {date(t.endDate)} · {t.travelers} traveler(s)</p>
            <p className="text-sm"><span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700">{t.travelStyle}</span> Budget {money(t.budget, t.currency)}{t.estimatedTotal != null && <> · est. {money(t.estimatedTotal, t.currency)}</>}</p>
            <div className="mt-auto flex items-center gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Link href={`/trips/${t.id}/edit`} className={icon} aria-label="Edit trip"><Pencil size={18} /></Link>
              <button onClick={() => run(t, "duplicate")} disabled={busy === t.id} className={icon} aria-label="Duplicate trip"><Copy size={18} /></button>
              <button onClick={() => run(t, "regenerate")} disabled={busy === t.id} className={icon} aria-label="Regenerate itinerary">{busy === t.id ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}</button>
              <button onClick={() => remove(t)} className={`${icon} ml-auto hover:!text-red-600`} aria-label="Delete trip"><Trash2 size={18} /></button>
            </div>
          </article>
        ))}
      </div>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-soft">{toast}</div>}
    </>
  );
}
