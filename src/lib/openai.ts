import OpenAI from "openai";

export const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
const g = globalThis as unknown as { _openai?: OpenAI };

export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return (g._openai ??= new OpenAI({ apiKey, timeout: 55_000, maxRetries: 1 }));
}
