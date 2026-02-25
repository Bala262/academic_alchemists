"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Mic, MicOff, Wand2, Save, RotateCcw, Volume2, FileText, CheckCircle } from "lucide-react";
import type { Patient } from "@/types";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpeechRecognition: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webkitSpeechRecognition: any;
  }
}

export default function ScribingPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [soap, setSoap] = useState({ subjective: "", objective: "", assessment: "", plan: "" });
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const supabase = createClient();

  const loadPatients = useCallback(async (cid: string) => {
    const { data } = await supabase.from("patients").select("id, full_name").eq("clinic_id", cid).order("full_name");
    setPatients((data || []) as Patient[]);
  }, [supabase]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) setSpeechSupported(false);
    }
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
      if (profile?.clinic_id) {
        setClinicId(profile.clinic_id);
        loadPatients(profile.clinic_id);
      }
    }
    init();
  }, [loadPatients, supabase]);

  function startRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    let finalTranscript = transcript;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + " ";
        } else {
          interim = event.results[i][0].transcript;
        }
      }
      setTranscript(finalTranscript + interim);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
      setTranscript(finalTranscript);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setSaved(false);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }

  async function generateSOAP() {
    if (!transcript.trim()) return;
    setGenerating(true);
    setSaved(false);

    const response = await fetch("/api/ai/soap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript }),
    });

    if (response.ok) {
      const data = await response.json();
      setSoap(data);
    }
    setGenerating(false);
  }

  async function saveNote() {
    if (!clinicId || !userId || !soap.subjective) return;
    setSaving(true);
    await supabase.from("soap_notes").insert({
      clinic_id: clinicId,
      patient_id: selectedPatient || null,
      doctor_id: userId,
      subjective: soap.subjective,
      objective: soap.objective,
      assessment: soap.assessment,
      plan: soap.plan,
      raw_transcript: transcript,
    });
    setSaved(true);
    setSaving(false);
  }

  function resetAll() {
    stopRecording();
    setTranscript("");
    setSoap({ subjective: "", objective: "", assessment: "", plan: "" });
    setSaved(false);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mic className="w-6 h-6 text-primary" /> Ambient Clinical Scribing
        </h1>
        <p className="text-gray-500 text-sm">Voice-to-SOAP note generation using Web Speech API + AI</p>
      </div>

      {!speechSupported && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
          ⚠️ Web Speech API not supported in this browser. Please use Chrome or Edge.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="w-5 h-5" /> Recording Console
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Patient (optional)</Label>
                <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                  <SelectTrigger><SelectValue placeholder="Select patient..." /></SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col items-center py-6 gap-4">
                <div className="relative">
                  {isRecording && (
                    <div className="absolute inset-0 rounded-full bg-red-400 recording-ring" />
                  )}
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!speechSupported}
                    className={`relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      isRecording
                        ? "bg-red-500 hover:bg-red-600 scale-110"
                        : "bg-primary hover:bg-primary/90"
                    }`}
                  >
                    {isRecording ? (
                      <MicOff className="w-8 h-8 text-white" />
                    ) : (
                      <Mic className="w-8 h-8 text-white" />
                    )}
                  </button>
                </div>
                <div className="text-center">
                  {isRecording ? (
                    <Badge variant="destructive" className="animate-pulse">● Recording...</Badge>
                  ) : (
                    <p className="text-sm text-gray-500">Click to start recording the consultation</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Live Transcript</Label>
                <Textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Transcript will appear here as you speak... You can also type or edit directly."
                  rows={8}
                  className="text-sm font-mono"
                />
                <p className="text-xs text-gray-400">{transcript.split(" ").filter(Boolean).length} words</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={generateSOAP} disabled={generating || !transcript.trim()} className="flex-1">
                  <Wand2 className="w-4 h-4 mr-2" />
                  {generating ? "Generating SOAP..." : "Generate SOAP Note"}
                </Button>
                <Button variant="outline" onClick={resetAll}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" /> SOAP Note
                {saved && <Badge variant="success" className="ml-auto"><CheckCircle className="w-3 h-3 mr-1" />Saved</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {generating ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  <span className="ml-3 text-gray-500">AI is generating your SOAP note...</span>
                </div>
              ) : (
                <>
                  {["subjective", "objective", "assessment", "plan"].map((field) => (
                    <div key={field} className="space-y-1">
                      <Label className="uppercase text-xs font-bold text-gray-500 tracking-wider">
                        {field === "subjective" ? "S — Subjective" :
                         field === "objective" ? "O — Objective" :
                         field === "assessment" ? "A — Assessment" : "P — Plan"}
                      </Label>
                      <Textarea
                        value={soap[field as keyof typeof soap]}
                        onChange={(e) => setSoap({ ...soap, [field]: e.target.value })}
                        placeholder={`${field.charAt(0).toUpperCase() + field.slice(1)} findings...`}
                        rows={3}
                        className="text-sm"
                      />
                    </div>
                  ))}
                  <Button
                    onClick={saveNote}
                    disabled={saving || !soap.subjective}
                    className="w-full"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : "Save to EMR"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
