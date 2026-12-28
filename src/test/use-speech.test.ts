import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSpeech } from "@/hooks/use-speech";

class FakeRecognition {
  static last: FakeRecognition;
  lang = "";
  onstart?: () => void;
  onaudiostart?: () => void;
  onresult?: (event: unknown) => void;
  onerror?: (event: { error: string }) => void;
  onend?: () => void;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() {
    FakeRecognition.last = this;
  }
}

function startHook() {
  const heard = vi.fn();
  const { result } = renderHook(() => useSpeech("te-IN"));
  act(() => result.current.start(heard));
  return { result, heard, mic: FakeRecognition.last };
}

describe("speaking a question", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("webkitSpeechRecognition", FakeRecognition);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("listens in the chosen language and shows the words", () => {
    const { result, heard, mic } = startHook();
    expect(mic.lang).toBe("te-IN");
    act(() => mic.onstart?.());
    act(() => mic.onaudiostart?.());
    expect(result.current.phase).toBe("listening");
    act(() => mic.onresult?.({ results: [[{ transcript: "బిర్యానీ" }]] }));
    act(() => vi.advanceTimersByTime(60_000));
    act(() => mic.onend?.());
    expect(heard).toHaveBeenCalledWith("బిర్యానీ");
    expect(result.current).toMatchObject({ phase: "idle", problem: null });
  });

  it.each([
    ["te-IN", "బిర్యానీ"],
    ["hi-IN", "बिरयानी"],
    ["en-IN", "biryani"],
    ["ar-SA", "برياني"],
  ])("uses %s and preserves the recognized script", (language, transcript) => {
    const heard = vi.fn();
    const { result } = renderHook(() => useSpeech(language));
    act(() => result.current.start(heard));
    expect(FakeRecognition.last.lang).toBe(language);
    act(() => FakeRecognition.last.onresult?.({ results: [[{ transcript }]] }));
    expect(heard).toHaveBeenCalledWith(transcript);
  });

  it("does not claim to listen while waiting for permission", () => {
    const { result } = startHook();
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toMatchObject({ phase: "starting", problem: null });
  });

  it("says so when the microphone never opens or nothing is heard", () => {
    const silent = startHook();
    act(() => silent.mic.onstart?.());
    act(() => vi.advanceTimersByTime(6_000));
    expect(silent.result.current).toMatchObject({ phase: "idle", problem: "voiceProblem" });

    const quiet = startHook();
    act(() => quiet.mic.onaudiostart?.());
    act(() => vi.advanceTimersByTime(13_000));
    expect(quiet.result.current).toMatchObject({ phase: "idle", problem: "noSpeech" });
  });

  it.each([
    ["not-allowed", "micBlocked"],
    ["audio-capture", "micMissing"],
    ["network", "voiceProblem"],
    ["no-speech", "noSpeech"],
  ])("explains the browser error %s", (error, problem) => {
    const { result, mic } = startHook();
    act(() => mic.onerror?.({ error }));
    expect(result.current).toMatchObject({ phase: "idle", problem });
  });
});
