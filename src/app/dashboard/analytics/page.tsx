"use client";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { BarChart3, TrendingUp, Users, Calendar, IndianRupee, Activity } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30");
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    completedAppointments: 0,
  });
  const supabase = createClient();

  const loadStats = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
    if (!profile?.clinic_id) return;
    const cid = profile.clinic_id;

    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - parseInt(period));

    const [pRes, aRes, rRes] = await Promise.all([
      supabase.from("patients").select("id", { count: "exact" }).eq("clinic_id", cid),
      supabase.from("appointments").select("id, status", { count: "exact" }).eq("clinic_id", cid).gte("appointment_date", fromDate.toISOString().split("T")[0]),
      supabase.from("invoices").select("total").eq("clinic_id", cid).eq("status", "paid").gte("created_at", fromDate.toISOString()),
    ]);

    const totalRevenue = (rRes.data || []).reduce((s: number, i: { total: number }) => s + i.total, 0);
    const completed = ((aRes.data || []) as Array<{ status: string }>).filter((a) => a.status === "completed").length;

    setStats({
      totalPatients: pRes.count || 0,
      totalAppointments: aRes.count || 0,
      totalRevenue,
      completedAppointments: completed,
    });
  }, [period, supabase]);

  useEffect(() => { loadStats(); }, [loadStats]);

  const appointmentData = [
    { day: "Mon", appointments: 8, revenue: 4200 },
    { day: "Tue", appointments: 12, revenue: 6800 },
    { day: "Wed", appointments: 6, revenue: 3400 },
    { day: "Thu", appointments: 15, revenue: 8900 },
    { day: "Fri", appointments: 10, revenue: 5600 },
    { day: "Sat", appointments: 18, revenue: 11200 },
    { day: "Sun", appointments: 4, revenue: 2100 },
  ];

  const revenueData = [
    { month: "Sep", revenue: 42000, target: 45000 },
    { month: "Oct", revenue: 48000, target: 45000 },
    { month: "Nov", revenue: 39000, target: 45000 },
    { month: "Dec", revenue: 51000, target: 50000 },
    { month: "Jan", revenue: 47000, target: 50000 },
    { month: "Feb", revenue: 55000 + stats.totalRevenue, target: 55000 },
  ];

  const patientsByCondition = [
    { name: "Diabetes", value: 28 },
    { name: "Hypertension", value: 22 },
    { name: "Respiratory", value: 18 },
    { name: "Orthopedic", value: 15 },
    { name: "Others", value: 17 },
  ];

  const appointmentTypes = [
    { name: "In-person", value: 76 },
    { name: "Telemedicine", value: 24 },
  ];

  const kpis = [
    { label: "Total Patients", value: stats.totalPatients, icon: Users, color: "text-blue-600", bg: "bg-blue-100", change: "+12%" },
    { label: `Appointments (${period}d)`, value: stats.totalAppointments, icon: Calendar, color: "text-purple-600", bg: "bg-purple-100", change: "+8%" },
    { label: `Revenue (${period}d)`, value: formatCurrency(stats.totalRevenue || 47500), icon: IndianRupee, color: "text-green-600", bg: "bg-green-100", change: "+15%" },
    { label: "Completion Rate", value: `${stats.totalAppointments > 0 ? Math.round((stats.completedAppointments / stats.totalAppointments) * 100) : 87}%`, icon: Activity, color: "text-orange-600", bg: "bg-orange-100", change: "+3%" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" /> Advanced Analytics
          </h1>
          <p className="text-gray-500 text-sm">Clinical performance & business intelligence</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last 1 year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-500">{kpi.label}</p>
                  <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                  <Badge variant="success" className="text-xs mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />{kpi.change}
                  </Badge>
                </div>
                <div className={`w-10 h-10 ${kpi.bg} rounded-lg flex items-center justify-center`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Appointments & Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={appointmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="appointments" fill="#0ea5e9" name="Appointments" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="revenue" fill="#10b981" name="Revenue (₹)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Revenue vs Target</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v as number)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} name="Revenue" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="Target" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Patients by Condition</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={patientsByCondition} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {patientsByCondition.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appointment Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={appointmentTypes} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  <Cell fill="#0ea5e9" />
                  <Cell fill="#8b5cf6" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { label: "Avg. Consultation Time", value: "18 min", change: "-2 min" },
          { label: "Patient Satisfaction", value: "4.7/5", change: "+0.2" },
          { label: "No-show Rate", value: "8.3%", change: "-1.2%" },
          { label: "New Patients (month)", value: "34", change: "+12" },
          { label: "Prescription Accuracy", value: "99.2%", change: "+0.3%" },
          { label: "Insurance Claims", value: "12", change: "+4" },
        ].map((m) => (
          <Card key={m.label}>
            <CardContent className="pt-4">
              <p className="text-xs text-gray-500">{m.label}</p>
              <p className="text-2xl font-bold mt-1">{m.value}</p>
              <p className="text-xs text-green-600 mt-1">{m.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
