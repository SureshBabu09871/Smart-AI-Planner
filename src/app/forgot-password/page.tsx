import AuthShell from "@/components/auth/AuthShell";
import ForgotForm from "@/components/auth/ForgotForm";

export default function Page() {
  return <AuthShell title="Forgot password?" subtitle="Enter your email and we'll send a reset link."><ForgotForm /></AuthShell>;
}
