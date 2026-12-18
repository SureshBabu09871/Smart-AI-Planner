import Navbar from "@/components/layout/Navbar";
import TripForm from "@/components/trip/TripForm";

type SP = { from?: string; to?: string; start?: string };

export default function CreateTripPage({ searchParams }: { searchParams: SP }) {
  const clean = (s?: string) => (s ?? "").slice(0, 100);
  const start = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.start ?? "") ? searchParams.start : "";
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Plan your trip</h1>
        <p className="mb-8 mt-2 text-slate-500">Tell us a little about it and we'll build a personalized itinerary.</p>
        <TripForm defaults={{ from: clean(searchParams.from), to: clean(searchParams.to), start }} />
      </main>
    </>
  );
}
