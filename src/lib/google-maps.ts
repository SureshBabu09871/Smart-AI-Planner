// Server-side Google Places API (New) + Geocoding helpers. The key never reaches the browser.
const BASE = "https://places.googleapis.com/v1";
const LIST_MASK = "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri";

export type PlaceLite = { placeId: string; name: string; address: string; lat: number; lng: number; rating?: number; userRatingCount?: number; mapsUrl?: string };

export const lite = (p: any): PlaceLite => ({
  placeId: p.id, name: p.displayName?.text ?? "", address: p.formattedAddress ?? "", lat: p.location?.latitude, lng: p.location?.longitude,
  rating: p.rating, userRatingCount: p.userRatingCount, mapsUrl: p.googleMapsUri,
});

export async function placesFetch(path: string, mask: string, body?: unknown) {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) throw new Error("GOOGLE_MAPS_SERVER_KEY is not set");
  const res = await fetch(`${BASE}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": mask },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Places API ${res.status}`);
  return res.json();
}

export async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) return null;
  const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${key}`, { signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  const loc = data.results?.[0]?.geometry?.location;
  return loc ? { lat: loc.lat, lng: loc.lng } : null;
}
