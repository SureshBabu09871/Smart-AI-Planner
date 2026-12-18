"use client";
import { signIn } from "next-auth/react";

export default function GoogleButton({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  return (
    <>
      <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
      <button type="button" onClick={() => signIn("google", { callbackUrl })} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
        <span className="font-bold text-brand-600">G</span> Continue with Google
      </button>
    </>
  );
}
