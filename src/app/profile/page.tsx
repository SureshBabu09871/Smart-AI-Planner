import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import ProfileForm from "@/components/auth/ProfileForm";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?callbackUrl=/profile");
  await connectDB();
  const user = await User.findById(session.user.id).lean();
  if (!user) redirect("/login");
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold">Your profile</h1>
        <div className="card"><ProfileForm email={user.email} defaults={{ name: user.name, profileImage: user.profileImage ?? "" }} /></div>
      </main>
    </>
  );
}
