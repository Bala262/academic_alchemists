import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Calendar, Mic, Brain, Pill, Package,
  Receipt, BarChart3, Video, MessageCircle, Scan, Shield,
  TrendingUp, AlertTriangle, CheckCircle, Clock
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*, clinics(*)")
    .eq("id", user.id)
    .single();

  const clinicId = profile?.clinic_id;

  const today = new Date().toISOString().split("T")[0];

  const [patientsRes, todayApptRes, lowStockRes, pendingBillRes] = await Promise.all([
    clinicId ? supabase.from("patients").select("id", { count: "exact" }).eq("clinic_id", clinicId) : Promise.resolve({ count: 0 }),
    clinicId ? supabase.from("appointments").select("*, patients(full_name)").eq("clinic_id", clinicId).eq("appointment_date", today).order("appointment_time") : Promise.resolve({ data: [] }),
    clinicId ? supabase.from("inventory_items").select("id", { count: "exact" }).eq("clinic_id", clinicId).lt("quantity", 5) : Promise.resolve({ count: 0 }),
    clinicId ? supabase.from("invoices").select("id", { count: "exact" }).eq("clinic_id", clinicId).eq("status", "draft") : Promise.resolve({ count: 0 }),
  ]);

  const totalPatients = patientsRes.count || 0;
  const todayAppointments = (todayApptRes.data as Array<{ id: string; appointment_time: string; status: string; patients: { full_name: string } | null; chief_complaint: string | null }>) || [];
  const pendingBills = pendingBillRes.count || 0;

  const featureCards = [
    { href: "/dashboard/patients", icon: Users, label: "Patients (EMR)", desc: "Digital records", color: "bg-blue-500" },
    { href: "/dashboard/appointments", icon: Calendar, label: "Scheduling", desc: "Smart appointments", color: "bg-purple-500" },
    { href: "/dashboard/scribing", icon: Mic, label: "AI Scribing", desc: "Voice documentation", color: "bg-red-500" },
    { href: "/dashboard/diagnostics", icon: Brain, label: "Diagnostics", desc: "AI-powered support", color: "bg-green-500" },
    { href: "/dashboard/medications", icon: Pill, label: "Medications", desc: "Prescriptions", color: "bg-orange-500" },
    { href: "/dashboard/face-checkin", icon: Scan, label: "Face Check-in", desc: "AI recognition", color: "bg-pink-500" },
    { href: "/dashboard/inventory", icon: Package, label: "Inventory", desc: "Stock tracking", color: "bg-yellow-500" },
    { href: "/dashboard/billing", icon: Receipt, label: "GST Billing", desc: "Compliance billing", color: "bg-teal-500" },
    { href: "/dashboard/telemedicine", icon: Video, label: "Telemedicine", desc: "Video consults", color: "bg-indigo-500" },
    { href: "/dashboard/whatsapp", icon: MessageCircle, label: "WhatsApp", desc: "Patient messaging", color: "bg-green-600" },
    { href: "/dashboard/abdm", icon: Shield, label: "ABDM", desc: "Health ID integration", color: "bg-blue-600" },
    { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics", desc: "Insights & reports", color: "bg-gray-600" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
          {profile?.full_name?.split(" ")[0] || "Doctor"} 👋
        </h1>
        <p className="text-gray-500">{formatDate(new Date())} — {(profile?.clinics as { name?: string } | null)?.name || "Your Clinic"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Patients</p>
                <p className="text-3xl font-bold">{totalPatients}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Today&apos;s Appointments</p>
                <p className="text-3xl font-bold">{todayAppointments.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Bills</p>
                <p className="text-3xl font-bold">{pendingBills}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Receipt className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">System Status</p>
                <p className="text-sm font-bold text-green-600">All Systems OK</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Today&apos;s Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayAppointments.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Calendar className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>No appointments today</p>
                  <Link href="/dashboard/appointments" className="text-primary text-sm hover:underline">
                    Schedule one →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayAppointments.map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">
                            {apt.patients?.full_name?.charAt(0) || "?"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{apt.patients?.full_name || "Unknown"}</p>
                          <p className="text-xs text-gray-500">{apt.chief_complaint || "General consultation"}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatTime(apt.appointment_time)}</p>
                        <Badge variant={
                          apt.status === "completed" ? "success" :
                          apt.status === "in_progress" ? "info" :
                          apt.status === "cancelled" ? "destructive" : "secondary"
                        }>
                          {apt.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/dashboard/patients" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <Users className="w-5 h-5 text-blue-500" />
                <span className="text-sm">Register New Patient</span>
              </Link>
              <Link href="/dashboard/appointments" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <Calendar className="w-5 h-5 text-purple-500" />
                <span className="text-sm">Book Appointment</span>
              </Link>
              <Link href="/dashboard/scribing" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <Mic className="w-5 h-5 text-red-500" />
                <span className="text-sm">Start AI Scribing</span>
              </Link>
              <Link href="/dashboard/billing" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <Receipt className="w-5 h-5 text-teal-500" />
                <span className="text-sm">Create Invoice</span>
              </Link>
              <Link href="/dashboard/diagnostics" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <Brain className="w-5 h-5 text-green-500" />
                <span className="text-sm">Symptom Analysis</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          All Features
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featureCards.map((card) => (
            <Link key={card.href} href={card.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="pt-4 pb-4">
                  <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center mb-3`}>
                    <card.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-primary transition-colors">{card.label}</p>
                  <p className="text-xs text-gray-500">{card.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
