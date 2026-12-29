import { CircleAlert, Copy, ExternalLink, LoaderCircle, Mic, Square } from "lucide-react";
import { useState } from "react";

import { useI18n } from "@/hooks/use-i18n";
import { useVoice, type VoiceProblem } from "@/hooks/use-voice";
import { Button } from "./ui/button";

/** Why the microphone did not work, with the one button that helps. */
export function MicProblem({ problem }: { problem: VoiceProblem }) {
  const { t } = useI18n();
  return (
    <div role="alert" className="mt-4 space-y-3">
      <p className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3 text-lg leading-snug font-medium">
        <CircleAlert aria-hidden className="size-7 shrink-0" />
        {t[problem]}
      </p>
      {(problem === "micFramed" || problem === "micBlocked") && (
        <Button asChild size="big">
          <a href="/ask" target="_blank" rel="noopener">
            <ExternalLink aria-hidden />
            {t.openTab}
          </a>
        </Button>
      )}
      {(problem === "micBlockedHere" || problem === "micBlockedOther") && (
        <CopyLink apple={problem === "micBlockedHere"} />
      )}
    </div>
  );
}

function CopyLink({ apple }: { apple: boolean }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "copied" | "shown">("idle");
  const link = `${window.location.origin}/ask`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
    } catch {
      // Some in-app browsers also block copying, so show the link to press and hold.
      setState("shown");
    }
  }
  return (
    <div className="space-y-2">
      <Button type="button" size="big" onClick={copy}>
        <Copy aria-hidden />
        {apple ? t.openSafari : t.copyLink}
      </Button>
      {state === "copied" && (
        <p role="status" className="text-lg font-bold text-success">
          {apple ? t.linkCopied : t.linkCopiedOther}
        </p>
      )}
      {state === "shown" && (
        <p dir="ltr" className="rounded-xl border-2 bg-card p-3 text-lg break-all select-all">
          {link}
        </p>
      )}
    </div>
  );
}

/** A small microphone for the other text boxes. New words go after what is already there. */
export function VoiceButton({ value, onText }: { value: string; onText: (text: string) => void }) {
  const { t, lang } = useI18n();
  const voice = useVoice(lang);
  const listening = voice.phase === "listening" || voice.phase === "starting";
  function tap() {
    if (voice.phase === "starting") return voice.cancel();
    if (voice.phase === "listening") return voice.stop();
    const before = value.trim();
    const add = (text: string) => onText(before ? `${before} ${text}` : text);
    voice.start({ onWords: add, onRecorded: ({ text }) => add(text) });
  }
  return (
    <div>
      <Button
        type="button"
        size="big"
        variant={listening ? "destructive" : "secondary"}
        disabled={voice.phase === "writing"}
        onClick={tap}
        className={listening ? "motion-safe:animate-pulse" : undefined}
      >
        {voice.phase === "writing" ? (
          <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
        ) : listening ? (
          <Square aria-hidden className="fill-current" />
        ) : (
          <Mic aria-hidden />
        )}
        {voice.phase === "writing" ? t.writingWords : listening ? t.tapToStop : t.speak}
      </Button>
      {voice.mode === "record" && (
        <p className="mt-2 text-sm text-muted-foreground">{t.recordPrivacy}</p>
      )}
      {voice.phase === "idle" && voice.problem && <MicProblem problem={voice.problem} />}
    </div>
  );
}
