import { useCallback, useEffect, useRef, useState } from "react";

// TypeScript ships no types for the Web Speech API; these cover what this hook uses.
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionConstructor = new () => Recognition;

export type SpeechProblem = "voiceUnsupported" | "micBlocked" | "noSpeech" | "voiceProblem";

function getRecognition(): RecognitionConstructor | undefined {
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

function toProblem(code: string): SpeechProblem {
  if (code === "no-speech") return "noSpeech";
  if (code === "not-allowed" || code === "audio-capture") return "micBlocked";
  return "voiceProblem";
}

export function useSpeech(speechLang: string) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState<SpeechProblem | null>(null);
  const active = useRef<Recognition | null>(null);

  /** Drops the current recording at once, keeping the words already shown. */
  const cancel = useCallback(() => {
    const recognition = active.current;
    active.current = null;
    setListening(false);
    recognition?.abort();
  }, []);

  useEffect(() => {
    const available = Boolean(getRecognition());
    setSupported(available);
    if (!available) setProblem("voiceUnsupported");
    return () => {
      active.current?.abort();
      active.current = null;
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
      let failed = false;

      recognition.onresult = ({ results }) => {
        if (active.current !== recognition) return;
        const text = Array.from(results, (result) => result[0]?.transcript ?? "")
          .join("")
          .trim();
        if (!text) return;
        heard = true;
        onHeard(text);
      };
      recognition.onerror = ({ error }) => {
        if (active.current !== recognition) return;
        failed = true;
        setProblem(toProblem(error));
      };
      recognition.onend = () => {
        if (active.current !== recognition) return;
        active.current = null;
        setListening(false);
        if (!heard && !failed) setProblem("noSpeech");
      };

      active.current = recognition;
      setProblem(null);
      setListening(true);
      try {
        recognition.start();
      } catch {
        active.current = null;
        setListening(false);
        setProblem("voiceProblem");
      }
    },
    [speechLang],
  );

  /** Ends the recording and waits for the last words to arrive. */
  const stop = useCallback(() => active.current?.stop(), []);

  return { supported, listening, problem, start, stop, cancel };
}
