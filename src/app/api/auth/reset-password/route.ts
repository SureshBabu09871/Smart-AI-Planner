import crypto from "crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import User from "@/models/User";
import { resetSchema } from "@/utils/validators";

export async function POST(req: Request) {
  if (!rateLimit(`reset:${clientIp(req)}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = resetSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  await connectDB();
  const hash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
  const user = await User.findOne({ email: parsed.data.email.toLowerCase(), resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select("+resetTokenHash +resetTokenExpires");
  if (!user) return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  user.passwordHash = await bcrypt.hash(parsed.data.password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  return NextResponse.json({ ok: true });
}
