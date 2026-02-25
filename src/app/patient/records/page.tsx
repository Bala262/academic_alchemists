"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

const MOCK_RECORDS = [
  { id: 1, type: "SOAP Note", date: "2026-01-15", doctor: "Dr. Rajesh Kumar", description: "Hypertension management follow-up", category: "consultation" },
  { id: 2, type: "Lab Report", date: "2026-01-10", doctor: "Thyrocare", description: "Complete Blood Count, HbA1c", category: "lab" },
  { id: 3, type: "Prescription", date: "2026-01-15", doctor: "Dr. Rajesh Kumar", description: "Metformin, Amlodipine, Aspirin", category: "prescription" },
  { id: 4, type: "ECG Report", date: "2025-12-20", doctor: "Dr. Priya Singh", description: "Routine ECG - Normal sinus rhythm", category: "diagnostic" },
  { id: 5, type: "X-Ray", date: "2025-11-30", doctor: "Radiology Center", description: "Chest X-ray - Clear", category: "diagnostic" },
];

export default function PatientRecordsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" /> My Health Records
        </h1>
        <p className="text-gray-500 text-sm">{MOCK_RECORDS.length} records on file</p>
      </div>

      <div className="space-y-3">
        {MOCK_RECORDS.map((record) => (
          <Card key={record.id} className="hover:shadow-md transition-shadow">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    record.category === "consultation" ? "bg-blue-100" :
                    record.category === "lab" ? "bg-green-100" :
                    record.category === "prescription" ? "bg-purple-100" : "bg-orange-100"
                  }`}>
                    <FileText className={`w-5 h-5 ${
                      record.category === "consultation" ? "text-blue-600" :
                      record.category === "lab" ? "text-green-600" :
                      record.category === "prescription" ? "text-purple-600" : "text-orange-600"
                    }`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{record.type}</p>
                      <Badge variant="outline" className="text-xs capitalize">{record.category}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{record.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(record.date)}</span>
                      <span>{record.doctor}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline"><Eye className="w-3 h-3 mr-1" />View</Button>
                  <Button size="sm" variant="outline"><Download className="w-3 h-3 mr-1" />Download</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
