import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

// NextAuth passes an absolute callbackUrl; keep only same-site paths.
function safeCallback(cb?: string) {
  try {
    const base = new URL(process.env.NEXTAUTH_URL ?? "http://localhost:3000");
    const u = new URL(cb ?? "/dashboard", base);
    return u.origin === base.origin ? u.pathname + u.search : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

export default function Page({ searchParams }: { searchParams: { callbackUrl?: string } }) {
  return <AuthShell title="Welcome back" subtitle="Log in to see your trips."><LoginForm callbackUrl={safeCallback(searchParams.callbackUrl)} /></AuthShell>;
}
