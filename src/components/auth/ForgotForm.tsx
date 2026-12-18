"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import Field from "@/components/ui/Field";
import { Notice } from "./AuthShell";
import { forgotSchema } from "@/utils/validators";

type Values = z.infer<typeof forgotSchema>;

export default function ForgotForm() {
  const [msg, setMsg] = useState<{ t: "error" | "success"; m: string } | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(forgotSchema) });

  async function onSubmit(v: Values) {
    const res = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? { t: "success", m: data.message } : { t: "error", m: data.error ?? "Something went wrong." });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {msg && <Notice type={msg.t}>{msg.m}</Notice>}
      <Field label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Sending…" : "Send reset link"}</button>
    </form>
  );
}
