import { z } from "zod";
import { CURRENCIES, DIETS, INTERESTS, STAYS, STYLES, TRANSPORT } from "./trip-options";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");
const MAX_DAYS = 30;

export const tripSchema = z
  .object({
    startingLocation: z.string().trim().min(2, "Enter your starting location").max(100),
    destination: z.string().trim().min(2, "Enter a destination").max(100),
    startDate: isoDate,
    endDate: isoDate,
    adults: z.number({ invalid_type_error: "Enter number of adults" }).int().min(1, "At least 1 adult").max(20),
    children: z.number({ invalid_type_error: "Enter 0 or more" }).int().min(0, "Cannot be negative").max(20),
    budget: z.number({ invalid_type_error: "Enter your total budget" }).positive("Budget must be above 0").max(100_000_000),
    currency: z.enum(CURRENCIES),
    travelStyle: z.enum(STYLES),
    interests: z.array(z.enum(INTERESTS)).min(1, "Pick at least one interest"),
    transportation: z.enum(TRANSPORT),
    accommodation: z.enum(STAYS),
    dietary: z.array(z.enum(DIETS)),
    notes: z.string().trim().max(1000, "Keep notes under 1000 characters"),
  })
  .superRefine((v, ctx) => {
    // One day of tolerance so users in other time zones can still pick "today".
    const cutoff = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    if (v.startDate < cutoff) ctx.addIssue({ code: "custom", path: ["startDate"], message: "Departure can't be in the past" });
    if (v.endDate < v.startDate) ctx.addIssue({ code: "custom", path: ["endDate"], message: "Return must be on or after departure" });
    else if ((Date.parse(v.endDate) - Date.parse(v.startDate)) / 86_400_000 + 1 > MAX_DAYS) ctx.addIssue({ code: "custom", path: ["endDate"], message: `Trips can be up to ${MAX_DAYS} days` });
    if (v.adults + v.children > 20) ctx.addIssue({ code: "custom", path: ["children"], message: "Up to 20 travelers in total" });
  });

export type TripInput = z.infer<typeof tripSchema>;
