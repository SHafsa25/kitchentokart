import { AnswerControls } from "./answer-controls";
import { usePreferences } from "@/hooks/use-preferences";
import { LearningBox, FindExpert } from "./learning-box";
import { Phone, CircleAlert, ShieldCheck, Volume2, Square } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { safeAdvice } from "@/lib/advice-safety";
import { useI18n } from "@/hooks/use-i18n";
import { useSpeaker } from "@/hooks/use-speaker";
import { LANG_INFO, type Lang } from "@/lib/i18n";
import { Button } from "./ui/button";
export type Verification = {name:string;expertise:string;linkedin:string;at:string};
export function AdviceCard({ answer, language, id, verification }: { answer: string; language: Lang; id?:string; verification?:Verification }) {
  const { t } = useI18n();
  const preferences = usePreferences();
  const cleanAnswer = safeAdvice(answer);
  const speaker = useSpeaker(cleanAnswer, LANG_INFO[language].speech);
  return (
    <section className="space-y-3 rounded-3xl border-2 border-primary bg-card p-5">
      <p className="flex items-start gap-2 text-base font-bold">
        <ShieldCheck aria-hidden className="size-6 shrink-0" />
        {verification ? t.expertVerified : t.aiGenerated}
      </p>
      {verification && <div className="rounded-xl bg-success/10 p-3 text-success"><p className="font-bold">{verification.name.split(" ")[0]} · {t[verification.expertise as keyof typeof t] ?? verification.expertise}</p><a href={verification.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center underline">{t.viewLinkedin}</a></div>}
      <p
        lang={language}
        dir={LANG_INFO[language].dir}
        className="text-xl leading-relaxed break-words whitespace-pre-wrap"
      >
        {cleanAnswer}
      </p>
      {id ? <LearningBox id={id}/> : <FindExpert/>}
      {id && <AnswerControls id={id}/>}
      {speaker.available && preferences.query.data?.voice_enabled !== false ? (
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
