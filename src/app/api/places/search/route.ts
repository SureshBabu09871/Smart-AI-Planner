import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { searchPlaces } from "@/services/places-service";

export async function GET(req: Request) {
  const g = await guard("places"); if (g instanceof NextResponse) return g;
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  if (!q || q.length > 150) return NextResponse.json({ error: "Provide a query (max 150 chars)." }, { status: 400 });
  const lat = Number(sp.get("lat")), lng = Number(sp.get("lng"));
  try {
    return NextResponse.json({ places: await searchPlaces(q, sp.get("lat") && sp.get("lng") && isFinite(lat) && isFinite(lng) ? { lat, lng } : undefined) });
  } catch (e) { console.error("places/search", e); return NextResponse.json({ error: "Place search failed." }, { status: 502 }); }
}
