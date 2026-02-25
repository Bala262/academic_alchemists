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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pill, Plus, Wand2, Printer, Trash2, Search, AlertCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Patient, PrescriptionMedication } from "@/types";

interface Prescription {
  id: string;
  created_at: string;
  diagnosis: string;
  medications: PrescriptionMedication[];
  notes: string | null;
  patients: { full_name: string } | null;
}

export default function MedicationsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [form, setForm] = useState({
    patient_id: "",
    diagnosis: "",
    notes: "",
    medications: [] as PrescriptionMedication[],
  });

  const [newMed, setNewMed] = useState({ name: "", dosage: "", frequency: "", duration: "", instructions: "" });
  const supabase = createClient();

  const loadPrescriptions = useCallback(async (cid: string) => {
    const { data } = await supabase
      .from("prescriptions")
      .select("*, patients(full_name)")
      .eq("clinic_id", cid)
      .order("created_at", { ascending: false })
      .limit(20);
    setPrescriptions((data || []) as Prescription[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
      if (profile?.clinic_id) {
        setClinicId(profile.clinic_id);
        const { data: pats } = await supabase.from("patients").select("id, full_name, date_of_birth, allergies, chronic_conditions").eq("clinic_id", profile.clinic_id).order("full_name");
        setPatients((pats || []) as Patient[]);
        loadPrescriptions(profile.clinic_id);
      }
    }
    init();
  }, [loadPrescriptions, supabase]);

  async function getAISuggestions() {
    if (!form.diagnosis) return;
    setAiLoading(true);
    const patient = patients.find((p) => p.id === form.patient_id);
    const response = await fetch("/api/ai/medications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diagnosis: form.diagnosis,
        patientAge: patient?.date_of_birth ? Math.floor((Date.now() - new Date(patient.date_of_birth).getTime()) / (1000 * 60 * 60 * 24 * 365)) : null,
        allergies: patient?.allergies || "",
        conditions: patient?.chronic_conditions || "",
      }),
    });
    if (response.ok) {
      const data = await response.json();
      setForm({ ...form, medications: data.medications || [] });
    }
    setAiLoading(false);
  }

  function addMedication() {
    if (!newMed.name) return;
    setForm({ ...form, medications: [...form.medications, newMed] });
    setNewMed({ name: "", dosage: "", frequency: "", duration: "", instructions: "" });
  }

  async function savePrescription() {
    if (!clinicId || !userId || !form.diagnosis || form.medications.length === 0) return;
    setSaving(true);
    const { error } = await supabase.from("prescriptions").insert({
      clinic_id: clinicId,
      doctor_id: userId,
      patient_id: form.patient_id || null,
      diagnosis: form.diagnosis,
      medications: form.medications,
      notes: form.notes || null,
    });
    if (!error) {
      setShowForm(false);
      setForm({ patient_id: "", diagnosis: "", notes: "", medications: [] });
      loadPrescriptions(clinicId);
    }
    setSaving(false);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Pill className="w-6 h-6 text-primary" /> Medication Assistant
          </h1>
          <p className="text-gray-500 text-sm">AI-powered prescription generation & drug management</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> New Prescription</Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />)}</div>
      ) : prescriptions.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Pill className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p>No prescriptions yet</p>
          <Button variant="link" onClick={() => setShowForm(true)}>Create first prescription →</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map((rx) => (
            <Card key={rx.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedPrescription(rx)}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{rx.patients?.full_name || "General Prescription"}</p>
                      <Badge variant="secondary">{rx.medications.length} medication{rx.medications.length !== 1 ? "s" : ""}</Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Diagnosis: {rx.diagnosis}</p>
                    <p className="text-xs text-gray-400">{formatDate(rx.created_at)}</p>
                  </div>
                  <div className="flex gap-1 text-sm text-gray-500">
                    {rx.medications.slice(0, 3).map((m, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{m.name}</Badge>
                    ))}
                    {rx.medications.length > 3 && <Badge variant="outline" className="text-xs">+{rx.medications.length - 3}</Badge>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Prescription</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <Select value={form.patient_id} onValueChange={(v) => setForm({ ...form, patient_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Diagnosis *</Label>
                <Input placeholder="e.g. Acute bronchitis" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={getAISuggestions} disabled={aiLoading || !form.diagnosis} className="flex items-center gap-2">
                <Wand2 className="w-4 h-4" />
                {aiLoading ? "Getting suggestions..." : "Get AI Medication Suggestions"}
              </Button>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <Label className="font-medium">Medications</Label>
              {form.medications.map((med, i) => (
                <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{med.name} — {med.dosage}</p>
                    <p className="text-xs text-gray-500">{med.frequency} × {med.duration}</p>
                    {med.instructions && <p className="text-xs text-blue-600">{med.instructions}</p>}
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setForm({ ...form, medications: form.medications.filter((_, j) => j !== i) })}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}

              <div className="border-t pt-3 space-y-2">
                <p className="text-xs text-gray-500 font-medium">Add medication manually:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Drug name" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} />
                  <Input placeholder="Dosage (e.g. 500mg)" value={newMed.dosage} onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })} />
                  <Input placeholder="Frequency (e.g. TID)" value={newMed.frequency} onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })} />
                  <Input placeholder="Duration (e.g. 5 days)" value={newMed.duration} onChange={(e) => setNewMed({ ...newMed, duration: e.target.value })} />
                  <Input className="col-span-2" placeholder="Special instructions" value={newMed.instructions} onChange={(e) => setNewMed({ ...newMed, instructions: e.target.value })} />
                </div>
                <Button size="sm" variant="outline" onClick={addMedication} disabled={!newMed.name}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Additional Notes</Label>
              <Textarea placeholder="Follow-up instructions, dietary advice..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            </div>

            <div className="flex gap-2">
              <Button onClick={savePrescription} disabled={saving || !form.diagnosis || form.medications.length === 0} className="flex-1">
                {saving ? "Saving..." : "Save Prescription"}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {selectedPrescription && (
        <Dialog open={!!selectedPrescription} onOpenChange={() => setSelectedPrescription(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Prescription — {selectedPrescription.patients?.full_name || "Patient"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Diagnosis</p>
                <p className="font-medium">{selectedPrescription.diagnosis}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Medications</p>
                {selectedPrescription.medications.map((med, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{med.name}</p>
                      <Badge variant="outline">{med.dosage}</Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{med.frequency} — {med.duration}</p>
                    {med.instructions && <p className="text-xs text-blue-600 mt-1">{med.instructions}</p>}
                  </div>
                ))}
              </div>
              {selectedPrescription.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notes</p>
                  <p className="text-sm">{selectedPrescription.notes}</p>
                </div>
              )}
              <p className="text-xs text-gray-400">Prescribed on {formatDate(selectedPrescription.created_at)}</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
