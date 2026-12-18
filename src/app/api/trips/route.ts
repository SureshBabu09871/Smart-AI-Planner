import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";

export async function GET(req: Request) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  await connectDB();
  const filter: Record<string, unknown> = { userId: g };
  if (new URL(req.url).searchParams.get("favorite") === "1") filter.isFavorite = true;
  const trips = await Trip.find(filter).sort({ createdAt: -1 }).select("tripName destination startDate endDate budget currency travelStyle travelers isFavorite estimatedExpenses.total").lean();
  return NextResponse.json({ trips });
}
