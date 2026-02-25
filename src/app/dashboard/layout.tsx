import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import type { UserRole } from "@/types";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*, clinics(name)")
    .eq("id", user.id)
    .single();

  if (profile?.role === "patient") redirect("/patient");

  const clinicName = (profile?.clinics as { name?: string } | null)?.name || "My Clinic";

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar
        userRole={(profile?.role as UserRole) || "doctor"}
        userName={profile?.full_name || user.email || "User"}
        clinicName={clinicName}
      />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
