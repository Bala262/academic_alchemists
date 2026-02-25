import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateSOAPNote(transcript: string): Promise<{
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a medical scribe assistant. Convert the provided clinical consultation transcript into a structured SOAP note.
Return a JSON object with exactly these keys: subjective, objective, assessment, plan.
Be concise, clinical, and accurate. Use proper medical terminology.`,
      },
      {
        role: "user",
        content: `Convert this transcript to a SOAP note:\n\n${transcript}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content || "{}";
  return JSON.parse(content);
}

export async function getDiagnosticSupport(symptoms: string[]): Promise<
  Array<{
    condition: string;
    probability: "high" | "medium" | "low";
    icd_code: string;
    reasoning: string;
  }>
> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a clinical decision support system. Given a list of symptoms, provide a differential diagnosis.
Return a JSON object with key "diagnoses" containing an array of objects, each with: condition, probability (high/medium/low), icd_code, reasoning.
Provide 3-5 differential diagnoses. This is for educational/decision support only, not for definitive diagnosis.`,
      },
      {
        role: "user",
        content: `Patient symptoms: ${symptoms.join(", ")}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content || '{"diagnoses":[]}';
  const data = JSON.parse(content);
  return data.diagnoses || [];
}

export async function getMedicationSuggestions(
  diagnosis: string,
  patientInfo: { age: number; allergies: string; conditions: string }
): Promise<
  Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }>
> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a medication assistant for Indian clinical settings. Suggest appropriate medications.
Return a JSON object with key "medications" containing an array of objects, each with: name, dosage, frequency, duration, instructions.
Consider patient age, allergies, and existing conditions. This is decision support only.`,
      },
      {
        role: "user",
        content: `Diagnosis: ${diagnosis}
Patient: Age ${patientInfo.age}, Allergies: ${patientInfo.allergies || "None"}, Conditions: ${patientInfo.conditions || "None"}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content || '{"medications":[]}';
  const data = JSON.parse(content);
  return data.medications || [];
}

export async function getSymptomChatResponse(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  patientContext?: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a clinical assistant helping doctors gather patient history and symptoms.
Ask focused follow-up questions to understand symptoms better. Be concise and clinical.
${patientContext ? `Patient context: ${patientContext}` : ""}
Always remind that this is decision support, not a final diagnosis.`,
      },
      ...messages,
    ],
  });

  return response.choices[0].message.content || "";
}
