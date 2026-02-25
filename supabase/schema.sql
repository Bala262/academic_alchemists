-- ============================================================
-- ClinIQ — Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- CLINICS
-- ============================================================
CREATE TABLE clinics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  gstin TEXT,
  logo_url TEXT,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USER PROFILES (extends auth.users)
-- ============================================================
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'doctor' CHECK (role IN ('doctor','receptionist','patient','admin','pharmacist')),
  clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'doctor')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- PATIENTS
-- ============================================================
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male','female','other')),
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  blood_group TEXT,
  abha_id TEXT,
  face_encoding TEXT,
  emergency_contact TEXT,
  allergies TEXT,
  chronic_conditions TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- APPOINTMENTS
-- ============================================================
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES auth.users(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','completed','cancelled','no_show')),
  type TEXT DEFAULT 'in_person' CHECK (type IN ('in_person','telemedicine')),
  chief_complaint TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SOAP NOTES
-- ============================================================
CREATE TABLE soap_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES auth.users(id),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  subjective TEXT NOT NULL DEFAULT '',
  objective TEXT NOT NULL DEFAULT '',
  assessment TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT '',
  raw_transcript TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PRESCRIPTIONS
-- ============================================================
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES auth.users(id),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  diagnosis TEXT NOT NULL,
  medications JSONB NOT NULL DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INVENTORY ITEMS
-- ============================================================
CREATE TABLE inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'medicine' CHECK (category IN ('medicine','equipment','consumable','other')),
  quantity INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'tablets',
  min_quantity INTEGER NOT NULL DEFAULT 10,
  cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  expiry_date DATE,
  supplier TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INVOICES
-- ============================================================
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  invoice_number TEXT NOT NULL UNIQUE,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  cgst DECIMAL(10,2) NOT NULL DEFAULT 0,
  sgst DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','paid','cancelled')),
  payment_method TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE soap_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- User profiles: users can read/update their own
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);

-- Helper: get clinic_id for current user
CREATE OR REPLACE FUNCTION get_user_clinic_id()
RETURNS UUID AS $$
  SELECT clinic_id FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Clinics: users in same clinic can read
CREATE POLICY "Clinic members can view clinic" ON clinics FOR SELECT USING (id = get_user_clinic_id());
CREATE POLICY "Owners can update clinic" ON clinics FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Owners can insert clinic" ON clinics FOR INSERT WITH CHECK (owner_id = auth.uid());

-- Patients: clinic members can CRUD their patients
CREATE POLICY "Clinic can view patients" ON patients FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can insert patients" ON patients FOR INSERT WITH CHECK (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can update patients" ON patients FOR UPDATE USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can delete patients" ON patients FOR DELETE USING (clinic_id = get_user_clinic_id());

-- Appointments
CREATE POLICY "Clinic can view appointments" ON appointments FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can insert appointments" ON appointments FOR INSERT WITH CHECK (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can update appointments" ON appointments FOR UPDATE USING (clinic_id = get_user_clinic_id());

-- SOAP Notes
CREATE POLICY "Clinic can view notes" ON soap_notes FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can insert notes" ON soap_notes FOR INSERT WITH CHECK (clinic_id = get_user_clinic_id());

-- Prescriptions
CREATE POLICY "Clinic can view prescriptions" ON prescriptions FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can insert prescriptions" ON prescriptions FOR INSERT WITH CHECK (clinic_id = get_user_clinic_id());

-- Inventory
CREATE POLICY "Clinic can view inventory" ON inventory_items FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can manage inventory" ON inventory_items FOR ALL USING (clinic_id = get_user_clinic_id());

-- Invoices
CREATE POLICY "Clinic can view invoices" ON invoices FOR SELECT USING (clinic_id = get_user_clinic_id());
CREATE POLICY "Clinic can manage invoices" ON invoices FOR ALL USING (clinic_id = get_user_clinic_id());

-- ============================================================
-- DEMO SEED DATA (optional — uncomment to seed)
-- ============================================================
-- Insert a demo clinic (replace USER_UUID with your user's UUID from auth.users)
-- INSERT INTO clinics (name, address, phone, email, gstin, owner_id) VALUES
-- ('City Medical Clinic', '123 Main Street, Mumbai 400001', '+91 22 2222 3333', 'info@citymedical.com', '27AAPFU0939F1ZV', 'YOUR_USER_UUID');

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_patients_clinic ON patients(clinic_id);
CREATE INDEX idx_appointments_clinic_date ON appointments(clinic_id, appointment_date);
CREATE INDEX idx_soap_notes_patient ON soap_notes(patient_id);
CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id);
CREATE INDEX idx_invoices_clinic ON invoices(clinic_id);
CREATE INDEX idx_inventory_clinic ON inventory_items(clinic_id);
