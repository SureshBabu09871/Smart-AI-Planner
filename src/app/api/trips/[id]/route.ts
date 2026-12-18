import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { guard } from "@/lib/api-guard";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import Trip from "@/models/Trip";
import SavedPlace from "@/models/SavedPlace";
import { tripDays } from "@/services/ai-service";
import { regenerateTrip } from "@/services/trip-service";
import { tripSchema } from "@/utils/trip-schema";

export const maxDuration = 60;
type Ctx = { params: { id: string } };
const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
const owned = async (id: string, userId: string) => (isValidObjectId(id) ? (await connectDB(), Trip.findOne({ _id: id, userId })) : null);

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  const t = await owned(params.id, g);
  return t ? NextResponse.json(t.toObject()) : notFound();
}

const patchSchema = z.object({ tripName: z.string().trim().min(1).max(100).optional(), isFavorite: z.boolean().optional() }).refine((v) => Object.keys(v).length > 0, "Nothing to update");

/** Rename and/or toggle favorite. */
export async function PATCH(req: Request, { params }: Ctx) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  if (!isValidObjectId(params.id)) return notFound();
  await connectDB();
  const t = await Trip.findOneAndUpdate({ _id: params.id, userId: g }, { $set: parsed.data }, { new: true });
  return t ? NextResponse.json({ ok: true }) : notFound();
}

/** Edit trip details. Changing destination, currency or trip length requires regenerating the itinerary. */
export async function PUT(req: Request, { params }: Ctx) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { regenerate = true, ...rest } = body as Record<string, unknown>;
  const parsed = tripSchema.safeParse(rest);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const input = parsed.data;
  const t = await owned(params.id, g);
  if (!t) return notFound();

  if (regenerate) {
    if (!rateLimit(`generate:${g}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "You've regenerated a lot. Try again in an hour." }, { status: 429 });
    try {
      await regenerateTrip(g, params.id, input);
      return NextResponse.json({ id: params.id });
    } catch (e) {
      console.error("regenerate failed", e);
      return NextResponse.json({ error: "We couldn't regenerate the itinerary. Your trip was not changed." }, { status: 502 });
    }
  }

  const needsRegen = t.destination.trim().toLowerCase() !== input.destination.toLowerCase() || t.currency !== input.currency || (t.itinerary?.days?.length ?? 0) !== tripDays(input.startDate, input.endDate);
  if (needsRegen) return NextResponse.json({ error: "Changing the destination, currency or number of days needs a regenerated itinerary." }, { status: 400 });
  const start = Date.parse(input.startDate);
  t.itinerary.days.forEach((d: any, i: number) => { d.date = new Date(start + i * 86_400_000).toISOString().slice(0, 10); });
  t.markModified("itinerary");
  Object.assign(t, {
    startingLocation: input.startingLocation, startDate: input.startDate, endDate: input.endDate,
    travelers: { adults: input.adults, children: input.children, total: input.adults + input.children },
    budget: input.budget, travelStyle: input.travelStyle, interests: input.interests,
    preferences: { transportation: input.transportation, accommodation: input.accommodation, dietary: input.dietary, notes: input.notes },
  });
  if (t.estimatedExpenses) {
    t.estimatedExpenses.budget = input.budget;
    t.estimatedExpenses.overBudget = (t.estimatedExpenses.total ?? 0) > input.budget;
    t.markModified("estimatedExpenses");
  }
  await t.save();
  return NextResponse.json({ id: params.id });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  if (!isValidObjectId(params.id)) return notFound();
  await connectDB();
  const r = await Trip.deleteOne({ _id: params.id, userId: g });
  if (!r.deletedCount) return notFound();
  await SavedPlace.deleteMany({ tripId: params.id, userId: g });
  return NextResponse.json({ ok: true });
}
