"use client";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Receipt, Plus, Trash2, Download, IndianRupee, CheckCircle } from "lucide-react";
import { formatDate, formatCurrency, generateInvoiceNumber, calculateGST } from "@/lib/utils";
import type { Patient, InvoiceItem, Invoice } from "@/types";

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [clinicInfo, setClinicInfo] = useState<{ name: string; address: string; gstin: string | null } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);

  const [form, setForm] = useState({
    patient_id: "",
    items: [] as InvoiceItem[],
    payment_method: "cash",
  });

  const [newItem, setNewItem] = useState({ description: "", quantity: 1, unit_price: 0, gst_rate: 18 });

  const supabase = createClient();

  const loadInvoices = useCallback(async (cid: string) => {
    const { data } = await supabase
      .from("invoices")
      .select("*, patients(full_name)")
      .eq("clinic_id", cid)
      .order("created_at", { ascending: false })
      .limit(20);
    setInvoices((data || []) as Invoice[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("user_profiles").select("clinic_id, clinics(name, address, gstin)").eq("id", user.id).single();
      if (profile?.clinic_id) {
        setClinicId(profile.clinic_id);
        const clinicData = Array.isArray(profile.clinics) ? profile.clinics[0] : profile.clinics;
        setClinicInfo(clinicData as { name: string; address: string; gstin: string | null } | null);
        const { data: pats } = await supabase.from("patients").select("id, full_name").eq("clinic_id", profile.clinic_id).order("full_name");
        setPatients((pats || []) as Patient[]);
        loadInvoices(profile.clinic_id);
      }
    }
    init();
  }, [loadInvoices, supabase]);

  function addItem() {
    if (!newItem.description || newItem.unit_price <= 0) return;
    const gst = calculateGST(newItem.quantity * newItem.unit_price, newItem.gst_rate);
    const item: InvoiceItem = {
      ...newItem,
      amount: gst.total,
    };
    setForm({ ...form, items: [...form.items, item] });
    setNewItem({ description: "", quantity: 1, unit_price: 0, gst_rate: 18 });
  }

  const subtotal = form.items.reduce((s, i) => s + i.quantity * i.unit_price, 0);
  const totalCGST = form.items.reduce((s, i) => s + calculateGST(i.quantity * i.unit_price, i.gst_rate).cgst, 0);
  const totalSGST = form.items.reduce((s, i) => s + calculateGST(i.quantity * i.unit_price, i.gst_rate).sgst, 0);
  const total = subtotal + totalCGST + totalSGST;

  async function saveInvoice(status: "draft" | "paid") {
    if (!clinicId || form.items.length === 0) return;
    setSaving(true);
    const { error } = await supabase.from("invoices").insert({
      clinic_id: clinicId,
      patient_id: form.patient_id || null,
      invoice_number: generateInvoiceNumber(),
      items: form.items,
      subtotal,
      cgst: totalCGST,
      sgst: totalSGST,
      total,
      status,
      payment_method: form.payment_method,
    });
    if (!error) {
      setShowForm(false);
      setForm({ patient_id: "", items: [], payment_method: "cash" });
      loadInvoices(clinicId);
    }
    setSaving(false);
  }

  async function markPaid(id: string) {
    await supabase.from("invoices").update({ status: "paid" }).eq("id", id);
    if (clinicId) loadInvoices(clinicId);
  }

  const totalRevenue = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Receipt className="w-6 h-6 text-primary" /> GST Compliance Billing
          </h1>
          <p className="text-gray-500 text-sm">Total collected: {formatCurrency(totalRevenue)}</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4" /> New Invoice</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient</Label>
                  <Select value={form.patient_id} onValueChange={(v) => setForm({ ...form, patient_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <Select value={form.payment_method} onValueChange={(v) => setForm({ ...form, payment_method: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="insurance">Insurance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border rounded-lg p-4 space-y-3">
                <Label>Invoice Items</Label>
                {form.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                    <span className="flex-1">{item.description}</span>
                    <span className="text-gray-500">{item.quantity} × {formatCurrency(item.unit_price)}</span>
                    <span className="font-medium">{formatCurrency(item.amount)}</span>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500" onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}

                <div className="border-t pt-3 space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    <Input className="col-span-2" placeholder="Description (e.g. Consultation)" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} />
                    <Input type="number" placeholder="Qty" min={1} value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })} />
                    <Input type="number" placeholder="Price (₹)" min={0} value={newItem.unit_price} onChange={(e) => setNewItem({ ...newItem, unit_price: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">GST Rate:</Label>
                    <Select value={String(newItem.gst_rate)} onValueChange={(v) => setNewItem({ ...newItem, gst_rate: parseInt(v) })}>
                      <SelectTrigger className="w-24 h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {[0, 5, 12, 18, 28].map((r) => <SelectItem key={r} value={String(r)}>{r}%</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button size="sm" onClick={addItem} disabled={!newItem.description}><Plus className="w-3 h-3 mr-1" />Add</Button>
                  </div>
                </div>
              </div>

              {form.items.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                  <div className="flex justify-between text-gray-500"><span>CGST</span><span>{formatCurrency(totalCGST)}</span></div>
                  <div className="flex justify-between text-gray-500"><span>SGST</span><span>{formatCurrency(totalSGST)}</span></div>
                  <div className="flex justify-between font-bold text-base border-t pt-1"><span>Total</span><span>{formatCurrency(total)}</span></div>
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={() => saveInvoice("paid")} disabled={saving || form.items.length === 0} className="flex-1">
                  {saving ? "Saving..." : "Save & Mark Paid"}
                </Button>
                <Button variant="outline" onClick={() => saveInvoice("draft")} disabled={saving || form.items.length === 0}>
                  Save as Draft
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Invoices", value: invoices.length, color: "text-blue-600" },
          { label: "Paid", value: invoices.filter((i) => i.status === "paid").length, color: "text-green-600" },
          { label: "Pending", value: invoices.filter((i) => i.status === "draft").length, color: "text-orange-600" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Invoice #</th>
                <th className="text-left px-4 py-3 font-medium">Patient</th>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-left px-4 py-3 font-medium">Amount</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{inv.invoice_number}</td>
                  <td className="px-4 py-3">{(inv.patient as unknown as { full_name?: string } | null)?.full_name || "Walk-in"}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(inv.created_at)}</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(inv.total)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={inv.status === "paid" ? "success" : inv.status === "cancelled" ? "destructive" : "warning"} className="capitalize">
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => setViewInvoice(inv)}>View</Button>
                      {inv.status === "draft" && (
                        <Button size="sm" onClick={() => markPaid(inv.id)} className="text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" />Paid
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Receipt className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>No invoices yet</p>
            </div>
          )}
        </div>
      )}

      {viewInvoice && (
        <Dialog open={!!viewInvoice} onOpenChange={() => setViewInvoice(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Invoice {viewInvoice.invoice_number}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              {clinicInfo && (
                <div className="text-sm text-gray-600">
                  <p className="font-bold text-gray-900">{clinicInfo.name}</p>
                  <p>{clinicInfo.address}</p>
                  {clinicInfo.gstin && <p>GSTIN: {clinicInfo.gstin}</p>}
                </div>
              )}
              <div className="flex justify-between text-sm">
                <div>
                  <p className="text-gray-500">Patient</p>
                  <p className="font-medium">{(viewInvoice.patient as unknown as { full_name?: string } | null)?.full_name || "Walk-in"}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium">{formatDate(viewInvoice.created_at)}</p>
                </div>
              </div>
              <div className="border rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-2">Description</th>
                      <th className="text-right p-2">Qty</th>
                      <th className="text-right p-2">Price</th>
                      <th className="text-right p-2">GST</th>
                      <th className="text-right p-2">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewInvoice.items.map((item, i) => (
                      <tr key={i} className="border-t">
                        <td className="p-2">{item.description}</td>
                        <td className="p-2 text-right">{item.quantity}</td>
                        <td className="p-2 text-right">{formatCurrency(item.unit_price)}</td>
                        <td className="p-2 text-right">{item.gst_rate}%</td>
                        <td className="p-2 text-right">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-sm space-y-1">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatCurrency(viewInvoice.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">CGST</span><span>{formatCurrency(viewInvoice.cgst)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">SGST</span><span>{formatCurrency(viewInvoice.sgst)}</span></div>
                <div className="flex justify-between font-bold text-base border-t pt-1"><span>Total</span><span>{formatCurrency(viewInvoice.total)}</span></div>
              </div>
              <Badge variant={viewInvoice.status === "paid" ? "success" : "warning"} className="capitalize">{viewInvoice.status}</Badge>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
