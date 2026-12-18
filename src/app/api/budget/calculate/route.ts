import { NextResponse } from "next/server";
import { guard } from "@/lib/api-guard";
import { budgetInputSchema, calculateBudget } from "@/utils/budget";

export async function POST(req: Request) {
  const g = await guard("budget", 200); if (g instanceof NextResponse) return g;
  const parsed = budgetInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  return NextResponse.json(calculateBudget(parsed.data));
}
