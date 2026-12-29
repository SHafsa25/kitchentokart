import { useCallback, useEffect, useRef, useState } from "react";

import { LANG_INFO, type Lang } from "@/lib/i18n";
import { isApplePhone, prefersLiveSpeech } from "@/lib/voice-mode";
import { useRecorder, type Heard } from "./use-recorder";
import { getRecognition, isFramed, useSpeech, type SpeechProblem } from "./use-speech";

export type VoiceProblem = SpeechProblem | "micBlockedHere" | "micBlockedOther";
type Callbacks = {
  /** Words so far, while live recognition is running. */
  onWords: (text: string) => void;
  /** The finished words of a recording. */
  onRecorded: (heard: Heard) => void;
};

/** One microphone for every phone: live words where the browser is good at it, else record and send. */
export function useVoice(lang: Lang) {
  const live = useSpeech(LANG_INFO[lang].speech);
  const recorder = useRecorder(lang);
  const [mode, setMode] = useState<"live" | "record">("record");
  const [apple, setApple] = useState(false);
  const waiting = useRef<Callbacks | null>(null);
  const { start: startLive, stop: stopLive, cancel: cancelLive } = live;
  const { start: startRecorder, stop: stopRecorder, cancel: cancelRecorder } = recorder;

  useEffect(() => {
    const { userAgent, maxTouchPoints } = navigator;
    setApple(isApplePhone(userAgent, maxTouchPoints));
    if (prefersLiveSpeech(userAgent, maxTouchPoints, Boolean(getRecognition()))) setMode("live");
  }, []);

  // Live recognition can exist and still fail (no network service, language not installed). Record
  // instead from then on, at once when the cook has not been heard yet.
  useEffect(() => {
    if (mode !== "live" || live.problem !== "voiceProblem") return;
    setMode("record");
    const callbacks = waiting.current;
    waiting.current = null;
    if (callbacks) void startRecorder(callbacks.onRecorded);
  }, [live.problem, mode, startRecorder]);

  const start = useCallback(
    (callbacks: Callbacks) => {
      if (mode === "record") return void startRecorder(callbacks.onRecorded);
      waiting.current = callbacks;
      startLive((text) => {
        waiting.current = null;
        callbacks.onWords(text);
      });
    },
    [mode, startLive, startRecorder],
  );
  const stop = useCallback(() => {
    waiting.current = null;
    stopLive();
    stopRecorder();
  }, [stopLive, stopRecorder]);
  const cancel = useCallback(() => {
    waiting.current = null;
    cancelLive();
    cancelRecorder();
  }, [cancelLive, cancelRecorder]);

  const problem: VoiceProblem | null =
    mode === "live"
      ? live.problem
      : recorder.problem === "blocked"
        ? isFramed()
          ? "micFramed"
          : apple
            ? "micBlockedHere"
            : "micBlockedOther"
        : recorder.problem;

  return {
    mode,
    phase: mode === "live" ? live.phase : recorder.phase,
    problem,
    start,
    stop,
    cancel,
  };
}
