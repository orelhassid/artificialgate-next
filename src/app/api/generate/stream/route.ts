import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";
import { getGeminiClient, TEXT_MODEL } from "@/lib/ai/gemini";

function sseEvent(data: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`);
}

export async function POST(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const { prompt, templateId, templateTitle, outputSettings } = body;

  if (!prompt?.trim()) {
    return new Response(`data: ${JSON.stringify({ error: "Prompt is required" })}\n\n`, {
      status: 400,
      headers: { "Content-Type": "text/event-stream" },
    });
  }

  const supabase = createSupabaseServerClient();
  const client = getGeminiClient();

  let fullPrompt = prompt;
  if (outputSettings) {
    const { buildOutputInstructionSuffix } = await import("@/lib/outputSettings");
    fullPrompt += buildOutputInstructionSuffix(outputSettings);
  }

  const model = client.getGenerativeModel({ model: TEXT_MODEL });

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const result = await model.generateContentStream(fullPrompt);
        let fullText = "";

        for await (const chunk of result.stream) {
          const token = chunk.text();
          if (token) {
            fullText += token;
            controller.enqueue(sseEvent({ token }));
          }
        }

        // Save to history
        const requestId = body.requestId ?? crypto.randomUUID();
        await supabase.from("generation_history").upsert(
          {
            user_id: userId,
            template_id: templateId ?? null,
            template_title: templateTitle ?? null,
            prompt,
            output: fullText,
            request_id: requestId,
          },
          { onConflict: "request_id" },
        );

        controller.enqueue(sseEvent({ done: true }));
      } catch (err: unknown) {
        controller.enqueue(sseEvent({ error: (err as Error).message ?? "Generation failed" }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
