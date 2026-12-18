import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { connectDB } from "@/lib/mongodb";
import Trip from "@/models/Trip";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const g = await guard("trips", 300); if (g instanceof NextResponse) return g;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  const t: any = await Trip.findOne({ _id: params.id, userId: g }).lean();
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { _id, __v, createdAt, updatedAt, shareId, isFavorite, ...fields } = t;
  const copy = await Trip.create({ ...fields, tripName: `${t.tripName} (copy)`.slice(0, 100), isFavorite: false });
  return NextResponse.json({ id: copy.id }, { status: 201 });
}
