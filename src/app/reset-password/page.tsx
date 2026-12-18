import Link from "next/link";
import AuthShell, { Notice } from "@/components/auth/AuthShell";
import ResetForm from "@/components/auth/ResetForm";

export default function Page({ searchParams }: { searchParams: { token?: string; email?: string } }) {
  const { token, email } = searchParams;
  return (
    <AuthShell title="Set a new password">
      {token && email ? <ResetForm token={token} email={email} /> : (<><Notice type="error">This reset link is incomplete.</Notice><Link href="/forgot-password" className="text-sm text-brand-600">Request a new link</Link></>)}
    </AuthShell>
  );
}
