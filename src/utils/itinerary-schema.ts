import { z } from "zod";

const num = z.coerce.number().min(0);

export const activitySchema = z.object({
  slot: z.enum(["Morning", "Afternoon", "Evening"]),
  time: z.string(),
  placeName: z.string().min(1),
  location: z.string(),
  description: z.string(),
  durationMinutes: num,
  estimatedCost: num,
  distanceKm: z.coerce.number().min(0).nullable(),
  transport: z.string(),
});

export const itinerarySchema = z.object({
  overview: z.string(),
  destinationIntro: z.string(),
  days: z.array(z.object({ day: z.coerce.number(), theme: z.string(), activities: z.array(activitySchema).min(1).max(8) })).min(1).max(30),
  restaurants: z.array(z.object({ name: z.string(), cuisine: z.string(), specialty: z.string(), area: z.string(), estimatedCostPerPerson: num })).max(15),
  accommodation: z.array(z.object({ name: z.string(), type: z.string(), area: z.string(), estimatedPricePerNight: num, why: z.string() })).min(1).max(6),
  costBreakdown: z.object({ transportation: num, accommodation: num, food: num, attractions: num, shopping: num, activities: num, miscellaneous: num }),
  tips: z.array(z.string()).max(12),
  safety: z.array(z.string()).max(10),
  budgetNotes: z.string(),
});

export type Itinerary = z.infer<typeof itinerarySchema>;
