"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Link2, CheckCircle, Search, FileText, User, Smartphone, QrCode } from "lucide-react";

const MOCK_ABHA_RECORDS = [
  { id: "27-1234-5678-9012", name: "Ravi Kumar", linked: true, records: 5 },
  { id: "27-9876-5432-1098", name: "Priya Sharma", linked: true, records: 2 },
  { id: "27-1111-2222-3333", name: "Amit Patel", linked: false, records: 0 },
];

export default function ABDMPage() {
  const [activeTab, setActiveTab] = useState<"create" | "link" | "records">("create");
  const [abhaInput, setAbhaInput] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdAbha, setCreatedAbha] = useState("");
  const [linkedRecord, setLinkedRecord] = useState<typeof MOCK_ABHA_RECORDS[0] | null>(null);

  async function createAbha() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    if (step === 1) { setStep(2); }
    else if (step === 2) {
      setStep(3);
      setCreatedAbha(`14-${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 9000 + 1000)}`);
    }
    setLoading(false);
  }

  async function linkAbha() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    const found = MOCK_ABHA_RECORDS.find((r) => r.id.includes(abhaInput.replace(/-/g, "").slice(-4)));
    setLinkedRecord(found || null);
    if (!found) alert("ABHA ID not found in demo records");
    setLoading(false);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" /> ABDM — Ayushman Bharat Digital Mission
        </h1>
        <p className="text-gray-500 text-sm">Health ID (ABHA) creation, linking & health record sharing</p>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        🏥 <strong>Demo Mode:</strong> ABHA creation, OTP verification, and health record linking are simulated. Production uses ABDM Sandbox/Production APIs with NHA-issued credentials.
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: User, label: "Linked ABHA IDs", value: "2", color: "bg-blue-100 text-blue-600" },
          { icon: FileText, label: "Health Records", value: "7", color: "bg-green-100 text-green-600" },
          { icon: Shield, label: "Consent Requests", value: "1", color: "bg-purple-100 text-purple-600" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2 border-b">
        {[
          { id: "create", label: "Create ABHA ID" },
          { id: "link", label: "Link Existing ABHA" },
          { id: "records", label: "Health Records" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "create" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                Create ABHA Health ID
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 mb-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className={`flex-1 h-2 rounded ${s <= step ? "bg-blue-600" : "bg-gray-200"}`} />
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Aadhaar Number or Mobile</Label>
                    <Input placeholder="XXXX XXXX XXXX or 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <p className="text-xs text-gray-500">Patient&apos;s Aadhaar-linked mobile will receive OTP</p>
                  <Button onClick={createAbha} disabled={loading || !phone} className="w-full">
                    {loading ? "Sending OTP..." : "Send OTP"}
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Enter OTP (sent to {phone})</Label>
                    <Input placeholder="6-digit OTP" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} />
                  </div>
                  <p className="text-xs text-blue-600 cursor-pointer hover:underline">Resend OTP</p>
                  <Button onClick={createAbha} disabled={loading || otp.length < 4} className="w-full">
                    {loading ? "Verifying..." : "Verify & Create ABHA"}
                  </Button>
                </div>
              )}

              {step === 3 && createdAbha && (
                <div className="text-center space-y-4">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                  <div>
                    <p className="font-bold text-lg text-green-700">ABHA Created Successfully!</p>
                    <p className="text-gray-500 text-sm mt-1">ABHA Health ID:</p>
                    <p className="font-mono text-xl font-bold text-blue-600">{createdAbha}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={() => { setStep(1); setPhone(""); setOtp(""); setCreatedAbha(""); }}>
                      Create Another
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <QrCode className="w-4 h-4 mr-2" /> Print Card
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>What is ABHA?</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <p>ABHA (Ayushman Bharat Health Account) is a unique 14-digit health identifier under India&apos;s National Digital Health Mission.</p>
              <div className="space-y-2">
                {[
                  "Unique health identity for every citizen",
                  "Links all health records across providers",
                  "Patient controls data sharing consent",
                  "Recognized by all ABDM-compliant hospitals",
                  "Free to create, no expiry",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "link" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="w-5 h-5" />Link ABHA ID</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>ABHA Health ID</Label>
                <Input placeholder="14-XXXX-XXXX-XXXX" value={abhaInput} onChange={(e) => setAbhaInput(e.target.value)} />
              </div>
              <Button onClick={linkAbha} disabled={loading || !abhaInput} className="w-full">
                <Search className="w-4 h-4 mr-2" />
                {loading ? "Searching..." : "Search & Link"}
              </Button>

              {linkedRecord && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-700">ABHA ID Found</span>
                  </div>
                  <p className="font-medium">{linkedRecord.name}</p>
                  <p className="text-sm text-gray-500">ABHA: {linkedRecord.id}</p>
                  <p className="text-sm text-gray-500">{linkedRecord.records} health records available</p>
                  <Button size="sm" className="mt-3 w-full">Request Consent to Access Records</Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Linked Patients</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {MOCK_ABHA_RECORDS.filter((r) => r.linked).map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{record.name}</p>
                      <p className="text-xs font-mono text-gray-400">{record.id}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="success" className="text-xs">{record.records} records</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "records" && (
        <Card>
          <CardHeader><CardTitle>Shared Health Records</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { patient: "Ravi Kumar", type: "Discharge Summary", date: "Jan 2025", hospital: "Apollo Hospital", status: "received" },
                { patient: "Ravi Kumar", type: "Lab Report", date: "Feb 2025", hospital: "Thyrocare", status: "received" },
                { patient: "Priya Sharma", type: "Prescription", date: "Dec 2024", hospital: "City Clinic", status: "pending_consent" },
              ].map((record, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{record.patient} — {record.type}</p>
                      <p className="text-xs text-gray-500">{record.hospital} • {record.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={record.status === "received" ? "success" : "warning"} className="text-xs capitalize">
                      {record.status.replace("_", " ")}
                    </Badge>
                    {record.status === "received" && <Button size="sm" variant="outline" className="text-xs">View</Button>}
                    {record.status === "pending_consent" && <Button size="sm" className="text-xs">Request</Button>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
