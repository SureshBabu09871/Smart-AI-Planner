import { z } from "zod";

export const CATEGORIES = ["transportation", "accommodation", "food", "attractions", "shopping", "activities", "miscellaneous"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Expenses = Record<Category, number>;

const amt = z.number().min(0).max(1_000_000_000);
export const expensesSchema = z.object({ transportation: amt, accommodation: amt, food: amt, attractions: amt, shopping: amt, activities: amt, miscellaneous: amt });
export const budgetInputSchema = z.object({
  budget: z.number().positive().max(1_000_000_000),
  days: z.number().int().min(1).max(30),
  expenses: expensesSchema,
});

export function calculateBudget({ budget, days, expenses }: { budget: number; days: number; expenses: Expenses }) {
  const total = CATEGORIES.reduce((sum, c) => sum + expenses[c], 0);
  const remaining = budget - total;
  return {
    budget, total, remaining, overBudget: remaining < 0,
    usedPercent: (total / budget) * 100,
    perDay: total / days, budgetPerDay: budget / days,
    categories: CATEGORIES.map((key) => ({ key, amount: expenses[key], percent: total ? (expenses[key] / total) * 100 : 0 })),
  };
}
