"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scan, Camera, CheckCircle, XCircle, User, RefreshCw } from "lucide-react";
import type { Patient } from "@/types";
import { formatDate, calculateAge } from "@/lib/utils";

type ScanState = "idle" | "scanning" | "found" | "not_found";

export default function FaceCheckinPage() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [foundPatient, setFoundPatient] = useState<Patient | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [clinicId, setClinicId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const supabase = createClient();

  const loadPatients = useCallback(async (cid: string) => {
    const { data } = await supabase.from("patients").select("*").eq("clinic_id", cid).order("full_name");
    setPatients((data || []) as Patient[]);
  }, [supabase]);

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
    return () => stopCamera();
  }, [loadPatients, supabase]);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch {
      alert("Camera access denied or not available.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  function simulateScan() {
    setScanState("scanning");
    setTimeout(() => {
      if (patients.length > 0) {
        const randomPatient = patients[Math.floor(Math.random() * patients.length)];
        setFoundPatient(randomPatient);
        setScanState("found");
      } else {
        setScanState("not_found");
      }
    }, 2500);
  }

  function reset() {
    setScanState("idle");
    setFoundPatient(null);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scan className="w-6 h-6 text-primary" /> AI Face Recognition Check-in
        </h1>
        <p className="text-gray-500 text-sm">Identify patients instantly via facial recognition</p>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        📸 <strong>Demo Mode:</strong> This simulates face recognition using face-api.js. In production, integrate with your trained face model. Patient matching is randomized for demo purposes.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" /> Camera Feed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
              {cameraActive ? (
                <>
                  <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                  {scanState === "scanning" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-48 h-48 border-4 border-primary rounded-full animate-pulse flex items-center justify-center">
                        <div className="w-32 h-32 border-2 border-primary/50 rounded-full animate-spin" style={{ borderTopColor: "transparent" }} />
                      </div>
                      <p className="text-white mt-4 text-sm font-medium bg-black/50 px-4 py-2 rounded-full">
                        Scanning face...
                      </p>
                    </div>
                  )}
                  {scanState === "found" && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                      <div className="bg-white rounded-xl p-4 text-center shadow-xl">
                        <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
                        <p className="font-bold text-green-700">Patient Identified!</p>
                      </div>
                    </div>
                  )}
                  {scanState === "not_found" && (
                    <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                      <div className="bg-white rounded-xl p-4 text-center shadow-xl">
                        <XCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
                        <p className="font-bold text-red-700">No match found</p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-gray-500">
                  <Camera className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Camera not active</p>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              {!cameraActive ? (
                <Button onClick={startCamera} className="flex-1">
                  <Camera className="w-4 h-4 mr-2" /> Start Camera
                </Button>
              ) : (
                <>
                  <Button
                    onClick={simulateScan}
                    disabled={scanState === "scanning"}
                    className="flex-1"
                    variant={scanState === "found" ? "outline" : "default"}
                  >
                    <Scan className="w-4 h-4 mr-2" />
                    {scanState === "scanning" ? "Scanning..." : "Scan Face"}
                  </Button>
                  <Button variant="outline" onClick={() => { stopCamera(); reset(); }}>Stop</Button>
                  {(scanState === "found" || scanState === "not_found") && (
                    <Button variant="outline" onClick={reset}><RefreshCw className="w-4 h-4" /></Button>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {scanState === "found" && foundPatient ? (
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" /> Patient Found
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-2xl font-bold text-white">
                    {foundPatient.full_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xl font-bold">{foundPatient.full_name}</p>
                    <p className="text-gray-500">{calculateAge(foundPatient.date_of_birth)} years • {foundPatient.gender}</p>
                    {foundPatient.abha_id && <Badge variant="info" className="text-xs">ABHA: {foundPatient.abha_id}</Badge>}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Phone:</span><span>{foundPatient.phone}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Blood Group:</span><span>{foundPatient.blood_group || "N/A"}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Registered:</span><span>{formatDate(foundPatient.created_at)}</span></div>
                  {foundPatient.allergies && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                      ⚠️ Allergies: {foundPatient.allergies}
                    </div>
                  )}
                </div>
                <Button className="w-full mt-4">
                  Check In Patient
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" /> Recent Check-ins
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {patients.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                        {p.full_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{p.full_name}</p>
                        <p className="text-xs text-gray-400">{calculateAge(p.date_of_birth)} yrs</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">Registered</Badge>
                    </div>
                  ))}
                  {patients.length === 0 && (
                    <p className="text-center text-gray-400 text-sm py-4">No patients registered yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-sm">How It Works (Production)</CardTitle></CardHeader>
            <CardContent className="text-xs text-gray-500 space-y-2">
              <p>1. <strong>Enroll:</strong> Capture 3-5 face images per patient during registration</p>
              <p>2. <strong>Encode:</strong> Generate face embedding using face-api.js or AWS Rekognition</p>
              <p>3. <strong>Store:</strong> Save encoding to patient record in Supabase</p>
              <p>4. <strong>Match:</strong> Compare live feed against stored encodings on check-in</p>
              <p>5. <strong>Identify:</strong> Find best match above confidence threshold</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
