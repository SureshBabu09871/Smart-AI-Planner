import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";
import { budgetInputSchema, calculateBudget } from "@/utils/budget";

/** Owner-only: update the trip's total budget and category estimates. */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const g = await guard("budget", 200); if (g instanceof NextResponse) return g;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const parsed = budgetInputSchema.omit({ days: true }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  await connectDB();
  const trip = await Trip.findOne({ _id: params.id, userId: g });
  if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { budget, expenses } = parsed.data;
  const result = calculateBudget({ budget, days: trip.itinerary?.days?.length || 1, expenses });
  trip.budget = budget;
  trip.estimatedExpenses = { ...expenses, total: Math.round(result.total), perDay: Math.round(result.perDay), budget, currency: trip.currency, overBudget: result.overBudget, isEstimate: true, edited: true };
  trip.markModified("estimatedExpenses");
  await trip.save();
  return NextResponse.json({ ok: true, result });
}
