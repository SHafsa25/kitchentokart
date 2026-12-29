import { useCallback, useEffect, useRef, useState } from "react";
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onresult:
    | ((e: {
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
      }) => void)
    | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionConstructor = new () => Recognition;
export type SpeechProblem =
  "voiceUnsupported" | "micBlocked" | "micFramed" | "micMissing" | "noSpeech" | "voiceProblem";
export type SpeechPhase = "idle" | "starting" | "listening";
function getRecognition() {
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
export function isFramed() {
  return window.self !== window.top;
}
export function useSpeech(speechLang: string) {
  const [supported, setSupported] = useState(true),
    [phase, setPhase] = useState<SpeechPhase>("idle"),
    [problem, setProblem] = useState<SpeechProblem | null>(null);
  const active = useRef<Recognition | null>(null),
    wanted = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout>>(undefined),
    restart = useRef<ReturnType<typeof setTimeout>>(undefined),
    callback = useRef<(t: string) => void>(() => {}),
    committed = useRef(""),
    lastWords = useRef("");
  const cancel = useCallback(() => {
    wanted.current = false;
    clearTimeout(timer.current);
    timer.current = undefined;
    clearTimeout(restart.current);
    const r = active.current;
    active.current = null;
    setPhase("idle");
    r?.abort();
  }, []);
  useEffect(() => {
    const available = Boolean(getRecognition());
    setSupported(available);
    if (!available) setProblem("voiceUnsupported");
    return cancel;
  }, [cancel, speechLang]);
  const start = useCallback(
    (onHeard: (text: string) => void) => {
      const Constructor = getRecognition();
      if (!Constructor || wanted.current) return;
      wanted.current = true;
      callback.current = onHeard;
      committed.current = "";
      lastWords.current = "";
      setProblem(null);
      setPhase("starting");
      const finish = (p: SpeechProblem | null) => {
        cancel();
        setProblem(p);
      };
      const silence = () => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          wanted.current = false;
          clearTimeout(restart.current);
          setPhase("idle");
          active.current?.stop();
        }, 8000);
      };
      const open = () => {
        if (!wanted.current) return;
        const r = new Constructor();
        active.current = r;
        r.lang = speechLang;
        r.continuous = true;
        r.interimResults = true;
        let current = "";
        let final = "";
        r.onstart = () => {
          if (active.current === r && wanted.current) {
            setPhase("listening");
            if (!timer.current) silence();
          }
        };
        r.onaudiostart = () => {
          if (active.current === r && wanted.current) {
            setPhase("listening");
            if (!timer.current) silence();
          }
        };
        r.onresult = ({ results }) => {
          if (active.current !== r) return;
          const all = Array.from(results);
          current = all
            .map((a) => a[0]?.transcript ?? "")
            .join(" ")
            .trim();
          final = all
            .filter((a) => a.isFinal)
            .map((a) => a[0]?.transcript ?? "")
            .join(" ")
            .trim();
          const text = [committed.current, current].filter(Boolean).join(" ");
          if (text) {
            callback.current(text);
            setPhase(wanted.current ? "listening" : "idle");
            if (text !== lastWords.current && wanted.current) {
              lastWords.current = text;
              silence();
            }
          }
        };
        r.onerror = ({ error }) => {
          if (active.current !== r || error === "aborted") return;
          if (error === "no-speech") return;
          finish(
            error === "not-allowed"
              ? isFramed()
                ? "micFramed"
                : "micBlocked"
              : error === "audio-capture"
                ? "micMissing"
                : "voiceProblem",
          );
        };
        r.onend = () => {
          if (active.current !== r) return;
          committed.current = [committed.current, current || final].filter(Boolean).join(" ");
          active.current = null;
          if (wanted.current) restart.current = setTimeout(open, 200);
          else {
            clearTimeout(timer.current);
            setPhase("idle");
          }
        };
        try {
          r.start();
        } catch {
          finish("voiceProblem");
        }
      };
      timer.current = undefined;
      open();
    },
    [cancel, speechLang],
  );
  const stop = useCallback(() => {
    wanted.current = false;
    clearTimeout(timer.current);
    clearTimeout(restart.current);
    setPhase("idle");
    active.current?.stop();
  }, []);
  return { supported, phase, problem, start, stop, cancel };
}
