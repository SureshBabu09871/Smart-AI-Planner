"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import type { z } from "zod";
import Field from "@/components/ui/Field";
import { Notice } from "./AuthShell";
import GoogleButton from "./GoogleButton";
import { loginSchema } from "@/utils/validators";

type Values = z.infer<typeof loginSchema>;

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const dest = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/dashboard";
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(v: Values) {
    setError("");
    const res = await signIn("credentials", { ...v, redirect: false });
    if (res?.error) return setError("Invalid email or password.");
    router.push(dest);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {error && <Notice type="error">{error}</Notice>}
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <Field label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
      <div className="text-right text-sm"><Link href="/forgot-password" className="text-brand-600 hover:underline">Forgot password?</Link></div>
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Signing in…" : "Log in"}</button>
      <GoogleButton callbackUrl={dest} />
      <p className="text-center text-sm text-slate-500">New here? <Link href="/register" className="font-semibold text-brand-600">Create an account</Link></p>
    </form>
  );
}
