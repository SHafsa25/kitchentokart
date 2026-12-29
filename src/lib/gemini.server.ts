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

type Question = {
  system: string;
  parts: GeminiPart[];
  schema?: Record<string, unknown>;
  maxTokens?: number;
  temperature?: number;
};

/** One call. It throws when Gemini is busy or unreachable, so the caller can try once more. */
async function askOnce(input: Question, key: string, signal: AbortSignal): Promise<string | null> {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal,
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
  // Busy or over the free-tier minute limit: worth one more try. Anything else is final.
  if (response.status === 429 || response.status >= 500) throw new Error("Gemini is busy");
  if (!response.ok) return null;
  const candidate = replySchema.parse(await response.json()).candidates?.[0];
  if (candidate?.finishReason !== "STOP") return null;
  const text = (candidate.content?.parts ?? [])
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  return text || null;
}

const QUICK_LIMIT_MS = 12000;
const SECOND_TRY_MS = 3500;

/**
 * For a cook who is waiting with the phone in her hand. When the first call has not answered soon,
 * a second one starts and the faster of the two counts. Never takes longer than the limit.
 */
export async function askGeminiQuickly(input: Question): Promise<string | null> {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) return null;
  const calls = new AbortController();
  const limit = setTimeout(() => calls.abort(), QUICK_LIMIT_MS);
  const second = async () => {
    await new Promise((resolve) => setTimeout(resolve, SECOND_TRY_MS));
    return askOnce(input, key, calls.signal);
  };
  try {
    return await Promise.any([askOnce(input, key, calls.signal), second()]);
  } catch {
    return null;
  } finally {
    clearTimeout(limit);
    calls.abort();
  }
}

/**
 * One finished answer from the free-tier Gemini Flash model, or null when it cannot answer.
 * Never log what is sent or returned: it holds the cook's voice, photos and words.
 */
export async function askGemini(input: Question): Promise<string | null> {
  const key = process.env["GEMINI_API_KEY"];
  if (!key) return null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const signal = AbortSignal.timeout(25000);
    try {
      return await askOnce(input, key, signal);
    } catch {
      if (signal.aborted) return null;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  return null;
}
