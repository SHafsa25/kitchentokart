import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpeech } from "@/hooks/use-speech";
class FakeRecognition {
  static all: FakeRecognition[] = [];
  lang = "";
  continuous = false;
  interimResults = false;
  onstart?: () => void;
  onaudiostart?: () => void;
  onresult?: (e: unknown) => void;
  onerror?: (e: { error: string }) => void;
  onend?: () => void;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() {
    FakeRecognition.all.push(this);
  }
}
function setup(language = "ar-SA") {
  const heard = vi.fn();
  const { result } = renderHook(() => useSpeech(language));
  act(() => result.current.start(heard));
  const mic = FakeRecognition.all.at(-1)!;
  return { result, heard, mic };
}
function phrase(mic: FakeRecognition, text: string, final = false) {
  act(() =>
    mic.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: final })] }),
  );
}
describe("continuous microphone", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeRecognition.all = [];
    vi.stubGlobal("webkitSpeechRecognition", FakeRecognition);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it.each([
    ["te-IN", "బిర్యానీ"],
    ["hi-IN", "बिरयानी"],
    ["en-IN", "biryani"],
    ["ar-SA", "أريد طبخ"],
  ])("listens continuously with live results in %s", (language, text) => {
    const { mic, heard } = setup(language);
    expect(mic).toMatchObject({ lang: language, continuous: true, interimResults: true });
    phrase(mic, text);
    expect(heard).toHaveBeenLastCalledWith(text);
  });
  it("appends Arabic phrases after the browser stops and restarts", () => {
    const { mic, heard, result } = setup();
    act(() => mic.onstart?.());
    phrase(mic, "أريد طبخ", true);
    act(() => mic.onend?.());
    act(() => vi.advanceTimersByTime(200));
    const next = FakeRecognition.all.at(-1)!;
    expect(next).not.toBe(mic);
    phrase(next, "في الرياض", true);
    expect(heard).toHaveBeenLastCalledWith("أريد طبخ في الرياض");
    expect(result.current.phase).toBe("listening");
  });
  it("shows changing interim words without duplicating finished phrases", () => {
    const { mic, heard } = setup();
    phrase(mic, "أريد");
    phrase(mic, "أريد طبخ", true);
    expect(heard).toHaveBeenLastCalledWith("أريد طبخ");
  });
  it("stops after exactly eight seconds of silence without clearing words", () => {
    const { mic, result, heard } = setup();
    act(() => mic.onstart?.());
    phrase(mic, "كبسة");
    act(() => vi.advanceTimersByTime(7999));
    expect(result.current.phase).toBe("listening");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.phase).toBe("idle");
    expect(mic.stop).toHaveBeenCalledOnce();
    expect(heard).toHaveBeenLastCalledWith("كبسة");
    act(() => mic.onend?.());
    act(() => vi.advanceTimersByTime(200));
    expect(FakeRecognition.all).toHaveLength(1);
  });
  it("manual stop prevents automatic restart and retains words", () => {
    const { mic, result, heard } = setup();
    phrase(mic, "كبسة");
    act(() => result.current.stop());
    act(() => mic.onend?.());
    act(() => vi.advanceTimersByTime(1000));
    expect(FakeRecognition.all).toHaveLength(1);
    expect(heard).toHaveBeenLastCalledWith("كبسة");
    expect(result.current.phase).toBe("idle");
  });
  it("does not time out the permission prompt", () => {
    const { result } = setup();
    act(() => vi.advanceTimersByTime(60000));
    expect(result.current.phase).toBe("starting");
  });
  it.each([
    ["not-allowed", "micBlocked"],
    ["audio-capture", "micMissing"],
    ["network", "voiceProblem"],
  ])("explains %s", (error, problem) => {
    const { mic, result } = setup();
    act(() => mic.onerror?.({ error }));
    expect(result.current.problem).toBe(problem);
  });
  it("changing language cancels the old recording", () => {
    const { result, rerender } = renderHook(({ lang }) => useSpeech(lang), {
      initialProps: { lang: "ar-SA" },
    });
    act(() => result.current.start(vi.fn()));
    const mic = FakeRecognition.all.at(-1)!;
    rerender({ lang: "en-IN" });
    expect(mic.abort).toHaveBeenCalled();
    expect(result.current.phase).toBe("idle");
  });
});
