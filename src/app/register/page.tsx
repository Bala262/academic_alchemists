"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Stethoscope, AlertCircle, CheckCircle } from "lucide-react";
import type { UserRole } from "@/types";

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "doctor" as UserRole,
    clinicName: "",
    clinicPhone: "",
    clinicAddress: "",
    gstin: "",
  });

  const router = useRouter();
  const supabase = createClient();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          role: form.role,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user && form.role === "admin" && form.clinicName) {
      const { data: clinic } = await supabase
        .from("clinics")
        .insert({
          name: form.clinicName,
          phone: form.clinicPhone,
          address: form.clinicAddress,
          gstin: form.gstin || null,
          owner_id: authData.user.id,
          email: form.email,
        })
        .select()
        .single();

      if (clinic) {
        await supabase
          .from("user_profiles")
          .update({ clinic_id: clinic.id })
          .eq("id", authData.user.id);
      }
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-clinic-50 to-clinic-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Account Created!</h2>
            <p className="text-gray-500 mb-4">
              Check your email to confirm your account, then sign in.
            </p>
            <Button onClick={() => router.push("/login")} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-clinic-50 to-clinic-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">ClinIQ</h1>
          <p className="text-gray-500 mt-1">Register your clinic</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create Account</CardTitle>
            <CardDescription>
              {step === 1 ? "Personal information" : "Clinic information"}
            </CardDescription>
            <div className="flex gap-2 mt-2">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded ${s <= step ? "bg-primary" : "bg-gray-200"}`}
                />
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleRegister} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {step === 1 && (
                <>
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      placeholder="Dr. Rajesh Kumar"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="doctor@clinic.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      placeholder="Minimum 8 characters"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      minLength={8}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select
                      value={form.role}
                      onValueChange={(v) => setForm({ ...form, role: v as UserRole })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Clinic Admin / Owner</SelectItem>
                        <SelectItem value="doctor">Doctor</SelectItem>
                        <SelectItem value="receptionist">Receptionist</SelectItem>
                        <SelectItem value="pharmacist">Pharmacist</SelectItem>
                        <SelectItem value="patient">Patient</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  {form.role === "admin" ? (
                    <>
                      <div className="space-y-2">
                        <Label>Clinic Name</Label>
                        <Input
                          placeholder="City Medical Clinic"
                          value={form.clinicName}
                          onChange={(e) => setForm({ ...form, clinicName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Clinic Phone</Label>
                        <Input
                          placeholder="+91 98765 43210"
                          value={form.clinicPhone}
                          onChange={(e) => setForm({ ...form, clinicPhone: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Clinic Address</Label>
                        <Input
                          placeholder="123, Main Street, Mumbai"
                          value={form.clinicAddress}
                          onChange={(e) => setForm({ ...form, clinicAddress: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>GSTIN (optional)</Label>
                        <Input
                          placeholder="27AAPFU0939F1ZV"
                          value={form.gstin}
                          onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p>You&apos;ll be assigned to a clinic by your admin.</p>
                      <p className="text-sm mt-1">Click Create Account to continue.</p>
                    </div>
                  )}
                </>
              )}

              <div className="flex gap-2">
                {step === 2 && (
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                )}
                <Button type="submit" className="flex-1" disabled={loading}>
                  {step === 1 ? "Next" : loading ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </form>

            <div className="mt-4 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
