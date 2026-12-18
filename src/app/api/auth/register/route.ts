import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import User from "@/models/User";
import { registerSchema } from "@/utils/validators";

export async function POST(req: Request) {
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  try {
    await connectDB();
    const email = parsed.data.email.toLowerCase();
    if (await User.exists({ email })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    await User.create({ name: parsed.data.name, email, passwordHash: await bcrypt.hash(parsed.data.password, 12) });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
