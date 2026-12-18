import { NextResponse } from "next/server";
import { getUserId } from "./auth";
import { rateLimit } from "./rate-limit";

/** Requires a signed-in user and applies a per-user hourly limit. Returns the user id or an error response. */
export async function guard(bucket: string, limit = 60) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`${bucket}:${userId}`, limit, 60 * 60 * 1000)) return NextResponse.json({ error: "Rate limit reached." }, { status: 429 });
  return userId;
}
