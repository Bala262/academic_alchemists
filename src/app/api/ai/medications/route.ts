import { NextRequest, NextResponse } from "next/server";
import { getMedicationSuggestions } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const { diagnosis, patientAge, allergies, conditions } = await request.json();
    if (!diagnosis) {
      return NextResponse.json({ error: "Diagnosis required" }, { status: 400 });
    }
    const medications = await getMedicationSuggestions(diagnosis, {
      age: patientAge || 40,
      allergies: allergies || "",
      conditions: conditions || "",
    });
    return NextResponse.json({ medications });
  } catch (error) {
    console.error("Medication suggestion error:", error);
    return NextResponse.json({ error: "Failed to get medication suggestions" }, { status: 500 });
  }
}
