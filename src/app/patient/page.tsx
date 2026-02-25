"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Pill, Receipt, FileText, Phone, Bell } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import Link from "next/link";

export default function PatientDashboard() {
  const [patientData, setPatientData] = useState<{
    name: string;
    nextAppointment: { date: string; time: string; doctor: string } | null;
    recentPrescriptions: number;
    pendingBills: number;
  }>({ name: "Patient", nextAppointment: null, recentPrescriptions: 0, pendingBills: 0 });

  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("user_profiles").select("full_name").eq("id", user.id).single();
      setPatientData((prev) => ({ ...prev, name: profile?.full_name || "Patient" }));
    }
    load();
  }, [supabase]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Hello, {patientData.name.split(" ")[0]} 👋</h1>
        <p className="text-gray-500 text-sm">Your health dashboard — {formatDate(new Date())}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Next Appointment", value: "Tomorrow", icon: Calendar, color: "text-blue-600", bg: "bg-blue-100", href: "/patient/appointments" },
          { label: "Prescriptions", value: "3 Active", icon: Pill, color: "text-green-600", bg: "bg-green-100", href: "/patient/prescriptions" },
          { label: "Pending Bills", value: "₹0", icon: Receipt, color: "text-orange-600", bg: "bg-orange-100", href: "/patient/bills" },
          { label: "Health Records", value: "12 files", icon: FileText, color: "text-purple-600", bg: "bg-purple-100", href: "/patient/records" },
        ].map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${card.bg} rounded-full flex items-center justify-center`}>
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{card.label}</p>
                    <p className="font-bold">{card.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" />Upcoming Appointments</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { date: "2026-02-27", time: "10:30", doctor: "Dr. Rajesh Kumar", type: "General Consultation", status: "scheduled" },
                { date: "2026-03-05", time: "14:00", doctor: "Dr. Priya Singh", type: "Cardiology Follow-up", status: "scheduled" },
              ].map((apt, i) => (
                <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="text-center bg-primary/10 p-2 rounded-lg min-w-[50px]">
                    <p className="text-xs text-gray-500">{new Date(apt.date).toLocaleDateString("en-IN", { month: "short" })}</p>
                    <p className="text-lg font-bold text-primary">{new Date(apt.date).getDate()}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{apt.type}</p>
                    <p className="text-xs text-gray-500">{apt.doctor} • {formatTime(apt.time)}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">{apt.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5" />Health Reminders</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { message: "Take Metformin 500mg after dinner", time: "Tonight", type: "medication" },
                { message: "Blood sugar check due today", time: "Today", type: "test" },
                { message: "Annual health checkup overdue", time: "This week", type: "checkup" },
              ].map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${r.type === "medication" ? "bg-blue-500" : r.type === "test" ? "bg-orange-500" : "bg-red-500"}`} />
                  <div>
                    <p className="text-sm font-medium">{r.message}</p>
                    <p className="text-xs text-gray-400">{r.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Emergency Contacts</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
              <Phone className="w-4 h-4 text-red-600" />
              <div>
                <p className="text-xs text-gray-500">Emergency</p>
                <p className="font-bold text-red-600">112</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
              <Phone className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Clinic</p>
                <p className="font-bold text-blue-600">+91 98765 43210</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
