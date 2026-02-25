export type UserRole = "doctor" | "receptionist" | "patient" | "admin" | "pharmacist";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  clinic_id: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string | null;
  logo_url: string | null;
  owner_id: string;
  created_at: string;
}

export interface Patient {
  id: string;
  clinic_id: string;
  full_name: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  phone: string;
  email: string | null;
  address: string | null;
  blood_group: string | null;
  abha_id: string | null;
  face_encoding: string | null;
  emergency_contact: string | null;
  allergies: string | null;
  chronic_conditions: string | null;
  created_at: string;
}

export interface Appointment {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  status: "scheduled" | "in_progress" | "completed" | "cancelled" | "no_show";
  type: "in_person" | "telemedicine";
  chief_complaint: string | null;
  notes: string | null;
  created_at: string;
  patient?: Patient;
  doctor?: UserProfile;
}

export interface SOAPNote {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id: string | null;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  raw_transcript: string | null;
  created_at: string;
  patient?: Patient;
}

export interface Prescription {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id: string | null;
  medications: PrescriptionMedication[];
  diagnosis: string;
  notes: string | null;
  created_at: string;
  patient?: Patient;
  doctor?: UserProfile;
}

export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface InventoryItem {
  id: string;
  clinic_id: string;
  name: string;
  category: "medicine" | "equipment" | "consumable" | "other";
  quantity: number;
  unit: string;
  min_quantity: number;
  cost_price: number;
  selling_price: number;
  expiry_date: string | null;
  supplier: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  clinic_id: string;
  patient_id: string;
  appointment_id: string | null;
  invoice_number: string;
  items: InvoiceItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  status: "draft" | "paid" | "cancelled";
  payment_method: string | null;
  created_at: string;
  patient?: Patient;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  amount: number;
}

export interface DiagnosticResult {
  condition: string;
  probability: "high" | "medium" | "low";
  icd_code: string;
  reasoning: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
