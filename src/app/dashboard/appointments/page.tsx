"use client";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar, Plus, Clock, User, Video, CheckCircle, XCircle, AlertCircle, Search } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import type { Appointment, Patient, UserProfile } from "@/types";

const STATUS_COLORS: Record<string, "success" | "info" | "warning" | "destructive" | "secondary"> = {
  scheduled: "secondary",
  in_progress: "info",
  completed: "success",
  cancelled: "destructive",
  no_show: "warning",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<UserProfile[]>([]);
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const [form, setForm] = useState({
    patient_id: "", doctor_id: "", appointment_date: new Date().toISOString().split("T")[0],
    appointment_time: "09:00", duration_minutes: 30, type: "in_person" as "in_person" | "telemedicine",
    chief_complaint: "", notes: "",
  });

  const supabase = createClient();

  const loadAppointments = useCallback(async (cid: string) => {
    const { data } = await supabase
      .from("appointments")
      .select("*, patients(full_name, phone), doctor:user_profiles(full_name)")
      .eq("clinic_id", cid)
      .eq("appointment_date", selectedDate)
      .order("appointment_time");
    setAppointments((data || []) as Appointment[]);
    setLoading(false);
  }, [selectedDate, supabase]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setCurrentUserId(user.id);
      const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
      if (profile?.clinic_id) {
        setClinicId(profile.clinic_id);
        const [{ data: pats }, { data: docs }] = await Promise.all([
          supabase.from("patients").select("id, full_name, phone").eq("clinic_id", profile.clinic_id).order("full_name"),
          supabase.from("user_profiles").select("id, full_name, role").eq("clinic_id", profile.clinic_id).eq("role", "doctor"),
        ]);
        setPatients((pats || []) as Patient[]);
        setDoctors((docs || []) as UserProfile[]);
        loadAppointments(profile.clinic_id);
      }
    }
    init();
  }, [loadAppointments, supabase]);

  useEffect(() => {
    if (clinicId) loadAppointments(clinicId);
  }, [selectedDate, clinicId, loadAppointments]);

  async function handleSave() {
    if (!clinicId) return;
    setSaving(true);
    setError("");
    const { error } = await supabase.from("appointments").insert({
      ...form,
      clinic_id: clinicId,
      doctor_id: form.doctor_id || currentUserId,
      status: "scheduled",
    });
    if (error) setError(error.message);
    else {
      setShowForm(false);
      loadAppointments(clinicId);
    }
    setSaving(false);
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from("appointments").update({ status }).eq("id", id);
    if (clinicId) loadAppointments(clinicId);
  }

  const timeSlots = Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 9;
    const minute = i % 2 === 0 ? "00" : "30";
    return `${String(hour).padStart(2, "0")}:${minute}`;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" /> Smart Scheduling
          </h1>
          <p className="text-gray-500 text-sm">{appointments.length} appointments on {formatDate(selectedDate)}</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4" /> Book Appointment</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Book New Appointment</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-md text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
              <div className="space-y-2">
                <Label>Patient *</Label>
                <Select value={form.patient_id} onValueChange={(v) => setForm({ ...form, patient_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {doctors.length > 0 && (
                <div className="space-y-2">
                  <Label>Doctor</Label>
                  <Select value={form.doctor_id} onValueChange={(v) => setForm({ ...form, doctor_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.full_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Time *</Label>
                  <Select value={form.appointment_time} onValueChange={(v) => setForm({ ...form, appointment_time: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{timeSlots.map((t) => <SelectItem key={t} value={t}>{formatTime(t)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Duration (min)</Label>
                  <Select value={String(form.duration_minutes)} onValueChange={(v) => setForm({ ...form, duration_minutes: parseInt(v) })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[15, 30, 45, 60].map((d) => <SelectItem key={d} value={String(d)}>{d} min</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as "in_person" | "telemedicine" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_person">In Person</SelectItem>
                      <SelectItem value="telemedicine">Telemedicine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Chief Complaint</Label>
                <Input placeholder="Fever, headache..." value={form.chief_complaint} onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea placeholder="Additional notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={saving || !form.patient_id} className="flex-1">
                  {saving ? "Booking..." : "Book Appointment"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Label>Date:</Label>
          <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-44" />
        </div>
        <div className="flex gap-2">
          {["scheduled", "in_progress", "completed", "cancelled"].map((s) => (
            <Badge key={s} variant={STATUS_COLORS[s]} className="cursor-pointer capitalize">{s.replace("_", " ")}</Badge>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Calendar className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p>No appointments on this date</p>
          <Button variant="link" onClick={() => setShowForm(true)}>Schedule one →</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <Card key={apt.id} className={apt.status === "in_progress" ? "border-primary" : ""}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center w-16">
                      <p className="text-lg font-bold text-primary">{formatTime(apt.appointment_time)}</p>
                      <p className="text-xs text-gray-400">{apt.duration_minutes}min</p>
                    </div>
                    <div className="w-px h-10 bg-gray-200" />
                    <div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <p className="font-medium">{(apt.patient as unknown as { full_name: string } | undefined)?.full_name || "Unknown"}</p>
                        {apt.type === "telemedicine" && <Badge variant="info" className="text-xs"><Video className="w-3 h-3 mr-1" />Video</Badge>}
                      </div>
                      <p className="text-sm text-gray-500">{apt.chief_complaint || "General consultation"}</p>
                      {apt.doctor && <p className="text-xs text-gray-400">Dr. {(apt.doctor as unknown as { full_name: string }).full_name}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={STATUS_COLORS[apt.status]} className="capitalize">{apt.status.replace("_", " ")}</Badge>
                    <div className="flex gap-1">
                      {apt.status === "scheduled" && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(apt.id, "in_progress")}>
                          <Clock className="w-3 h-3 mr-1" />Start
                        </Button>
                      )}
                      {apt.status === "in_progress" && (
                        <Button size="sm" onClick={() => updateStatus(apt.id, "completed")}>
                          <CheckCircle className="w-3 h-3 mr-1" />Done
                        </Button>
                      )}
                      {["scheduled", "in_progress"].includes(apt.status) && (
                        <Button size="sm" variant="outline" className="text-red-500 hover:text-red-700" onClick={() => updateStatus(apt.id, "cancelled")}>
                          <XCircle className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
