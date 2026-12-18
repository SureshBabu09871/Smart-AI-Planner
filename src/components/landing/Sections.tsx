import Link from "next/link";
import { ArrowRight, Compass, FileDown, Flame, Map, MessageCircle, SlidersHorizontal, Sparkles, Star, Wallet } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const title = "text-3xl font-bold sm:text-4xl";
const wrap = "mx-auto max-w-6xl px-4 py-16";

const popular = [
  { name: "Goa, India", tag: "Beaches", bg: "from-sky-400 to-teal-500" },
  { name: "Kyoto, Japan", tag: "Culture", bg: "from-rose-400 to-orange-400" },
  { name: "Paris, France", tag: "Romantic", bg: "from-indigo-400 to-sky-500" },
  { name: "Bali, Indonesia", tag: "Nature", bg: "from-emerald-400 to-teal-600" },
  { name: "Rome, Italy", tag: "History", bg: "from-amber-400 to-rose-500" },
  { name: "Dubai, UAE", tag: "Luxury", bg: "from-violet-400 to-fuchsia-500" },
];
const trending = ["Santorini, Greece", "Swiss Alps", "Maldives", "Rishikesh, India"];

const steps = [
  { icon: SlidersHorizontal, t: "Share your preferences", d: "Destination, dates, budget, travel style and interests." },
  { icon: Sparkles, t: "AI builds your itinerary", d: "A day-by-day plan with places, food, transport and estimated costs." },
  { icon: Map, t: "Explore, tweak and go", d: "See it on the map, adjust the budget, save it and share it." },
];

const features = [
  { icon: Sparkles, t: "Personalized itineraries", d: "Matched to your interests, pace and travel style." },
  { icon: Map, t: "Interactive maps", d: "Daily routes, markers and one-tap navigation links." },
  { icon: Wallet, t: "Budget tracking", d: "Category breakdowns, daily estimates and multi-currency support." },
  { icon: MessageCircle, t: "AI travel assistant", d: "Ask for cheaper options, swaps or packing tips." },
  { icon: FileDown, t: "PDF and sharing", d: "Download your plan or share a private link." },
  { icon: Compass, t: "Honest estimates", d: "Costs are clearly labeled as estimates, never fake bookings." },
];

// Sample testimonials for layout purposes only: replace with real reviews before launch.
const reviews = [
  { n: "Ananya R.", r: "Solo traveler", q: "I had a full 5-day plan in under a minute, and it fit my budget." },
  { n: "Marcus T.", r: "Family trip", q: "Kid-friendly stops and sensible travel times. Saved us hours of research." },
  { n: "Priya & Dev", r: "Honeymoon", q: "The map view made it easy to see how each day flowed." },
];

export function Destinations() {
  return (
    <section id="explore" className={wrap}>
      <Reveal><h2 className={title}>Popular destinations</h2><p className="mt-2 text-slate-500">Pick a place and we'll start planning.</p></Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {popular.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.05}>
            <Link href={`/create-trip?to=${encodeURIComponent(p.name)}`} className={`group flex h-56 flex-col justify-end rounded-3xl bg-gradient-to-br ${p.bg} p-5 text-white shadow-soft transition hover:-translate-y-1`}>
              <span className="w-fit rounded-full bg-white/25 px-3 py-1 text-xs font-medium backdrop-blur">{p.tag}</span>
              <span className="mt-2 flex items-center justify-between text-xl font-semibold">{p.name}<ArrowRight className="transition group-hover:translate-x-1" size={20} /></span>
            </Link>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10">
        <h3 className="flex items-center gap-2 text-xl font-semibold"><Flame className="text-orange-500" size={20} /> Trending now</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          {trending.map((t) => (
            <Link key={t} href={`/create-trip?to=${encodeURIComponent(t)}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium hover:border-brand-500 hover:text-brand-600 dark:border-slate-700">{t}</Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 dark:bg-slate-900">
      <div className={wrap}>
        <Reveal><h2 className={`${title} text-center`}>How it works</h2></Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.1} className="card text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><s.icon size={22} /></span>
              <p className="mt-4 text-xs font-semibold text-teal-600">STEP {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-slate-500">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className={wrap}>
      <Reveal><h2 className={`${title} text-center`}>Everything you need to travel well</h2></Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.t} delay={i * 0.05} className="card">
            <f.icon className="text-teal-600" size={24} />
            <h3 className="mt-3 font-semibold">{f.t}</h3>
            <p className="mt-1 text-sm text-slate-500">{f.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-slate-50 dark:bg-slate-900">
      <div className={wrap}>
        <Reveal><h2 className={`${title} text-center`}>Loved by travelers</h2></Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal key={r.n} delay={i * 0.08} className="card">
              <div className="flex gap-0.5 text-amber-400">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={16} fill="currentColor" />)}</div>
              <p className="mt-3 text-slate-700 dark:text-slate-200">“{r.q}”</p>
              <p className="mt-4 text-sm font-semibold">{r.n} <span className="font-normal text-slate-500">· {r.r}</span></p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTA() {
  return (
    <section className="px-4 py-16">
      <Reveal className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-brand-500 to-teal-500 p-10 text-center text-white shadow-soft">
        <h2 className="text-3xl font-bold">Ready for your next adventure?</h2>
        <p className="mt-2 text-white/90">Create your first AI-planned trip in minutes.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/create-trip" className="rounded-xl bg-white px-6 py-3 font-semibold text-brand-600 hover:bg-brand-50">Plan a trip</Link>
          <Link href="/register" className="rounded-xl border border-white/60 px-6 py-3 font-semibold hover:bg-white/10">Create free account</Link>
        </div>
      </Reveal>
    </section>
  );
}
