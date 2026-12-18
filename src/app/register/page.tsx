import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export default function Page() {
  return <AuthShell title="Create your account" subtitle="Start planning smarter trips."><RegisterForm /></AuthShell>;
}
