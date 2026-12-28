import { describe, expect, it } from "vitest";
import { pickVoice } from "@/hooks/use-speaker";
const voices = [
  { lang: "en-US" },
  { lang: "hi-IN" },
  { lang: "ar-SA" },
  { lang: "en-IN" },
] as SpeechSynthesisVoice[];
describe("reading advice in the chosen language", () => {
  it("prefers the exact regional voice", () => {
    expect(pickVoice(voices, "en-IN")?.lang).toBe("en-IN");
  });
  it("uses a same-language voice when the exact region is missing", () => {
    expect(pickVoice(voices, "ar-AE")?.lang).toBe("ar-SA");
  });
  it("never substitutes another language when a voice is missing", () => {
    expect(pickVoice(voices, "te-IN")).toBeUndefined();
  });
});
