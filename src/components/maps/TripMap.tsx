"use client";
import { useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { Navigation, Search } from "lucide-react";

export type Pt = { id: string; kind: "activity" | "restaurant" | "stay" | "nearby"; day?: number; order: number; name: string; address?: string; rating?: number; description?: string; lat: number; lng: number; mapsUrl?: string };
type Leg = { from: string; to: string; text: string };

const COLORS = { activity: "#0e8fd8", restaurant: "#f97316", stay: "#14b8a6", nearby: "#8b5cf6" } as const;
const km = (a: Pt, b: Pt) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export default function TripMap({ points }: { points: Pt[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const layers = useRef<{ markers: google.maps.Marker[]; line?: google.maps.Polyline; renderer?: google.maps.DirectionsRenderer }>({ markers: [] });
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState("");
  const [day, setDay] = useState<number | "all">("all");
  const [mode, setMode] = useState<"DRIVING" | "WALKING" | "TRANSIT">("DRIVING");
  const [selected, setSelected] = useState<Pt | null>(null);
  const [legs, setLegs] = useState<Leg[]>([]);
  const [nearby, setNearby] = useState<Pt[]>([]);
  const days = Array.from(new Set(points.filter((p) => p.day).map((p) => p.day as number))).sort((a, b) => a - b);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key) return setErr("Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to show the map.");
    new Loader({ apiKey: key, version: "weekly" }).load().then(() => {
      if (!el.current) return;
      map.current = new google.maps.Map(el.current, { center: { lat: points[0].lat, lng: points[0].lng }, zoom: 12, mapTypeControl: false, streetViewControl: false });
      setReady(true);
    }).catch(() => setErr("Google Maps failed to load. Check your API key and that the Maps JavaScript API is enabled."));
  }, [points]);

  useEffect(() => {
    if (!ready || !map.current) return;
    const m = map.current, L = layers.current;
    let cancelled = false;
    L.markers.forEach((x) => x.setMap(null)); L.markers = [];
    L.line?.setMap(null); L.renderer?.setMap(null); setLegs([]);
    const visible = [...points.filter((p) => day === "all" || p.kind !== "activity" || p.day === day), ...nearby];
    const bounds = new google.maps.LatLngBounds();
    for (const p of visible) {
      const mk = new google.maps.Marker({
        map: m, position: { lat: p.lat, lng: p.lng }, title: p.name,
        label: p.kind === "activity" ? { text: String(p.order), color: "#fff", fontSize: "11px", fontWeight: "700" } : undefined,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: p.kind === "activity" ? 11 : 8, fillColor: COLORS[p.kind], fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2 },
      });
      mk.addListener("click", () => setSelected(p));
      L.markers.push(mk); bounds.extend(mk.getPosition()!);
    }
    if (!bounds.isEmpty()) {
      m.fitBounds(bounds, 60);
      google.maps.event.addListenerOnce(m, "idle", () => { if ((m.getZoom() ?? 0) > 15) m.setZoom(15); });
    }
    const stops = day === "all" ? [] : points.filter((p) => p.kind === "activity" && p.day === day).sort((a, b) => a.order - b.order);
    if (stops.length >= 2) {
      const ll = (s: Pt) => ({ lat: s.lat, lng: s.lng });
      const straight = () => {
        if (cancelled) return;
        L.line = new google.maps.Polyline({ map: m, path: stops.map(ll), strokeColor: "#0e8fd8", strokeOpacity: 0.8, strokeWeight: 4 });
        setLegs(stops.slice(1).map((s, i) => ({ from: stops[i].name, to: s.name, text: `${km(stops[i], s).toFixed(1)} km (straight line)` })));
      };
      new google.maps.DirectionsService().route(
        { origin: ll(stops[0]), destination: ll(stops[stops.length - 1]), waypoints: stops.slice(1, -1).slice(0, 23).map((s) => ({ location: ll(s) })), travelMode: google.maps.TravelMode[mode] },
        (res, status) => {
          if (cancelled) return;
          if (status === "OK" && res) {
            L.renderer = new google.maps.DirectionsRenderer({ map: m, directions: res, suppressMarkers: true, preserveViewport: true });
            setLegs(res.routes[0].legs.map((l, i) => ({ from: stops[i].name, to: stops[i + 1].name, text: `${l.distance?.text} · ${l.duration?.text}` })));
          } else straight();
        }
      );
    }
    return () => { cancelled = true; };
  }, [ready, day, mode, nearby, points]);

  async function loadNearby(p: Pt) {
    const r = await fetch(`/api/places/nearby?lat=${p.lat}&lng=${p.lng}&type=tourist_attraction`);
    if (!r.ok) return setErr("Couldn't load nearby attractions.");
    const d = await r.json();
    setNearby((d.places as any[]).map((x) => ({ id: `n-${x.placeId}`, kind: "nearby" as const, order: 0, name: x.name, address: x.address, rating: x.rating, lat: x.lat, lng: x.lng, mapsUrl: x.mapsUrl })));
  }

  const pill = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"}`;
  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Map</h2>
        <select value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} className="rounded-lg border border-slate-200 px-2 py-1 text-sm dark:bg-slate-900" aria-label="Travel mode">
          <option value="DRIVING">Driving</option><option value="WALKING">Walking</option><option value="TRANSIT">Transit</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={pill(day === "all")} onClick={() => setDay("all")}>All days</button>
        {days.map((d) => <button key={d} className={pill(day === d)} onClick={() => setDay(d)}>Day {d}</button>)}
      </div>
      {err ? <p className="text-sm text-red-600">{err}</p> : <div ref={el} className="h-80 w-full rounded-2xl bg-slate-100 sm:h-[28rem]" />}
      <p className="flex flex-wrap gap-4 text-xs text-slate-500">
        {(["activity", "restaurant", "stay", "nearby"] as const).map((k) => <span key={k} className="flex items-center gap-1 capitalize"><i className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS[k] }} />{k === "stay" ? "Hotels" : k === "activity" ? "Activities" : k === "restaurant" ? "Restaurants" : "Nearby"}</span>)}
      </p>
      {legs.length > 0 && (
        <ul className="space-y-1 text-sm">{legs.map((l, i) => <li key={i} className="text-slate-600 dark:text-slate-300">{l.from} → {l.to}: <b>{l.text}</b></li>)}</ul>
      )}
      {selected && (
        <div className="rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-700">
          <p className="font-semibold">{selected.name} {selected.rating ? <span className="font-normal text-slate-500">· ★ {selected.rating}</span> : null}</p>
          {selected.address && <p className="text-slate-500">{selected.address}</p>}
          {selected.description && <p className="mt-1">{selected.description}</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            <a className="inline-flex items-center gap-1 text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`}><Navigation size={14} />Directions</a>
            {selected.mapsUrl && <a className="text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer" href={selected.mapsUrl}>View on Google Maps</a>}
            <button className="inline-flex items-center gap-1 text-brand-600 hover:underline" onClick={() => loadNearby(selected)}><Search size={14} />Nearby attractions</button>
            {nearby.length > 0 && <button className="text-slate-500 hover:underline" onClick={() => setNearby([])}>Clear nearby</button>}
          </div>
        </div>
      )}
    </section>
  );
}
