import { useCallback, useEffect, useRef, useState } from "react";

// TypeScript ships no types for the Web Speech API; these cover what this hook uses.
type Recognition = {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionConstructor = new () => Recognition;

export type SpeechProblem =
  "voiceUnsupported" | "micBlocked" | "micFramed" | "micMissing" | "noSpeech" | "voiceProblem";

/** "starting" lasts until the microphone is really open, permission question included. */
export type SpeechPhase = "idle" | "starting" | "listening";

// Some browsers offer speech recognition but never answer. These end the wait with a message.
const OPEN_MIC_MS = 5_000;
const FIRST_WORDS_MS = 12_000;

function getRecognition(): RecognitionConstructor | undefined {
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/** True when the app is shown inside another page, which can keep the microphone from it. */
export function isFramed() {
  return window.self !== window.top;
}

function toProblem(code: string): SpeechProblem {
  if (code === "no-speech") return "noSpeech";
  if (code === "audio-capture") return "micMissing";
  if (code === "not-allowed") return isFramed() ? "micFramed" : "micBlocked";
  return "voiceProblem";
}

export function useSpeech(speechLang: string) {
  const [supported, setSupported] = useState(true);
  const [phase, setPhase] = useState<SpeechPhase>("idle");
  const [problem, setProblem] = useState<SpeechProblem | null>(null);
  const active = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Drops the current recording at once, keeping the words already shown. */
  const cancel = useCallback(() => {
    const recognition = active.current;
    active.current = null;
    clearTimeout(timer.current);
    setPhase("idle");
    recognition?.abort();
  }, []);

  useEffect(() => {
    const available = Boolean(getRecognition());
    setSupported(available);
    if (!available) setProblem("voiceUnsupported");
    return () => {
      const recognition = active.current;
      active.current = null;
      clearTimeout(timer.current);
      recognition?.abort();
    };
  }, []);

  /** Starts listening and reports everything heard so far on each update. */
  const start = useCallback(
    (onHeard: (text: string) => void) => {
      const Recognition = getRecognition();
      if (!Recognition || active.current) return;

      const recognition = new Recognition();
      recognition.lang = speechLang;
      recognition.interimResults = true;
      let heard = false;

      const finish = (reason: SpeechProblem | null) => {
        if (active.current !== recognition) return;
        cancel();
        setProblem(reason);
      };
      const giveUpAfter = (ms: number, reason: SpeechProblem) => {
        if (active.current !== recognition) return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => finish(reason), ms);
      };

      // Fires once permission is given, so the wait for the cook's answer is never cut short.
      recognition.onstart = () => giveUpAfter(OPEN_MIC_MS, "voiceProblem");
      recognition.onaudiostart = () => {
        if (active.current !== recognition) return;
        setPhase("listening");
        giveUpAfter(FIRST_WORDS_MS, "noSpeech");
      };
      recognition.onresult = ({ results }) => {
        if (active.current !== recognition) return;
        const text = Array.from(results, (result) => result[0]?.transcript ?? "")
          .join("")
          .trim();
        if (!text) return;
        clearTimeout(timer.current);
        heard = true;
        setPhase("listening");
        onHeard(text);
      };
      recognition.onerror = ({ error }) => {
        if (active.current !== recognition || error === "aborted") return;
        console.warn(`Speech recognition stopped: ${error} (${speechLang})`);
        finish(toProblem(error));
      };
      recognition.onend = () => finish(heard ? null : "noSpeech");

      active.current = recognition;
      setProblem(null);
      setPhase("starting");
      try {
        recognition.start();
      } catch (error) {
        console.warn("Speech recognition did not start", error);
        finish("voiceProblem");
      }
    },
    [speechLang, cancel],
  );

  /** Ends the recording and waits for the last words to arrive. */
  const stop = useCallback(() => active.current?.stop(), []);

  return { supported, phase, problem, start, stop, cancel };
}
