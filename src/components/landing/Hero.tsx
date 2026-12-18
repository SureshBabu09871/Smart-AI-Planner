"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Plane, Search } from "lucide-react";

export default function Hero() {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (from.trim()) q.set("from", from.trim());
    if (to.trim()) q.set("to", to.trim());
    if (date) q.set("start", date);
    router.push(`/create-trip?${q.toString()}`);
  }

  const field = "flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900";
  const input = "w-full bg-transparent text-sm outline-none placeholder:text-slate-400";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-teal-50 px-4 pb-20 pt-16 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 sm:pt-24">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
      <div className="mx-auto max-w-4xl text-center">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-brand-600 shadow-soft">
          <Plane size={14} /> AI-powered trip planning
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Your Journey, Your Way. <span className="bg-gradient-to-r from-brand-500 to-teal-500 bg-clip-text text-transparent">Plan Smarter with AI.</span>
        </motion.h1>
        <p className="mx-auto mt-5 max-w-2xl text-slate-600 dark:text-slate-300">
          Tell us where you want to go, your budget and what you love. Get a day-by-day itinerary with maps, costs and local tips in minutes.
        </p>
        <motion.form onSubmit={onSubmit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mx-auto mt-10 grid gap-3 rounded-3xl bg-white p-4 text-left shadow-soft dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto]">
          <label className={field}><MapPin size={18} className="text-brand-500" /><input className={input} placeholder="Starting from" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Starting location" /></label>
          <label className={field}><MapPin size={18} className="text-teal-500" /><input className={input} placeholder="Where to?" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Destination" required /></label>
          <label className={field}><CalendarDays size={18} className="text-slate-400" /><input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} aria-label="Departure date" /></label>
          <button type="submit" className="btn-primary gap-2"><Search size={18} /> Plan my trip</button>
        </motion.form>
      </div>
    </section>
  );
}
