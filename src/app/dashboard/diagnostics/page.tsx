"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Brain, Plus, X, Send, MessageCircle, AlertCircle, Stethoscope, BookOpen } from "lucide-react";
import type { DiagnosticResult, Message } from "@/types";

const PROBABILITY_COLORS = {
  high: "destructive",
  medium: "warning",
  low: "secondary",
} as const;

export default function DiagnosticsPage() {
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomInput, setSymptomInput] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientNotes, setPatientNotes] = useState("");
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"symptoms" | "chat">("symptoms");

  function addSymptom() {
    const s = symptomInput.trim();
    if (s && !symptoms.includes(s)) {
      setSymptoms([...symptoms, s]);
      setSymptomInput("");
    }
  }

  async function analyzeDiagnostics() {
    if (symptoms.length === 0) return;
    setLoading(true);
    setResults([]);

    const response = await fetch("/api/ai/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symptoms, patientAge, patientNotes }),
    });

    if (response.ok) {
      const data = await response.json();
      setResults(data.diagnoses || []);
    }
    setLoading(false);
  }

  async function sendChatMessage() {
    const msg = chatInput.trim();
    if (!msg) return;
    setChatLoading(true);
    setChatInput("");

    const newMessages: Message[] = [...messages, { role: "user", content: msg, timestamp: new Date() }];
    setMessages(newMessages);

    const response = await fetch("/api/ai/symptom-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        context: `Patient age: ${patientAge || "unknown"}, symptoms so far: ${symptoms.join(", ")}`,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply, timestamp: new Date() }]);
    }
    setChatLoading(false);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" /> Diagnostic Support
        </h1>
        <p className="text-gray-500 text-sm">AI-powered differential diagnosis and symptom analysis</p>
      </div>

      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-sm text-amber-800">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <span>This is a clinical decision <strong>support tool</strong> only. Always apply clinical judgment. Not a substitute for medical diagnosis.</span>
      </div>

      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab("symptoms")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "symptoms" ? "border-primary text-primary" : "border-transparent text-gray-500"}`}
        >
          <Stethoscope className="w-4 h-4 inline mr-2" />Symptom Analysis
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "chat" ? "border-primary text-primary" : "border-transparent text-gray-500"}`}
        >
          <MessageCircle className="w-4 h-4 inline mr-2" />AI Symptom Chat
        </button>
      </div>

      {activeTab === "symptoms" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Enter Patient Symptoms</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient Age</Label>
                  <Input placeholder="e.g. 45" type="number" value={patientAge} onChange={(e) => setPatientAge(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Add Symptoms</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a symptom and press Enter..."
                    value={symptomInput}
                    onChange={(e) => setSymptomInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSymptom()}
                  />
                  <Button onClick={addSymptom} size="icon" variant="outline"><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

              {symptoms.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {symptoms.map((s) => (
                    <Badge key={s} variant="secondary" className="flex items-center gap-1 cursor-pointer" onClick={() => setSymptoms(symptoms.filter((x) => x !== s))}>
                      {s} <X className="w-3 h-3" />
                    </Badge>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label>Additional Clinical Notes</Label>
                <Textarea
                  placeholder="Duration, severity, associated conditions, medications..."
                  value={patientNotes}
                  onChange={(e) => setPatientNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <Button onClick={analyzeDiagnostics} disabled={loading || symptoms.length === 0} className="w-full">
                <Brain className="w-4 h-4 mr-2" />
                {loading ? "Analyzing..." : "Analyze Symptoms"}
              </Button>

              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-500">Common symptom examples:</p>
                <div className="flex flex-wrap gap-1">
                  {["fever", "headache", "cough", "chest pain", "fatigue", "nausea", "dizziness", "shortness of breath"].map((s) => (
                    <button
                      key={s}
                      onClick={() => !symptoms.includes(s) && setSymptoms([...symptoms, s])}
                      className="text-xs px-2 py-1 bg-gray-100 hover:bg-primary/10 hover:text-primary rounded transition-colors"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" /> Differential Diagnosis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  <p className="text-sm text-gray-500">Analyzing symptoms with AI...</p>
                </div>
              ) : results.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Brain className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>Enter symptoms and click Analyze</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((r, i) => (
                    <div key={i} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{r.condition}</p>
                          <p className="text-xs text-gray-500 font-mono">ICD-10: {r.icd_code}</p>
                        </div>
                        <Badge variant={PROBABILITY_COLORS[r.probability]} className="capitalize">
                          {r.probability} probability
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{r.reasoning}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "chat" && (
        <Card className="h-[600px] flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" /> AI Symptom Chat
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col overflow-hidden p-4">
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {messages.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>Ask me about patient symptoms, clinical presentations, or differential diagnoses</p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-lg p-3 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex gap-1">
                      {[0, 0.1, 0.2].map((d) => (
                        <div key={d} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Ask about symptoms, conditions, treatment..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !chatLoading && sendChatMessage()}
              />
              <Button onClick={sendChatMessage} disabled={chatLoading || !chatInput.trim()} size="icon">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
