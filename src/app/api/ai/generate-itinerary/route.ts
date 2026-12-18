import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { generateItinerary } from "@/services/ai-service";
import { tripSchema } from "@/utils/trip-schema";

export const maxDuration = 60;

/** Returns the validated itinerary JSON without saving it. */
export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`ai:${userId}`, 20, 60 * 60 * 1000)) return NextResponse.json({ error: "Rate limit reached." }, { status: 429 });
  const parsed = tripSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  try {
    return NextResponse.json({ itinerary: await generateItinerary(parsed.data) });
  } catch (e) {
    console.error("generate-itinerary failed", e);
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 502 });
  }
}
