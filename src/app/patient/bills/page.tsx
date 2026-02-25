"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Receipt, Download } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

const MOCK_BILLS = [
  { id: "INV-202601-1234", date: "2026-01-15", items: "Consultation, Blood test", total: 1500, status: "paid", method: "UPI" },
  { id: "INV-202512-4567", date: "2025-12-10", items: "Consultation, ECG", total: 800, status: "paid", method: "Cash" },
  { id: "INV-202511-7890", date: "2025-11-30", items: "X-Ray, Consultation", total: 2200, status: "paid", method: "Card" },
];

export default function PatientBillsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Receipt className="w-6 h-6 text-primary" /> My Bills
        </h1>
        <p className="text-gray-500 text-sm">Total paid: {formatCurrency(MOCK_BILLS.reduce((s, b) => s + b.total, 0))}</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Invoice</th>
              <th className="text-left px-4 py-3 font-medium">Date</th>
              <th className="text-left px-4 py-3 font-medium">Description</th>
              <th className="text-left px-4 py-3 font-medium">Amount</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_BILLS.map((bill) => (
              <tr key={bill.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{bill.id}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(bill.date)}</td>
                <td className="px-4 py-3">{bill.items}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(bill.total)}</td>
                <td className="px-4 py-3">
                  <Badge variant="success" className="capitalize">{bill.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Button size="sm" variant="outline"><Download className="w-3 h-3 mr-1" />PDF</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
