"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pill, Calendar, User } from "lucide-react";
import { formatDate } from "@/lib/utils";

const MOCK_PRESCRIPTIONS = [
  {
    id: 1, date: "2026-01-15", doctor: "Dr. Rajesh Kumar", diagnosis: "Type 2 Diabetes & Hypertension",
    medications: [
      { name: "Metformin 500mg", frequency: "Twice daily", duration: "Ongoing", instructions: "After meals" },
      { name: "Amlodipine 5mg", frequency: "Once daily", duration: "Ongoing", instructions: "Morning" },
      { name: "Aspirin 75mg", frequency: "Once daily", duration: "Ongoing", instructions: "After breakfast" },
    ],
  },
  {
    id: 2, date: "2025-12-10", doctor: "Dr. Priya Singh", diagnosis: "Acute bronchitis",
    medications: [
      { name: "Amoxicillin 500mg", frequency: "Three times daily", duration: "7 days", instructions: "Complete full course" },
      { name: "Bromhexine 8mg", frequency: "Twice daily", duration: "5 days", instructions: "With water" },
    ],
  },
];

export default function PatientPrescriptionsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Pill className="w-6 h-6 text-primary" /> My Prescriptions
        </h1>
      </div>

      <div className="space-y-4">
        {MOCK_PRESCRIPTIONS.map((rx) => (
          <Card key={rx.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <div>
                  <p className="font-semibold">{rx.diagnosis}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 font-normal">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{rx.doctor}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(rx.date)}</span>
                  </div>
                </div>
                <Badge variant="info">{rx.medications.length} medications</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {rx.medications.map((med, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Pill className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{med.name}</p>
                        <p className="text-xs text-gray-500">{med.frequency} • {med.duration}</p>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600">{med.instructions}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
