"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Settings, Building2, User, Bell, Shield, CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "" });
  const [clinic, setClinic] = useState({ name: "", address: "", phone: "", gstin: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: p } = await supabase.from("user_profiles").select("*, clinics(*)").eq("id", user.id).single();
      if (p) {
        setProfile({ full_name: p.full_name || "", email: user.email || "", phone: p.phone || "" });
        const c = p.clinics as { name?: string; address?: string; phone?: string; gstin?: string; email?: string } | null;
        if (c) setClinic({ name: c.name || "", address: c.address || "", phone: c.phone || "", gstin: c.gstin || "", email: c.email || "" });
      }
    }
    load();
  }, [supabase]);

  async function saveProfile() {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("user_profiles").update({ full_name: profile.full_name, phone: profile.phone }).eq("id", user.id);
    }
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" /> Settings
        </h1>
        <p className="text-gray-500 text-sm">Manage your profile, clinic, and preferences</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile"><User className="w-4 h-4 mr-2" />Profile</TabsTrigger>
          <TabsTrigger value="clinic"><Building2 className="w-4 h-4 mr-2" />Clinic</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Notifications</TabsTrigger>
          <TabsTrigger value="security"><Shield className="w-4 h-4 mr-2" />Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={profile.email} disabled className="opacity-60" />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 98765 43210" />
                </div>
              </div>
              <Button onClick={saveProfile} disabled={saving}>
                {saved ? <><CheckCircle className="w-4 h-4 mr-2" />Saved!</> : saving ? "Saving..." : "Save Profile"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clinic">
          <Card>
            <CardHeader><CardTitle>Clinic Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Clinic Name</Label>
                  <Input value={clinic.name} onChange={(e) => setClinic({ ...clinic, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={clinic.phone} onChange={(e) => setClinic({ ...clinic, phone: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Address</Label>
                  <Input value={clinic.address} onChange={(e) => setClinic({ ...clinic, address: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>GSTIN</Label>
                  <Input value={clinic.gstin} onChange={(e) => setClinic({ ...clinic, gstin: e.target.value })} placeholder="27AAPFU0939F1ZV" />
                </div>
                <div className="space-y-2">
                  <Label>Clinic Email</Label>
                  <Input value={clinic.email} onChange={(e) => setClinic({ ...clinic, email: e.target.value })} />
                </div>
              </div>
              <Button>Save Clinic Info</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Appointment Reminders", desc: "Send WhatsApp reminders 24h before appointments", defaultOn: true },
                { label: "Low Stock Alerts", desc: "Alert when inventory falls below minimum", defaultOn: true },
                { label: "New Patient Registration", desc: "Notify when a new patient registers", defaultOn: false },
                { label: "Payment Received", desc: "Alert on successful invoice payment", defaultOn: true },
                { label: "Daily Summary", desc: "End-of-day summary via email", defaultOn: false },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                  <Switch defaultChecked={item.defaultOn} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader><CardTitle>Security Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Change Password</Label>
                <Input type="password" placeholder="New password" />
                <Input type="password" placeholder="Confirm new password" />
                <Button>Update Password</Button>
              </div>
              <div className="border-t pt-4 space-y-3">
                <p className="font-medium text-sm">Two-Factor Authentication</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">Enable 2FA</p>
                    <p className="text-xs text-gray-500">Use authenticator app for login</p>
                  </div>
                  <Switch />
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="font-medium text-sm mb-2">Active Sessions</p>
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  <p className="font-medium">Current session — Chrome, Windows</p>
                  <p className="text-xs text-gray-400">Last active: Just now</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
