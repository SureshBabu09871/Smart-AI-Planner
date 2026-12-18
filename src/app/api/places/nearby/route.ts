import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { nearbyPlaces } from "@/services/places-service";

const TYPES = ["tourist_attraction", "restaurant", "lodging", "cafe", "museum", "park"];

export async function GET(req: Request) {
  const g = await guard("places"); if (g instanceof NextResponse) return g;
  const sp = new URL(req.url).searchParams;
  const lat = Number(sp.get("lat")), lng = Number(sp.get("lng")), type = sp.get("type") ?? "tourist_attraction";
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || !TYPES.includes(type)) return NextResponse.json({ error: "Invalid parameters." }, { status: 400 });
  try { return NextResponse.json({ places: await nearbyPlaces({ lat, lng }, type) }); }
  catch (e) { console.error("places/nearby", e); return NextResponse.json({ error: "Nearby search failed." }, { status: 502 }); }
}
