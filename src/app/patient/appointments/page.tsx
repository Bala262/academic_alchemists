"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Video, User, Clock } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";

const MOCK_APPOINTMENTS = [
  { id: 1, date: "2026-02-27", time: "10:30", doctor: "Dr. Rajesh Kumar", specialty: "General Medicine", type: "in_person", status: "scheduled", complaint: "Follow-up consultation" },
  { id: 2, date: "2026-03-05", time: "14:00", doctor: "Dr. Priya Singh", specialty: "Cardiology", type: "telemedicine", status: "scheduled", complaint: "Hypertension review" },
  { id: 3, date: "2026-01-15", time: "09:30", doctor: "Dr. Rajesh Kumar", specialty: "General Medicine", type: "in_person", status: "completed", complaint: "Annual checkup" },
];

export default function PatientAppointmentsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary" /> My Appointments
        </h1>
      </div>

      <div className="space-y-3">
        {MOCK_APPOINTMENTS.map((apt) => (
          <Card key={apt.id} className={apt.status === "scheduled" ? "border-primary/30" : ""}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center bg-primary/10 p-3 rounded-xl min-w-[60px]">
                    <p className="text-xs text-gray-500">{new Date(apt.date).toLocaleDateString("en-IN", { month: "short" })}</p>
                    <p className="text-2xl font-bold text-primary">{new Date(apt.date).getDate()}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{apt.doctor}</p>
                      {apt.type === "telemedicine" && <Badge variant="info" className="text-xs"><Video className="w-3 h-3 mr-1" />Video</Badge>}
                    </div>
                    <p className="text-sm text-gray-500">{apt.specialty}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatTime(apt.time)}</span>
                      <span>{apt.complaint}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={apt.status === "completed" ? "success" : "secondary"} className="capitalize">{apt.status}</Badge>
                  {apt.status === "scheduled" && apt.type === "telemedicine" && (
                    <Button size="sm"><Video className="w-3 h-3 mr-1" />Join</Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
