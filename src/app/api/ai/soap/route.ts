import { NextRequest, NextResponse } from "next/server";
import { generateSOAPNote } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const { transcript } = await request.json();
    if (!transcript) {
      return NextResponse.json({ error: "Transcript required" }, { status: 400 });
    }
    const soap = await generateSOAPNote(transcript);
    return NextResponse.json(soap);
  } catch (error) {
    console.error("SOAP generation error:", error);
    return NextResponse.json({ error: "Failed to generate SOAP note" }, { status: 500 });
  }
}
