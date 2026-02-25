import { NextRequest, NextResponse } from "next/server";
import { getDiagnosticSupport } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const { symptoms } = await request.json();
    if (!symptoms || !Array.isArray(symptoms)) {
      return NextResponse.json({ error: "Symptoms array required" }, { status: 400 });
    }
    const diagnoses = await getDiagnosticSupport(symptoms);
    return NextResponse.json({ diagnoses });
  } catch (error) {
    console.error("Diagnostic error:", error);
    return NextResponse.json({ error: "Failed to generate diagnoses" }, { status: 500 });
  }
}
