import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PatientSidebar } from "@/components/layout/sidebar";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("user_profiles").select("full_name, role").eq("id", user.id).single();
  if (profile?.role !== "patient") redirect("/dashboard");

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <PatientSidebar userName={profile?.full_name || user.email || "Patient"} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
