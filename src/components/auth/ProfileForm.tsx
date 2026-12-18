"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import Field from "@/components/ui/Field";
import { Notice } from "./AuthShell";
import { profileSchema } from "@/utils/validators";

type Values = z.infer<typeof profileSchema>;

export default function ProfileForm({ defaults, email }: { defaults: Values; email: string }) {
  const [msg, setMsg] = useState<{ t: "error" | "success"; m: string } | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(profileSchema), defaultValues: defaults });

  async function onSubmit(v: Values) {
    const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    setMsg(res.ok ? { t: "success", m: "Profile saved." } : { t: "error", m: (await res.json().catch(() => null))?.error ?? "Could not save." });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {msg && <Notice type={msg.t}>{msg.m}</Notice>}
      <Field label="Email" value={email} disabled readOnly />
      <Field label="Name" error={errors.name?.message} {...register("name")} />
      <Field label="Profile image URL (https)" error={errors.profileImage?.message} {...register("profileImage")} />
      <button disabled={isSubmitting} className="btn-primary">{isSubmitting ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
