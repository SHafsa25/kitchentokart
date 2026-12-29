import { Phone, CircleAlert, ShieldCheck, Volume2, Square } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { safeAdvice } from "@/lib/advice-safety";
import { useI18n } from "@/hooks/use-i18n";
import { useSpeaker } from "@/hooks/use-speaker";
import { LANG_INFO, type Lang } from "@/lib/i18n";
import { Button } from "./ui/button";
export function AdviceCard({ answer, language }: { answer: string; language: Lang }) {
  const { t } = useI18n();
  const cleanAnswer = safeAdvice(answer);
  const speaker = useSpeaker(cleanAnswer, LANG_INFO[language].speech);
  return (
    <section className="space-y-3 rounded-3xl border-2 border-primary bg-card p-5">
      <p className="flex items-start gap-2 text-base font-bold">
        <ShieldCheck aria-hidden className="size-6 shrink-0" />
        {t.aiLabel}
      </p>
      <p
        lang={language}
        dir={LANG_INFO[language].dir}
        className="text-xl leading-relaxed break-words whitespace-pre-wrap"
      >
        {cleanAnswer}
      </p>
      {speaker.available ? (
        <Button type="button" variant="secondary" size="touch" onClick={speaker.toggle}>
          {speaker.speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
          {speaker.speaking ? t.stopReading : t.readAnswer}
        </Button>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleAlert aria-hidden className="size-5 shrink-0" />
          {t.noVoice}
        </p>
      )}
      <Button asChild size="big" variant="outline">
        <Link to="/papers" hash="help">
          <Phone aria-hidden />
          {t.callHelp}
        </Link>
      </Button>
    </section>
  );
}
