import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { placeDetails } from "@/services/places-service";

export async function GET(req: Request) {
  const g = await guard("places"); if (g instanceof NextResponse) return g;
  const id = new URL(req.url).searchParams.get("placeId") ?? "";
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(id)) return NextResponse.json({ error: "Invalid placeId." }, { status: 400 });
  try { return NextResponse.json({ place: await placeDetails(id) }); }
  catch (e) { console.error("places/details", e); return NextResponse.json({ error: "Could not load place details." }, { status: 502 }); }
}
