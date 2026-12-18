import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { profileSchema } from "@/utils/validators";

export async function GET() {
  const id = await getUserId();
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  return NextResponse.json(await User.findById(id).lean());
}

export async function PUT(req: Request) {
  const id = await getUserId();
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  await connectDB();
  const user = await User.findByIdAndUpdate(id, { name: parsed.data.name, profileImage: parsed.data.profileImage || undefined }, { new: true }).lean();
  return NextResponse.json(user);
}
