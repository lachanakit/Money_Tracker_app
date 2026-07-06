import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Navbar from "@/components/Navbar";
import { mapProfileRow, type Profile, type ProfileRow } from "@/types";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, created_at")
    .eq("id", userData.user.id)
    .single();

  let profile: Profile;

  if (profileError || !profileRow) {
    profile = {
      id: userData.user.id,
      email: userData.user.email ?? "",
      fullName: null,
      avatarUrl: null,
      createdAt: userData.user.created_at,
    };
  } else {
    profile = mapProfileRow(profileRow as ProfileRow);
  }

  return (
    <div className="min-h-screen">
      <Navbar profile={profile} />
      <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
    </div>
  );
}
