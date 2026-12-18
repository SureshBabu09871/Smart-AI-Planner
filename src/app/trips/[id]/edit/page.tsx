import { isValidObjectId } from "mongoose";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import Navbar from "@/components/layout/Navbar";
import TripForm from "@/components/trip/TripForm";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";
import { tripToInput } from "@/services/trip-service";

export default async function EditTripPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (!isValidObjectId(params.id)) notFound();
  await connectDB();
  const t = await Trip.findOne({ _id: params.id, userId: session.user.id }).lean();
  if (!t) notFound();
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Edit trip</h1>
        <p className="mb-8 mt-2 text-slate-500">Regenerate to rebuild the itinerary, or save details only to keep it. Changing the destination, currency or number of days needs a regenerate.</p>
        <TripForm defaults={{}} edit={{ tripId: params.id, initial: tripToInput(t) }} />
      </main>
    </>
  );
}
