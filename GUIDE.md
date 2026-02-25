## ClinIQ — Hackathon Recreation Guide

### Overview

This guide explains how to rebuild and demo the **AI Clinical Workflow Copilot** step by step.  
You will:
- Build units in order
- Test each unit
- Be able to re-create it quickly during a hackathon

The app is already implemented; this guide is for **rebuilding / understanding**.

---

### Tech Stack

- **Framework**: Next.js 15 (App Router), TypeScript
- **UI**: Tailwind CSS, Radix UI primitives, Lucide icons
- **Backend**: Next.js API routes
- **DB & Auth**: Supabase
- **AI**: OpenAI (GPT‑4o‑mini), Web Speech API (browser)
- **Deploy**: Vercel

---

### Before You Start (One-time)

1. **Environment**
   - Node.js 18+ installed
   - npm available

2. **Supabase Project**
   - Create new Supabase project
   - Get:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`

3. **OpenAI**
   - Create API key from OpenAI dashboard

4. **Clone / Open Project**
   - Open `E:\Acadmic_Alchemists` in Cursor

5. **Install Dependencies**
   - Already installed, but if needed:
     - `npm install`

6. **Set Environment Variables**
   - In `.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL=...`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
     - `OPENAI_API_KEY=...`
     - `NEXT_PUBLIC_APP_URL=http://localhost:3000`

7. **Create Database Schema**
   - Open Supabase Dashboard → your project
   - Go to **SQL Editor**
   - Paste contents of `supabase/schema.sql`
   - Run it

---

### Unit 1 — Auth, Roles & Layout Shell

**Goal**: Email/password auth, 5 roles, and main dashboard shell.

Files to understand:
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`
- `src/lib/supabase/middleware.ts`
- `src/proxy.ts` (Next.js middleware)
- `src/app/layout.tsx`
- `src/app/page.tsx` (redirects to `/login`)
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `src/app/forgot-password/page.tsx`
- `src/components/layout/sidebar.tsx`
- `src/app/dashboard/layout.tsx`

**What to test**
- [ ] Visit `/login`:
  - Can login with existing user
  - Bad password shows error
- [ ] Visit `/register`:
  - Register as `admin` with clinic details
  - Confirm new user appears in Supabase `auth.users` & `user_profiles`
- [ ] Auth redirects:
  - Logged out + try `/dashboard` → redirected to `/login`
  - Logged in doctor → `/dashboard`
  - Logged in patient → `/patient`

---

### Unit 2 — Digital EMR (Patients)

**Goal**: Patient CRUD & basic EMR view.

Key files:
- `src/types/index.ts` (Patient type)
- `src/app/dashboard/patients/page.tsx`

Core features:
- Register patient with:
  - Name, DOB, gender, phone
  - Email, address
  - Blood group, ABHA ID
  - Allergies, chronic conditions, emergency contact
- Cards grid + search
- Detail view with tabs (overview, history, contact)

**What to test**
- [ ] Create patient; data appears in `patients` table
- [ ] Search by name or phone works
- [ ] Allergies show as red alert on card and modal
- [ ] ABHA ID shows as badge when present

---

### Unit 3 — Smart Scheduling

**Goal**: Appointment booking & status management.

File:
- `src/app/dashboard/appointments/page.tsx`

Features:
- Date filter
- Booking form:
  - Patient, doctor
  - Date, time, duration
  - In-person vs telemedicine
  - Chief complaint & notes
- Status flow:
  - `scheduled` → `in_progress` → `completed` / `cancelled`

**What to test**
- [ ] Book appointment for today
- [ ] Dashboard `/dashboard` shows updated count
- [ ] Changing date updates list
- [ ] Buttons change status correctly

---

### Unit 4 — Ambient Scribing (Voice → SOAP)

**Goal**: Real-time voice capture converted to SOAP using OpenAI.

Files:
- `src/app/dashboard/scribing/page.tsx`
- `src/app/api/ai/soap/route.ts`
- `src/lib/openai.ts` (`generateSOAPNote`)

Features:
- Microphone button:
  - Uses Web Speech API
  - Live transcript in textarea
- Button “Generate SOAP Note”:
  - Calls `/api/ai/soap`
  - Fills `Subjective, Objective, Assessment, Plan`
- Save SOAP to `soap_notes` table.

**What to test**
- [ ] Use **Chrome/Edge**
- [ ] Microphone permission prompt appears
- [ ] Transcript appears as you speak
- [ ] SOAP generation succeeds and has medical-style text
- [ ] Note saved to Supabase

---

### Unit 5 — Symptom Prompting & Diagnostics

**Goal**: Symptoms → AI differential diagnosis + chat.

Files:
- `src/app/dashboard/diagnostics/page.tsx`
- `src/app/api/ai/diagnose/route.ts`
- `src/app/api/ai/symptom-chat/route.ts`
- `src/lib/openai.ts` (`getDiagnosticSupport`, `getSymptomChatResponse`)

Features:
- Symptom chips (add/ remove)
- AI gives:
  - Conditions
  - Probability (high/medium/low)
  - ICD code
  - Reasoning
- Separate AI chat tab for clinical Q&A.

**What to test**
- [ ] Add multiple symptoms
- [ ] Diagnosis list with ICD codes & probabilities
- [ ] Chat flow keeps context over multiple questions

---

### Unit 6 — Medication Assistant

**Goal**: AI-suggested prescriptions plus manual editing.

Files:
- `src/app/dashboard/medications/page.tsx`
- `src/app/api/ai/medications/route.ts`
- `src/lib/openai.ts` (`getMedicationSuggestions`)

Features:
- Select patient (optional)
- Enter diagnosis
- Click “AI Medication Suggestions”
  - Fills medication list
- Add/edit manual medications
- Save to `prescriptions` table.

**What to test**
- [ ] Given a diagnosis, AI returns 2–5 medications
- [ ] Editable before saving
- [ ] Prescription appears in list and DB

---

### Unit 7 — Face Recognition Check‑in (Demo)

**Goal**: Show the UX of face-based check‑in.

File:
- `src/app/dashboard/face-checkin/page.tsx`

Features:
- Camera on/off
- Simulated scan animation
- Random patient match from DB
- Side panel explains real integration (face-api.js / Rekognition).

**What to test**
- [ ] Camera permission & feed working
- [ ] Scan animation
- [ ] Patient card after a scan

---

### Unit 8 — Inventory & Materials

**Goal**: Track medicines/equipment quantities & alerts.

File:
- `src/app/dashboard/inventory/page.tsx`

Features:
- Add item with:
  - Category, unit, quantity, min_quantity
  - Cost & selling price
  - Expiry date, supplier
- Low-stock banner
- Increase / decrease quantity
- Table view with filters.

**What to test**
- [ ] Low stock triggers orange banner
- [ ] +/- buttons update DB
- [ ] Expired items highlighted

---

### Unit 9 — WhatsApp (Demo Integration)

**Goal**: Show templated bulk messaging UX.

File:
- `src/app/dashboard/whatsapp/page.tsx`

Features:
- Predefined templates (appointment, prescription, follow-up, report, bill)
- Recipient multi-select
- Message log with status
- Actual send is **mocked**.

**What to test**
- [ ] Template selection populates message
- [ ] {{name}} replaced with patient first name
- [ ] Log entries created with fake statuses

---

### Unit 10 — Telemedicine (Demo UI)

**Goal**: Show video consultation workflow.

File:
- `src/app/dashboard/telemedicine/page.tsx`

Features:
- Upcoming calls list
- Fake call UI:
  - Patient avatar
  - Call timer
  - Mic/video toggle
  - End call button
- Copy meeting link (for WhatsApp sharing).

**What to test**
- [ ] Start call from list
- [ ] Timer and controls behave correctly
- [ ] Copy link goes to clipboard

---

### Unit 11 — GST-Compliant Billing

**Goal**: Create invoices with CGST/SGST.

File:
- `src/app/dashboard/billing/page.tsx`
- `src/lib/utils.ts` (`calculateGST`, `generateInvoiceNumber`)

Features:
- Multi-item invoice
- Configurable GST rate per line
- Derived:
  - Subtotal
  - CGST & SGST
  - Grand total
- Draft vs Paid status.

**What to test**
- [ ] Multiple line items at different GST rates
- [ ] Totals match manual calculation
- [ ] Status transition draft → paid works

---

### Unit 12 — ABDM (Ayushman Bharat) Demo

**Goal**: Show flows for ABHA creation, linking & records.

File:
- `src/app/dashboard/abdm/page.tsx`

Features:
- Simulated ABHA creation:
  - Phone → OTP → success ID
- Link existing ABHA
- Show mock linked records.

**What to test**
- [ ] 3‑step wizard runs cleanly
- [ ] Fake ABHA looks like 14‑digit ID
- [ ] Linked records list renders

---

### Unit 13 — Analytics

**Goal**: Provide overview of clinical & business metrics.

File:
- `src/app/dashboard/analytics/page.tsx`

Features:
- KPIs:
  - Total patients
  - Appointments in period
  - Revenue in period
  - Completion rate
- Charts (Recharts):
  - Weekly appointments & revenue (bar)
  - Monthly revenue vs target (line)
  - Patients by condition (pie – mock)
  - Appointment types (pie – mock)

**What to test**
- [ ] Period selector (7/30/90/365 days) changes API ranges
- [ ] All charts render without errors

---

### Unit 14 — Patient Portal

**Goal**: Patient-facing experience separate from clinic dashboard.

Files:
- `src/app/patient/layout.tsx`
- `src/app/patient/page.tsx`
- `src/app/patient/records/page.tsx`
- `src/app/patient/appointments/page.tsx`
- `src/app/patient/prescriptions/page.tsx`
- `src/app/patient/bills/page.tsx`

Features:
- Different sidebar, branding “Patient Portal”
- Mocked but realistic dashboards

**What to test**
- [ ] Patient role logs into `/patient`
- [ ] Non-patient roles redirected away from `/patient`
- [ ] All 4–5 sections navigate properly

---

### Unit 15 — Settings & Multi‑Clinic

**Goal**: Profile, clinic settings, notifications & security.

File:
- `src/app/dashboard/settings/page.tsx`

Features:
- Profile tab: name, phone
- Clinic tab: name, address, GSTIN
- Notification toggles (UI only)
- Security tab (password & 2FA placeholders).

**What to test**
- [ ] Profile save updates `user_profiles`
- [ ] Clinic info visually updates (clinic name on sidebar, billing header)

---

### Running Locally

From `E:\Acadmic_Alchemists`:

```bash
npm run dev
```

Then open:
- `http://localhost:3000/login`

---

### Deploying to Vercel

1. Push repo to GitHub
2. Import into Vercel
3. Set env vars in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY`
   - `NEXT_PUBLIC_APP_URL` (your production URL)
4. Deploy

---

### Suggested Demo Flow (5–7 minutes)

1. Login as **Doctor**
2. Register a **patient** (with allergy)
3. Book an **appointment**
4. Use **Ambient Scribing** during mock consult
5. Run **Diagnostic Support**
6. Generate **Prescription** with AI
7. Show **Inventory** alert + **Billing** with GST
8. Show **WhatsApp** reminder (mock)
9. Show **ABDM** screens
10. Switch to **Patient Portal** and show their view

