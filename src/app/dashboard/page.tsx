import Link from "next/link";
import { getServerSession } from "next-auth";
import { Luggage } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import TripList from "@/components/dashboard/TripList";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";
import type { TripSummary } from "@/types/trip";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);
  await connectDB();
  const docs: any[] = session?.user?.id
    ? await Trip.find({ userId: session.user.id }).sort({ createdAt: -1 }).select("tripName destination startDate endDate budget currency travelStyle travelers isFavorite estimatedExpenses.total").lean()
    : [];
  const day = (d: Date | string) => new Date(d).toISOString().slice(0, 10);
  const trips: TripSummary[] = docs.map((t) => ({
    id: String(t._id), tripName: t.tripName, destination: t.destination, startDate: day(t.startDate), endDate: day(t.endDate),
    travelers: t.travelers?.total ?? 1, budget: t.budget, currency: t.currency, travelStyle: t.travelStyle, isFavorite: !!t.isFavorite, estimatedTotal: t.estimatedExpenses?.total ?? null,
  }));
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Hi, {session?.user?.name?.split(" ")[0] ?? "traveler"}</h1>
          <div className="flex gap-3">
            <Link href="/profile" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold">Profile</Link>
            <Link href="/create-trip" className="btn-primary !py-2.5 text-sm">Plan a new trip</Link>
          </div>
        </div>
        {trips.length === 0 ? (
          <section className="card grid place-items-center py-16 text-center">
            <Luggage size={40} className="text-brand-500" />
            <h2 className="mt-3 text-xl font-semibold">No saved trips yet</h2>
            <p className="mt-1 text-sm text-slate-500">Trips you generate are saved here automatically.</p>
          </section>
        ) : <TripList trips={trips} />}
      </main>
    </>
  );
}
