import { geocode, lite, placesFetch, type PlaceLite } from "@/lib/google-maps";

type Center = { lat: number; lng: number };

export async function searchPlaces(query: string, bias?: Center, max = 5): Promise<PlaceLite[]> {
  const body: Record<string, unknown> = { textQuery: query, maxResultCount: max };
  if (bias) body.locationBias = { circle: { center: { latitude: bias.lat, longitude: bias.lng }, radius: 50000 } };
  const data = await placesFetch("/places:searchText", "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri", body);
  return (data.places ?? []).map(lite);
}

export async function placeDetails(placeId: string) {
  const p = await placesFetch(`/places/${placeId}`, "id,displayName,formattedAddress,location,rating,userRatingCount,websiteUri,nationalPhoneNumber,googleMapsUri");
  return { ...lite(p), website: p.websiteUri as string | undefined, phone: p.nationalPhoneNumber as string | undefined };
}

export async function nearbyPlaces(c: Center, type: string, radius = 2000): Promise<PlaceLite[]> {
  const data = await placesFetch("/places:searchNearby", "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri", {
    includedTypes: [type], maxResultCount: 10, rankPreference: "POPULARITY",
    locationRestriction: { circle: { center: { latitude: c.lat, longitude: c.lng }, radius } },
  });
  return (data.places ?? []).map(lite);
}

const tokens = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
const similar = (a: string, b: string) => { const B = new Set(tokens(b)); return tokens(a).some((t) => B.has(t)); };

/** Looks each AI-suggested place up on Google Places. Only close name matches are attached as `place`; the rest stay unverified. */
export async function enrichPlaces(destination: string, items: { obj: Record<string, any>; name: string }[]) {
  if (!process.env.GOOGLE_MAPS_SERVER_KEY) return;
  const center = (await geocode(destination).catch(() => null)) ?? undefined;
  const names = Array.from(new Set(items.map((i) => i.name))).slice(0, 80); // caps API cost per trip
  const found = new Map<string, PlaceLite | null>();
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < names.length) {
      const n = names[next++];
      try {
        const [top] = await searchPlaces(`${n}, ${destination}`, center, 1);
        found.set(n, top && similar(n, top.name) ? top : null);
      } catch { found.set(n, null); }
    }
  }));
  for (const { obj, name } of items) { const p = found.get(name); if (p) obj.place = p; }
}
