"use client";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Send, Check, CheckCheck, Clock, Users, Bell } from "lucide-react";
import type { Patient } from "@/types";

interface MockMessage {
  id: string;
  to: string;
  message: string;
  status: "sent" | "delivered" | "read";
  timestamp: Date;
  type: "reminder" | "prescription" | "custom" | "report";
}

const TEMPLATES = [
  { id: "appointment", label: "Appointment Reminder", body: "Dear {{name}}, your appointment is scheduled for {{date}} at {{time}}. Please arrive 10 minutes early. Reply CONFIRM to confirm. — {{clinic}}" },
  { id: "prescription", label: "Prescription Ready", body: "Dear {{name}}, your prescription is ready for collection. Please visit the pharmacy counter. — {{clinic}}" },
  { id: "followup", label: "Follow-up Reminder", body: "Dear {{name}}, your follow-up appointment is due. Please call us to schedule. — {{clinic}}" },
  { id: "report", label: "Report Ready", body: "Dear {{name}}, your test reports are ready. Please visit the clinic or we can send them digitally. — {{clinic}}" },
  { id: "bill", label: "Payment Reminder", body: "Dear {{name}}, you have a pending bill of ₹{{amount}}. Please clear dues at your earliest convenience. — {{clinic}}" },
];

export default function WhatsAppPage() {
  const [messages, setMessages] = useState<MockMessage[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [template, setTemplate] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [sending, setSending] = useState(false);
  const supabase = createClient();

  const loadPatients = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from("user_profiles").select("clinic_id").eq("id", user.id).single();
    if (profile?.clinic_id) {
      const { data } = await supabase.from("patients").select("id, full_name, phone").eq("clinic_id", profile.clinic_id).order("full_name");
      setPatients((data || []) as Patient[]);
    }
  }, [supabase]);

  useEffect(() => { loadPatients(); }, [loadPatients]);

  function selectTemplate(tid: string) {
    const t = TEMPLATES.find((t) => t.id === tid);
    if (t) { setTemplate(tid); setCustomMessage(t.body); }
  }

  async function sendMessages() {
    if (!customMessage || selectedPatients.length === 0) return;
    setSending(true);

    await new Promise((r) => setTimeout(r, 1500));

    const newMessages: MockMessage[] = selectedPatients.map((pid) => {
      const patient = patients.find((p) => p.id === pid);
      return {
        id: Math.random().toString(36).slice(2),
        to: patient?.phone || "Unknown",
        message: customMessage.replace("{{name}}", patient?.full_name?.split(" ")[0] || "Patient"),
        status: "delivered",
        timestamp: new Date(),
        type: "custom",
      };
    });

    setMessages([...newMessages, ...messages]);
    setSelectedPatients([]);
    setSending(false);
  }

  function togglePatient(id: string) {
    setSelectedPatients((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  const stats = [
    { label: "Messages Sent", value: 124 + messages.length, icon: Send, color: "text-blue-600" },
    { label: "Delivered", value: 118 + messages.filter((m) => m.status !== "sent").length, icon: CheckCheck, color: "text-green-600" },
    { label: "Reminders Today", value: 8, icon: Bell, color: "text-purple-600" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-green-600" /> WhatsApp Integration
        </h1>
        <p className="text-gray-500 text-sm">Send appointment reminders, prescriptions & updates</p>
      </div>

      <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
        📲 <strong>Demo Mode:</strong> Messages are simulated. Production integration uses Twilio WhatsApp API or WhatsApp Business API. Connect your number in Settings.
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <s.icon className={`w-8 h-8 ${s.color}`} />
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Compose Message</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Template</Label>
              <Select value={template} onValueChange={selectTemplate}>
                <SelectTrigger><SelectValue placeholder="Choose a template or write custom" /></SelectTrigger>
                <SelectContent>
                  {TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Type your message or select a template above..."
                rows={5}
              />
              <p className="text-xs text-gray-400">{customMessage.length} characters • Use {"{{name}}"} for patient name</p>
            </div>
            <div className="space-y-2">
              <Label>Select Recipients ({selectedPatients.length} selected)</Label>
              <div className="border rounded-lg max-h-40 overflow-y-auto p-2 space-y-1">
                {patients.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => togglePatient(p.id)}
                    className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedPatients.includes(p.id) ? "bg-primary/10 text-primary" : "hover:bg-gray-50"}`}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${selectedPatients.includes(p.id) ? "bg-primary border-primary" : "border-gray-300"}`}>
                      {selectedPatients.includes(p.id) && <Check className="w-2 h-2 text-white" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{p.full_name}</p>
                      <p className="text-xs text-gray-400">{p.phone}</p>
                    </div>
                  </div>
                ))}
                {patients.length === 0 && <p className="text-sm text-gray-400 p-2">No patients found</p>}
              </div>
              <Button size="sm" variant="outline" onClick={() => setSelectedPatients(patients.map((p) => p.id))}>
                <Users className="w-3 h-3 mr-1" /> Select All
              </Button>
            </div>
            <Button onClick={sendMessages} disabled={sending || !customMessage || selectedPatients.length === 0} className="w-full bg-green-600 hover:bg-green-700">
              <Send className="w-4 h-4 mr-2" />
              {sending ? "Sending..." : `Send to ${selectedPatients.length} patient${selectedPatients.length !== 1 ? "s" : ""}`}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Message Log</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No messages sent yet</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="border rounded-lg p-3 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{msg.to}</span>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        {msg.status === "read" ? <CheckCheck className="w-3 h-3 text-blue-500" /> :
                         msg.status === "delivered" ? <CheckCheck className="w-3 h-3 text-gray-500" /> :
                         <Clock className="w-3 h-3" />}
                        {msg.status}
                      </div>
                    </div>
                    <p className="text-gray-600 text-xs line-clamp-2">{msg.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{msg.timestamp.toLocaleTimeString()}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
