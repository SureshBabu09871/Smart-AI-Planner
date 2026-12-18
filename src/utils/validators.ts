import { z } from "zod";

export const passwordRule = z
  .string()
  .min(8, "At least 8 characters")
  .max(72, "At most 72 characters")
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a number");

export const registerSchema = z.object({ name: z.string().trim().min(2, "Enter your name").max(80), email: z.string().trim().email("Enter a valid email"), password: passwordRule });
export const loginSchema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
export const forgotSchema = z.object({ email: z.string().trim().email("Enter a valid email") });
export const resetSchema = z.object({ email: z.string().email(), token: z.string().min(20), password: passwordRule });
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80), profileImage: z.string().url().startsWith("https://", "Use an https:// link").or(z.literal("")).optional() });
