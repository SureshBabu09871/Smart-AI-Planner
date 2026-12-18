import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { CURRENCIES } from "@/utils/trip-options";

// Approximate exchange rates from open.er-api.com (no key). Cached for an hour.
export async function GET(req: Request) {
  const g = await guard("rates", 120); if (g instanceof NextResponse) return g;
  const base = new URL(req.url).searchParams.get("base") ?? "";
  if (!(CURRENCIES as readonly string[]).includes(base)) return NextResponse.json({ error: "Unsupported currency." }, { status: 400 });
  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    const d = await res.json();
    if (!res.ok || d.result !== "success") throw new Error("rates unavailable");
    const rates = Object.fromEntries(CURRENCIES.filter((c) => typeof d.rates?.[c] === "number").map((c) => [c, d.rates[c] as number]));
    return NextResponse.json({ base, rates, updated: d.time_last_update_utc as string });
  } catch (e) {
    console.error("rates", e);
    return NextResponse.json({ error: "Exchange rates are unavailable right now." }, { status: 502 });
  }
}
