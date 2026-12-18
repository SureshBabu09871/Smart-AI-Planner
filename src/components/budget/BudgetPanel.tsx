"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Pencil, Wallet } from "lucide-react";
import { CATEGORIES, calculateBudget, type Expenses } from "@/utils/budget";
import { CURRENCIES } from "@/utils/trip-options";

type Props = { tripId: string; currency: string; days: number; budget: number; expenses: Expenses; notes?: string };
type Draft = { budget: number; expenses: Expenses };

export default function BudgetPanel({ tripId, currency, days, budget, expenses, notes }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState<Draft>({ budget, expenses });
  const [draft, setDraft] = useState<Draft>({ budget, expenses });
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(currency);
  const [rates, setRates] = useState<{ rates: Record<string, number>; updated?: string } | null>(null);

  const cur = editing ? draft : saved;
  const r = useMemo(() => calculateBudget({ budget: cur.budget || 1, days, expenses: cur.expenses }), [cur, days]);
  const rate = show === currency ? 1 : rates?.rates[show];
  const eff = rate ? show : currency; // fall back to the trip currency until rates arrive
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: eff, maximumFractionDigits: 0 }).format(n * (rate ?? 1));

  useEffect(() => {
    if (show === currency || rates) return;
    fetch(`/api/budget/rates?base=${currency}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setRates)
      .catch(() => { setMsg("Exchange rates are unavailable right now."); setShow(currency); });
  }, [show, currency, rates]);

  async function save() {
    setBusy(true); setMsg("");
    const res = await fetch(`/api/trips/${tripId}/budget`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
    setBusy(false);
    if (!res.ok) return setMsg((await res.json().catch(() => null))?.error ?? "Could not save changes.");
    setSaved(draft); setEditing(false); setMsg("Budget saved."); router.refresh();
  }

  const chart = CATEGORIES.map((c) => ({ name: c.slice(0, 5), full: c, amount: Math.round(cur.expenses[c] * (rate ?? 1)) }));
  const stat = "rounded-xl bg-slate-50 p-3 dark:bg-slate-800";

  return (
    <section className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold"><Wallet size={20} /> Budget</h2>
        <div className="flex items-center gap-2">
          <select value={show} onChange={(e) => { setMsg(""); setShow(e.target.value); }} aria-label="Display currency" className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm dark:bg-slate-900">
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {!editing && eff === currency && <button onClick={() => { setDraft(saved); setEditing(true); setMsg(""); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium"><Pencil size={14} />Edit</button>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        <div className={stat}><p className="text-slate-500">Your budget</p><p className="text-lg font-bold">{money(cur.budget)}</p></div>
        <div className={stat}><p className="text-slate-500">Estimated total</p><p className="text-lg font-bold">{money(r.total)}</p></div>
        <div className={stat}><p className="text-slate-500">{r.overBudget ? "Over by" : "Remaining"}</p><p className={`text-lg font-bold ${r.overBudget ? "text-red-600" : "text-emerald-600"}`}>{money(Math.abs(r.remaining))}</p></div>
        <div className={stat}><p className="text-slate-500">Per day (of {days})</p><p className="text-lg font-bold">{money(r.perDay)}</p><p className="text-xs text-slate-500">budget {money(r.budgetPerDay)}/day</p></div>
      </div>

      <div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-full rounded-full ${r.overBudget ? "bg-red-500" : "bg-gradient-to-r from-brand-500 to-teal-500"}`} style={{ width: `${Math.min(100, r.usedPercent)}%` }} /></div>
        <p className="mt-1 text-xs text-slate-500">{Math.round(r.usedPercent)}% of budget used by estimates</p>
      </div>

      <div className="h-56" aria-label="Estimated spending by category">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} width={55} />
            <Tooltip formatter={(v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: eff, maximumFractionDigits: 0 }).format(v)} labelFormatter={(_, p) => p?.[0]?.payload.full} />
            <Bar dataKey="amount" fill="#0e8fd8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {r.categories.map((c) => (
          <li key={c.key} className="flex items-center justify-between gap-3 border-b border-slate-100 py-1 text-sm dark:border-slate-800">
            <span className="capitalize">{c.key} <span className="text-xs text-slate-400">{Math.round(c.percent)}%</span></span>
            {editing
              ? <input type="number" min={0} aria-label={c.key} placeholder="0" value={draft.expenses[c.key] || ""} onChange={(e) => setDraft({ ...draft, expenses: { ...draft.expenses, [c.key]: Math.max(0, Number(e.target.value) || 0) } })} className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-right dark:bg-slate-900" />
              : <b>{money(c.amount)}</b>}
          </li>
        ))}
      </ul>

      {editing && (
        <div className="space-y-3 rounded-xl bg-brand-50 p-4 dark:bg-slate-800">
          <label className="block text-sm font-medium">Total budget ({currency})
            <input type="number" min={1} value={draft.budget || ""} onChange={(e) => setDraft({ ...draft, budget: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 dark:bg-slate-900" />
          </label>
          <div className="flex gap-2">
            <button disabled={busy || draft.budget <= 0} onClick={save} className="btn-primary !py-2 text-sm">{busy ? "Saving…" : "Save changes"}</button>
            <button onClick={() => setEditing(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium">Cancel</button>
          </div>
        </div>
      )}

      {r.overBudget && <p className="text-sm text-red-600">These estimates are above your budget. Lower a category or raise your budget to bring them in line.</p>}
      {notes && <p className="text-sm text-slate-500">{notes}</p>}
      {msg && <p role="status" className="text-sm text-slate-600">{msg}</p>}
      <p className="text-xs text-slate-400">All figures are estimates in {currency}.{eff !== currency && rates ? ` Shown in ${eff} at approximate rates${rates.updated ? ` (${rates.updated.slice(0, 16)} UTC)` : ""}; editing uses ${currency}.` : ""}</p>
    </section>
  );
}
