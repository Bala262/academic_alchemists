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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Plus, Search, Phone, Mail, Calendar, Droplets, Edit, Eye, AlertCircle } from "lucide-react";
import { formatDate, calculateAge } from "@/lib/utils";
import type { Patient } from "@/types";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "", date_of_birth: "", gender: "male" as "male" | "female" | "other",
    phone: "", email: "", address: "", blood_group: "", abha_id: "",
    emergency_contact: "", allergies: "", chronic_conditions: "",
  });

  const supabase = createClient();

  const loadPatients = useCallback(async (cid: string) => {
    setLoading(true);
    const { data } = await supabase
      .from("patients")
      .select("*")
      .eq("clinic_id", cid)
      .ilike("full_name", `%${search}%`)
      .order("created_at", { ascending: false });
    setPatients(data || []);
    setLoading(false);
  }, [search, supabase]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
      if (profile?.clinic_id) {
        setClinicId(profile.clinic_id);
        loadPatients(profile.clinic_id);
      }
    }
    init();
  }, [loadPatients, supabase]);

  useEffect(() => {
    if (clinicId) loadPatients(clinicId);
  }, [search, clinicId, loadPatients]);

  async function handleSave() {
    if (!clinicId) return;
    setSaving(true);
    setError("");
    const { error } = await supabase.from("patients").insert({
      ...form,
      clinic_id: clinicId,
      blood_group: form.blood_group || null,
      abha_id: form.abha_id || null,
      email: form.email || null,
      address: form.address || null,
      emergency_contact: form.emergency_contact || null,
      allergies: form.allergies || null,
      chronic_conditions: form.chronic_conditions || null,
    });
    if (error) { setError(error.message); }
    else {
      setShowForm(false);
      setForm({ full_name: "", date_of_birth: "", gender: "male", phone: "", email: "", address: "", blood_group: "", abha_id: "", emergency_contact: "", allergies: "", chronic_conditions: "" });
      loadPatients(clinicId);
    }
    setSaving(false);
  }

  const filtered = patients.filter((p) =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" /> Digital EMR — Patients
          </h1>
          <p className="text-gray-500 text-sm">{patients.length} total patients</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4" /> New Patient</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Register New Patient</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-md text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label>Full Name *</Label>
                  <Input placeholder="Ravi Kumar" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth *</Label>
                  <Input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Gender *</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as "male" | "female" | "other" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="patient@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={form.blood_group} onValueChange={(v) => setForm({ ...form, blood_group: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                        <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>ABHA ID</Label>
                  <Input placeholder="12-3456-7890-1234" value={form.abha_id} onChange={(e) => setForm({ ...form, abha_id: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Address</Label>
                  <Input placeholder="123 Main Street, Mumbai" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact</Label>
                  <Input placeholder="+91 99999 88888" value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Allergies</Label>
                  <Input placeholder="Penicillin, Sulfa drugs" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Chronic Conditions</Label>
                  <Textarea placeholder="Diabetes Type 2, Hypertension" value={form.chronic_conditions} onChange={(e) => setForm({ ...form, chronic_conditions: e.target.value })} rows={2} />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSave} disabled={saving || !form.full_name || !form.phone || !form.date_of_birth} className="flex-1">
                  {saving ? "Saving..." : "Register Patient"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Search by name or phone..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Users className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p>No patients found</p>
          <Button variant="link" onClick={() => setShowForm(true)}>Register first patient →</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((patient) => (
            <Card key={patient.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedPatient(patient)}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">{patient.full_name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold">{patient.full_name}</p>
                      <p className="text-sm text-gray-500">
                        {calculateAge(patient.date_of_birth)} yrs • {patient.gender}
                      </p>
                    </div>
                  </div>
                  {patient.blood_group && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-red-500" />
                      {patient.blood_group}
                    </Badge>
                  )}
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3 h-3" />
                    {patient.phone}
                  </div>
                  {patient.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {patient.email}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    Registered {formatDate(patient.created_at)}
                  </div>
                </div>
                {patient.allergies && (
                  <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
                    ⚠️ Allergies: {patient.allergies}
                  </div>
                )}
                {patient.abha_id && (
                  <Badge variant="info" className="mt-2 text-xs">ABHA: {patient.abha_id}</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedPatient && (
        <Dialog open={!!selectedPatient} onOpenChange={() => setSelectedPatient(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="font-bold text-primary">{selectedPatient.full_name.charAt(0)}</span>
                </div>
                {selectedPatient.full_name}
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="history">Medical History</TabsTrigger>
                <TabsTrigger value="contact">Contact</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-gray-500">Age</p><p className="font-medium">{calculateAge(selectedPatient.date_of_birth)} years</p></div>
                  <div><p className="text-xs text-gray-500">Gender</p><p className="font-medium capitalize">{selectedPatient.gender}</p></div>
                  <div><p className="text-xs text-gray-500">Date of Birth</p><p className="font-medium">{formatDate(selectedPatient.date_of_birth)}</p></div>
                  <div><p className="text-xs text-gray-500">Blood Group</p><p className="font-medium">{selectedPatient.blood_group || "Not recorded"}</p></div>
                  <div><p className="text-xs text-gray-500">ABHA ID</p><p className="font-medium">{selectedPatient.abha_id || "Not linked"}</p></div>
                  <div><p className="text-xs text-gray-500">Registered</p><p className="font-medium">{formatDate(selectedPatient.created_at)}</p></div>
                </div>
              </TabsContent>
              <TabsContent value="history" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Allergies</p>
                    <p className="mt-1 p-2 bg-red-50 rounded text-sm">{selectedPatient.allergies || "None recorded"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Chronic Conditions</p>
                    <p className="mt-1 p-2 bg-yellow-50 rounded text-sm">{selectedPatient.chronic_conditions || "None recorded"}</p>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="contact" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <div><p className="text-xs text-gray-500">Phone</p><p className="font-medium">{selectedPatient.phone}</p></div>
                  <div><p className="text-xs text-gray-500">Email</p><p className="font-medium">{selectedPatient.email || "Not provided"}</p></div>
                  <div><p className="text-xs text-gray-500">Address</p><p className="font-medium">{selectedPatient.address || "Not provided"}</p></div>
                  <div><p className="text-xs text-gray-500">Emergency Contact</p><p className="font-medium">{selectedPatient.emergency_contact || "Not provided"}</p></div>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
