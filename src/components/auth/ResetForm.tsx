"use client";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Field from "@/components/ui/Field";
import { Notice } from "./AuthShell";
import { passwordRule } from "@/utils/validators";
import { z } from "zod";

const schema = z.object({ password: passwordRule });

export default function ResetForm({ token, email }: { token: string; email: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  async function onSubmit(v: z.infer<typeof schema>) {
    setError("");
    const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, email, password: v.password }) });
    if (res.ok) setDone(true);
    else setError((await res.json().catch(() => null))?.error ?? "Could not reset password.");
  }

  if (done) return (<><Notice type="success">Password updated.</Notice><Link href="/login" className="btn-primary w-full">Log in</Link></>);
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {error && <Notice type="error">{error}</Notice>}
      <Field label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Saving…" : "Set new password"}</button>
    </form>
  );
}
