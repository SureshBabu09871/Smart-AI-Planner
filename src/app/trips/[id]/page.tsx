import Link from "next/link";
import { isValidObjectId } from "mongoose";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Clock, MapPin, Navigation, Route } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import BudgetPanel from "@/components/budget/BudgetPanel";
import { CATEGORIES, type Expenses } from "@/utils/budget";
import TripMap, { type Pt } from "@/components/maps/TripMap";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";

const date = (d: string | Date) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function TripPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (!isValidObjectId(params.id)) notFound();
  await connectDB();
  const t: any = await Trip.findOne({ _id: params.id, userId: session.user.id }).lean(); // owner-only
  if (!t) notFound();
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: t.currency, maximumFractionDigits: 0 }).format(n);
  const ex = t.estimatedExpenses, it = t.itinerary;
  const pts: Pt[] = [];
  it.days.forEach((d: any) => { let n = 0; d.activities.forEach((a: any, i: number) => { if (a.place) pts.push({ id: `a${d.day}-${i}`, kind: "activity", day: d.day, order: ++n, name: a.placeName, address: a.place.address, rating: a.place.rating, description: a.description, lat: a.place.lat, lng: a.place.lng, mapsUrl: a.place.mapsUrl }); }); });
  t.restaurants.forEach((r: any, i: number) => r.place && pts.push({ id: `r${i}`, kind: "restaurant", order: 0, name: r.name, address: r.place.address, rating: r.place.rating, description: r.specialty, lat: r.place.lat, lng: r.place.lng, mapsUrl: r.place.mapsUrl }));
  t.accommodation.forEach((a: any, i: number) => a.place && pts.push({ id: `s${i}`, kind: "stay", order: 0, name: a.name, address: a.place.address, rating: a.place.rating, description: a.why, lat: a.place.lat, lng: a.place.lng, mapsUrl: a.place.mapsUrl }));
  const link = "inline-flex items-center gap-1 text-brand-600 hover:underline";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        <header>
          <h1 className="text-3xl font-bold sm:text-4xl">{t.tripName}</h1>
          <p className="mt-2 text-slate-500">{date(t.startDate)} – {date(t.endDate)} · {t.travelers.total} traveler(s) · {t.travelStyle} · from {t.startingLocation}</p>
          <Link href={`/trips/${params.id}/edit`} className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">Edit trip</Link>
        </header>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">All costs are AI estimates, not quotes. Check prices, opening hours and availability before booking.</p>

        <section className="card space-y-3"><h2 className="text-xl font-semibold">Overview</h2><p>{it.overview}</p><p className="text-slate-500">{it.destinationIntro}</p></section>

        {pts.length > 0 ? <TripMap points={pts} /> : <p className="card text-sm text-slate-500">Map unavailable: no places could be verified on Google Maps for this trip.</p>}

        <BudgetPanel tripId={params.id} currency={t.currency} days={it.days.length} budget={t.budget} expenses={Object.fromEntries(CATEGORIES.map((c) => [c, ex[c] ?? 0])) as Expenses} notes={it.budgetNotes} />

        {it.days.map((d: any) => (
          <section key={d.day} className="card">
            <h2 className="text-xl font-semibold">Day {d.day} · {date(d.date)} <span className="font-normal text-slate-500">— {d.theme}</span></h2>
            <ol className="mt-4 space-y-5">
              {d.activities.map((a: any, i: number) => (
                <li key={i} className="border-l-2 border-brand-100 pl-4">
                  <p className="text-xs font-semibold uppercase text-teal-600">{a.slot} · {a.time}</p>
                  <p className="font-semibold">{a.placeName} <span className="font-normal text-slate-500">· {a.location}</span></p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Clock size={12} />{a.durationMinutes} min</span>
                    <span>≈ {money(a.estimatedCost)}</span>
                    {a.distanceKm != null && <span className="inline-flex items-center gap-1"><Route size={12} />{a.distanceKm} km</span>}
                    <span>{a.transport}</span>
                    {a.place && <span className="text-teal-600">✓ Google Maps match</span>}
                    <a className={link} href={a.place?.mapsUrl ?? a.mapsUrl} target="_blank" rel="noopener noreferrer"><Navigation size={12} />Open in Maps</a>
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <section className="grid gap-5 md:grid-cols-2">
          <div className="card"><h2 className="text-xl font-semibold">Where to eat</h2><ul className="mt-3 space-y-3 text-sm">
            {t.restaurants.map((r: any, i: number) => <li key={i}><b>{r.name}</b> · {r.cuisine} · ≈ {money(r.estimatedCostPerPerson)}/person<br /><span className="text-slate-500">{r.specialty} ({r.area})</span> <a className={link} href={r.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={12} />Map</a></li>)}
          </ul></div>
          <div className="card"><h2 className="text-xl font-semibold">Where to stay</h2><ul className="mt-3 space-y-3 text-sm">
            {t.accommodation.map((a: any, i: number) => <li key={i}><b>{a.name}</b> · {a.type} · ≈ {money(a.estimatedPricePerNight)}/night<br /><span className="text-slate-500">{a.why} ({a.area})</span> <a className={link} href={a.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={12} />Map</a></li>)}
          </ul></div>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <div className="card"><h2 className="text-xl font-semibold">Travel tips</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{it.tips.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
          <div className="card"><h2 className="text-xl font-semibold">Safety</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{it.safety.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
        </section>
        <Link href="/create-trip" className="btn-primary">Plan another trip</Link>
      </main>
    </>
  );
}
