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
import { registerSchema } from "@/utils/validators";

type Values = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(v: Values) {
    setError("");
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    if (!res.ok) return setError((await res.json().catch(() => null))?.error ?? "Could not create account.");
    const login = await signIn("credentials", { email: v.email, password: v.password, redirect: false });
    if (login?.error) return router.push("/login");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {error && <Notice type="error">{error}</Notice>}
      <Field label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <Field label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Creating account…" : "Create account"}</button>
      <GoogleButton />
      <p className="text-center text-sm text-slate-500">Already registered? <Link href="/login" className="font-semibold text-brand-600">Log in</Link></p>
    </form>
  );
}
