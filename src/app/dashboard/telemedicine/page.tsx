"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Video, Mic, MicOff, VideoOff, Phone, PhoneOff, Monitor, MessageCircle, Users, Clock, Link2 } from "lucide-react";

export default function TelemedicinePage() {
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [patientName, setPatientName] = useState("Ravi Kumar");
  const [callDuration, setCallDuration] = useState(0);

  const upcomingCalls = [
    { id: 1, name: "Ravi Kumar", time: "10:30 AM", complaint: "Follow-up - Diabetes", status: "scheduled" },
    { id: 2, name: "Priya Sharma", time: "11:00 AM", complaint: "Hypertension review", status: "scheduled" },
    { id: 3, name: "Amit Singh", time: "02:00 PM", complaint: "Skin rash consultation", status: "waiting" },
  ];

  function startCall(name: string) {
    setPatientName(name);
    setInCall(true);
    setCallDuration(0);
    const interval = setInterval(() => setCallDuration((d) => d + 1), 1000);
    return () => clearInterval(interval);
  }

  function endCall() {
    setInCall(false);
    setCallDuration(0);
  }

  function formatDuration(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function copyLink() {
    navigator.clipboard.writeText(`${window.location.origin}/join/demo-room-id`);
    alert("Telemedicine link copied to clipboard!");
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Video className="w-6 h-6 text-primary" /> Telemedicine
        </h1>
        <p className="text-gray-500 text-sm">Video consultations for remote patient care</p>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        🎥 <strong>Demo Mode:</strong> This shows the telemedicine UI. Production integration uses Daily.co/Agora WebRTC. Patient receives a unique join link via WhatsApp/SMS.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {inCall ? (
            <Card className="overflow-hidden">
              <div className="relative bg-gray-900 aspect-video">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="w-24 h-24 bg-primary/30 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-4xl font-bold">{patientName.charAt(0)}</span>
                    </div>
                    <p className="font-medium text-lg">{patientName}</p>
                    <Badge variant="success" className="mt-2 animate-pulse">● Live</Badge>
                  </div>
                </div>
                <div className="absolute bottom-4 right-4 w-32 h-20 bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center">
                  <div className="text-center text-white text-xs">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mx-auto mb-1">
                      <span className="text-sm font-bold">Dr</span>
                    </div>
                    <span>You</span>
                  </div>
                </div>
                <div className="absolute top-4 left-4">
                  <Badge variant="destructive" className="font-mono">
                    ● {formatDuration(callDuration)}
                  </Badge>
                </div>
              </div>
              <CardContent className="py-4">
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant={micOn ? "outline" : "destructive"}
                    size="icon"
                    className="rounded-full w-12 h-12"
                    onClick={() => setMicOn(!micOn)}
                  >
                    {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant={videoOn ? "outline" : "destructive"}
                    size="icon"
                    className="rounded-full w-12 h-12"
                    onClick={() => setVideoOn(!videoOn)}
                  >
                    {videoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full w-12 h-12"
                  >
                    <Monitor className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full w-12 h-12"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="rounded-full w-12 h-12"
                    onClick={endCall}
                  >
                    <PhoneOff className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Video className="w-12 h-12 text-primary/40" />
                </div>
                <h3 className="text-xl font-medium text-gray-600">No active call</h3>
                <p className="text-gray-400 text-sm mt-2">Start a consultation from the scheduled calls list</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="w-4 h-4" /> Upcoming Video Calls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingCalls.map((call) => (
                <div key={call.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-sm">{call.name}</p>
                    <Badge variant={call.status === "waiting" ? "warning" : "secondary"} className="text-xs capitalize">
                      {call.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">{call.time} — {call.complaint}</p>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      className="flex-1 h-7 text-xs"
                      onClick={() => startCall(call.name)}
                      disabled={inCall}
                    >
                      <Phone className="w-3 h-3 mr-1" />
                      {inCall ? "In Call" : "Start"}
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={copyLink}>
                      <Link2 className="w-3 h-3 mr-1" />Link
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Share Meeting Link</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Input readOnly value={`${typeof window !== "undefined" ? window.location.origin : ""}/join/demo-room-id`} className="text-xs font-mono" />
                <Button variant="outline" size="sm" className="w-full" onClick={copyLink}>
                  <Link2 className="w-4 h-4 mr-2" /> Copy Link
                </Button>
              </div>
              <p className="text-xs text-gray-400">Share this link with the patient via WhatsApp or SMS</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Platform Info</CardTitle></CardHeader>
            <CardContent className="text-xs text-gray-500 space-y-1">
              <p>• No app download required for patients</p>
              <p>• End-to-end encrypted video</p>
              <p>• HD video up to 720p</p>
              <p>• Prescription sharing during call</p>
              <p>• Recording with consent</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
