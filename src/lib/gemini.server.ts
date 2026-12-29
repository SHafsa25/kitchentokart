import { z } from "zod";

export type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

const replySchema = z.object({
  candidates: z
    .array(
      z.object({
        finishReason: z.string().optional(),
        content: z
          .object({
            parts: z
              .array(z.object({ text: z.string().optional(), thought: z.boolean().optional() }))
              .optional(),
          })
          .optional(),
      }),
    )
    .optional(),
});

/**
 * One finished answer from the free-tier Gemini Flash model, or null when it cannot answer.
 * Never log what is sent or returned: it holds the cook's voice, photos and words.
 */
export async function askGemini(input: {
  system: string;
  parts: GeminiPart[];
  schema?: Record<string, unknown>;
  maxTokens?: number;
  temperature?: number;
}): Promise<string | null> {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) return null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          signal: AbortSignal.timeout(25000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: input.system }] },
            contents: [{ role: "user", parts: input.parts }],
            generationConfig: {
              temperature: input.temperature ?? 0.2,
              maxOutputTokens: input.maxTokens ?? 800,
              ...(input.schema
                ? { responseMimeType: "application/json", responseSchema: input.schema }
                : {}),
            },
          }),
        },
      );
      if (response.ok) {
        const candidate = replySchema.parse(await response.json()).candidates?.[0];
        if (candidate?.finishReason !== "STOP") return null;
        const text = (candidate.content?.parts ?? [])
          .filter((part) => !part.thought)
          .map((part) => part.text ?? "")
          .join("")
          .trim();
        return text || null;
      }
      // Busy or over the free-tier minute limit: worth one more try. Anything else is final.
      if (response.status !== 429 && response.status < 500) return null;
    } catch {
      return null;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  return null;
}
