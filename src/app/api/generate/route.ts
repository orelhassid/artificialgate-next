import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";
import { getGeminiClient, TEXT_MODEL } from "@/lib/ai/gemini";

export async function POST(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const { prompt, templateId, templateTitle, skipImagePreview, useGrounding, outputSettings } = body;

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();
  const client = getGeminiClient();

  // Build full prompt with output settings suffix if provided
  let fullPrompt = prompt;
  if (outputSettings) {
    const { buildOutputInstructionSuffix } = await import("@/lib/outputSettings");
    fullPrompt += buildOutputInstructionSuffix(outputSettings);
  }

  const model = client.getGenerativeModel({ model: TEXT_MODEL });
  const result = await model.generateContent(fullPrompt);
  const text = result.response.text();

  // Persist to history
  const requestId = body.requestId ?? crypto.randomUUID();
  await supabase.from("generation_history").upsert(
    {
      user_id: userId,
      template_id: templateId ?? null,
      template_title: templateTitle ?? null,
      prompt,
      output: text,
      request_id: requestId,
    },
    { onConflict: "request_id" },
  );

  return NextResponse.json({ text });
}
