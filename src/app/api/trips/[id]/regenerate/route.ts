import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import Trip from "@/models/Trip";
import { regenerateTrip, tripToInput } from "@/services/trip-service";

export const maxDuration = 60;

/** Regenerates the itinerary from the trip's saved details. */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!rateLimit(`generate:${g}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "You've regenerated a lot. Try again in an hour." }, { status: 429 });
  await connectDB();
  const t: any = await Trip.findOne({ _id: params.id, userId: g }).lean();
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    await regenerateTrip(g, params.id, tripToInput(t));
    return NextResponse.json({ id: params.id });
  } catch (e) {
    console.error("regenerate failed", e);
    return NextResponse.json({ error: "We couldn't regenerate the itinerary. Your trip was not changed." }, { status: 502 });
  }
}
