import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Lang } from "@/lib/i18n";
import { getOwnerKey } from "@/lib/owner-key";
import { transcribeSpeech } from "@/lib/tools.functions";
import { createSilenceWatch, isApplePhone, LONGEST_MS, pickAudioType } from "@/lib/voice-mode";

export type RecorderPhase = "idle" | "starting" | "listening" | "writing";
export type RecorderProblem = "blocked" | "micMissing" | "voiceProblem";
export type Heard = { text: string; redacted: boolean };

type Session = { cancelled: boolean; stop: () => void; release: () => void };

/** Records a question and has it written down. The sound lives only in memory until it is sent. */
export function useRecorder(lang: Lang) {
  const transcribe = useServerFn(transcribeSpeech);
  const [phase, setPhase] = useState<RecorderPhase>("idle");
  const [problem, setProblem] = useState<RecorderProblem | null>(null);
  const session = useRef<Session | null>(null);

  const cancel = useCallback(() => {
    const current = session.current;
    session.current = null;
    if (!current) return;
    current.cancelled = true;
    current.release();
    setPhase("idle");
  }, []);

  useEffect(() => cancel, [cancel, lang]);

  const stop = useCallback(() => session.current?.stop(), []);

  const start = useCallback(
    async (onHeard: (heard: Heard) => void) => {
      if (session.current) return;
      setProblem(null);
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        setProblem("blocked");
        return;
      }
      setPhase("starting");
      const cleanups: (() => void)[] = [];
      const current: Session = {
        cancelled: false,
        stop: () => {},
        release: () => cleanups.splice(0).forEach((cleanup) => cleanup()),
      };
      session.current = current;
      const finish = (result: RecorderProblem | null) => {
        current.release();
        if (current.cancelled) return;
        session.current = null;
        setPhase("idle");
        setProblem(result);
      };

      // Safari only lets sound be measured when this starts inside the tap itself.
      let sound: AudioContext | null = null;
      try {
        sound = new AudioContext();
        void sound.resume();
        const opened = sound;
        cleanups.push(() => void opened.close().catch(() => {}));
      } catch {
        // Without it the recording still stops by hand or after 30 seconds.
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
      } catch (error) {
        const name = error instanceof DOMException ? error.name : "";
        finish(
          name === "NotFoundError" || name === "DevicesNotFoundError"
            ? "micMissing"
            : name === "NotAllowedError" || name === "SecurityError"
              ? "blocked"
              : "voiceProblem",
        );
        return;
      }
      cleanups.push(() => stream.getTracks().forEach((track) => track.stop()));
      if (current.cancelled) return current.release();

      try {
        const type = pickAudioType(
          isApplePhone(navigator.userAgent, navigator.maxTouchPoints),
          (candidate) => MediaRecorder.isTypeSupported(candidate),
        );
        const recorder = new MediaRecorder(stream, {
          ...(type ? { mimeType: type } : {}),
          audioBitsPerSecond: 32000,
        });
        const pieces: Blob[] = [];
        const watch = createSilenceWatch();
        let measured = false;
        recorder.ondataavailable = ({ data }) => {
          if (data.size) pieces.push(data);
        };
        recorder.onerror = () => finish("voiceProblem");
        recorder.onstop = async () => {
          if (current.cancelled || session.current !== current) return;
          current.release();
          const audio = new Blob(pieces, { type: recorder.mimeType || type || "audio/mp4" });
          pieces.length = 0;
          if (!audio.size || (measured && watch.heardNothing())) return finish("voiceProblem");
          setPhase("writing");
          try {
            const form = new FormData();
            form.set("ownerKey", getOwnerKey());
            form.set("language", lang);
            form.set("audio", audio, "question");
            const result = await transcribe({ data: form });
            if (current.cancelled) return;
            finish(result.text ? null : "voiceProblem");
            if (result.text) onHeard(result);
          } catch {
            finish("voiceProblem");
          }
        };
        current.stop = () => {
          if (recorder.state !== "inactive") recorder.stop();
        };
        cleanups.push(() => {
          if (recorder.state !== "inactive") recorder.stop();
        });

        if (sound) {
          const meter = sound.createAnalyser();
          sound.createMediaStreamSource(stream).connect(meter);
          const samples = new Float32Array(meter.fftSize);
          const context = sound;
          const poll = setInterval(() => {
            if (context.state !== "running") return;
            measured = true;
            meter.getFloatTimeDomainData(samples);
            const power = samples.reduce((sum, value) => sum + value * value, 0) / samples.length;
            if (watch.push(Math.sqrt(power), performance.now())) current.stop();
          }, 100);
          cleanups.push(() => clearInterval(poll));
        }
        const longest = setTimeout(() => current.stop(), LONGEST_MS);
        cleanups.push(() => clearTimeout(longest));
        recorder.start();
        setPhase("listening");
      } catch {
        finish("voiceProblem");
      }
    },
    [lang, transcribe],
  );

  return { phase, problem, start, stop, cancel };
}
