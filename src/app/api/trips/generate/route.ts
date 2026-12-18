import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { generateItinerary } from "@/services/ai-service";
import { createTrip } from "@/services/trip-service";
import { tripSchema } from "@/utils/trip-schema";

export const maxDuration = 60;

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Please log in to generate a trip." }, { status: 401 });
  if (!rateLimit(`generate:${userId}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "You've generated a lot of trips. Try again in an hour." }, { status: 429 });
  const parsed = tripSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  try {
    const itinerary = await generateItinerary(parsed.data);
    const id = await createTrip(userId, parsed.data, itinerary);
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    console.error("generate trip failed", e);
    const notConfigured = e instanceof Error && e.message.includes("OPENAI_API_KEY");
    return NextResponse.json({ error: notConfigured ? "The AI service isn't configured yet." : "We couldn't generate your trip. Please try again." }, { status: 502 });
  }
}
