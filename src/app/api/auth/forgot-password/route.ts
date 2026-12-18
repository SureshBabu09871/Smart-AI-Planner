import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { sendResetEmail } from "@/lib/mailer";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import User from "@/models/User";
import { forgotSchema } from "@/utils/validators";

export async function POST(req: Request) {
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = forgotSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  try {
    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email }).select("+passwordHash");
    if (user?.passwordHash) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      await sendResetEmail(email, `${process.env.NEXTAUTH_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`);
    }
  } catch (e) {
    console.error("forgot-password", e);
  }
  // Same response whether or not the account exists
  return NextResponse.json({ ok: true, message: "If an account exists for that email, a reset link has been sent." });
}
