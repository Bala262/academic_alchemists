import { NextRequest, NextResponse } from "next/server";
import { getSymptomChatResponse } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const { messages, context } = await request.json();
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages required" }, { status: 400 });
    }
    const reply = await getSymptomChatResponse(messages, context);
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Symptom chat error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
