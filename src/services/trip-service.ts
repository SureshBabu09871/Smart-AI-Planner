import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";
import { generateItinerary, totalOf, tripDays } from "./ai-service";
import { enrichPlaces } from "./places-service";
import type { Itinerary } from "@/utils/itinerary-schema";
import type { TripInput } from "@/utils/trip-schema";

async function buildFields(input: TripInput, it: Itinerary) {
  // Search links are the fallback; Google Places matches (when available) add coordinates and ratings.
  const mapsUrl = (name: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${input.destination}`)}`;
  const start = Date.parse(input.startDate);
  const total = totalOf(it.costBreakdown);
  const n = tripDays(input.startDate, input.endDate);
  const days = it.days.map((d, i) => ({
    ...d, day: i + 1, date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
    activities: d.activities.map((a) => ({ ...a, mapsUrl: mapsUrl(a.placeName) })),
  }));
  const restaurants = it.restaurants.map((r) => ({ ...r, mapsUrl: mapsUrl(r.name) })) as Record<string, any>[];
  const stays = it.accommodation.map((a) => ({ ...a, mapsUrl: mapsUrl(a.name) })) as Record<string, any>[];
  await enrichPlaces(input.destination, [
    ...days.flatMap((d) => d.activities.map((a) => ({ obj: a as Record<string, any>, name: a.placeName }))),
    ...restaurants.map((r) => ({ obj: r, name: r.name as string })),
    ...stays.map((a) => ({ obj: a, name: a.name as string })),
  ]).catch((e) => console.error("enrichPlaces", e));
  return {
    startingLocation: input.startingLocation, destination: input.destination, startDate: input.startDate, endDate: input.endDate,
    travelers: { adults: input.adults, children: input.children, total: input.adults + input.children },
    budget: input.budget, currency: input.currency, travelStyle: input.travelStyle, interests: input.interests,
    preferences: { transportation: input.transportation, accommodation: input.accommodation, dietary: input.dietary, notes: input.notes },
    itinerary: { overview: it.overview, destinationIntro: it.destinationIntro, days, tips: it.tips, safety: it.safety, budgetNotes: it.budgetNotes },
    restaurants, accommodation: stays,
    estimatedExpenses: { ...it.costBreakdown, total: Math.round(total), perDay: Math.round(total / n), budget: input.budget, currency: input.currency, overBudget: total > input.budget, isEstimate: true },
  };
}

export async function createTrip(userId: string, input: TripInput, it: Itinerary) {
  const fields = await buildFields(input, it);
  await connectDB();
  const trip = await Trip.create({ userId, tripName: `${input.destination} trip`, ...fields });
  return trip.id as string;
}

/** Generates a fresh itinerary for an existing trip. Nothing changes if generation fails. Returns false if the trip isn't the user's. */
export async function regenerateTrip(userId: string, id: string, input: TripInput) {
  const fields = await buildFields(input, await generateItinerary(input));
  await connectDB();
  return !!(await Trip.findOneAndUpdate({ _id: id, userId }, { $set: fields }));
}

export function tripToInput(t: any): TripInput {
  const day = (d: Date | string) => new Date(d).toISOString().slice(0, 10);
  return {
    startingLocation: t.startingLocation ?? "", destination: t.destination, startDate: day(t.startDate), endDate: day(t.endDate),
    adults: t.travelers?.adults ?? 1, children: t.travelers?.children ?? 0, budget: t.budget, currency: t.currency, travelStyle: t.travelStyle,
    interests: t.interests ?? [], transportation: t.preferences?.transportation ?? "Any", accommodation: t.preferences?.accommodation ?? "Any",
    dietary: t.preferences?.dietary ?? [], notes: t.preferences?.notes ?? "",
  } as TripInput;
}
