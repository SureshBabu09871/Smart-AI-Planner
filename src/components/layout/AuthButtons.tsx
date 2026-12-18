"use client";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function AuthButtons() {
  const { status } = useSession();
  if (status === "loading") return <div className="h-9 w-32" />;
  if (status === "authenticated") return (
    <>
      <Link href="/dashboard" className="text-sm font-medium text-slate-700 hover:text-brand-600">Dashboard</Link>
      <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Log out</button>
    </>
  );
  return (
    <>
      <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-brand-600">Log in</Link>
      <Link href="/register" className="btn-primary !py-2 text-sm">Get started</Link>
    </>
  );
}
