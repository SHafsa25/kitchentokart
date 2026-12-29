import { redactPersonal } from "@/lib/responsible-ai";
import { createFileRoute } from "@tanstack/react-router";
import {
  CircleAlert,
  ExternalLink,
  MessageCircleQuestion,
  Mic,
  MicOff,
  Send,
  Square,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { GuidedCoach } from "@/components/guided-coach";
import { MoneyReport } from "@/components/money-report";
import { useAskCoach } from "@/hooks/use-coach";
import { needsGuidance, reportSchema } from "@/lib/money";
import { AdviceCard } from "@/components/advice-card";
import { useAdvice } from "@/hooks/use-advice";
import { isLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/hooks/use-i18n";
import { isFramed, useSpeech } from "@/hooks/use-speech";
import { LANG_INFO } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TITLE = "Ask a question | KitchenToKart";
const DESCRIPTION = "Tap the microphone and ask how to sell your home cooking on delivery apps.";

export const Route = createFileRoute("/ask")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ask,
});

function Ask() {
  const { t, lang } = useI18n();
  const { mutation, history } = useAdvice();
  const coach = useAskCoach();
  const [guided, setGuided] = useState(false);
  const speech = useSpeech(LANG_INFO[lang].speech);
  const listening = speech.phase === "listening";
  const recording = speech.phase !== "idle";
  useEffect(() => speech.cancel(), [lang, speech.cancel]);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<{ id: number; question: string } | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);
  const [privateNotice,setPrivateNotice] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const answer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) answer.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [sent]);

  function tapMic() {
    if (recording) return speech.stop();
    if (speech.phase === "starting") return speech.cancel();
    if (!speech.supported) return box.current?.focus();
    setShowEmpty(false);
    // New words go after what is already in the box, so a pause never loses the question.
    const before = text.trim();
    speech.start((heard) => setText(before ? `${before} ${heard}` : heard));
  }

  function changeText(value: string) {
    speech.cancel();
    setShowEmpty(false);
    setText(value);
  }

  function send(event: FormEvent) {
    event.preventDefault();
    speech.cancel();
    const clean = redactPersonal(text.trim());
    const question = clean.text;
    setPrivateNotice(clean.redacted);
    if (!question) {
      setShowEmpty(true);
      box.current?.focus();
      return;
    }
    if (mutation.isPending || coach.isPending) return;
    const guide = needsGuidance(question);
    setGuided(guide);
    coach.reset();
    if (!guide) mutation.mutate({ question });
    setSent((previous) => ({ id: (previous?.id ?? 0) + 1, question }));
    setText("");
  }

  const notice = showEmpty ? t.emptyQuestion : speech.problem ? t[speech.problem] : null;
  const offerTab =
    !showEmpty &&
    (speech.problem === "micBlocked" ||
      speech.problem === "micFramed" ||
      (speech.problem === "voiceProblem" && isFramed()));
  const MicIcon = listening ? Square : speech.supported ? Mic : MicOff;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col items-center">
        <Steam active={listening} />
        <button
          type="button"
          onClick={tapMic}
          aria-labelledby="mic-label"
          className={cn(
            "relative flex size-44 cursor-pointer items-center justify-center rounded-full border-8 border-secondary transition-transform active:scale-95 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-hidden",
            recording
              ? "bg-destructive text-destructive-foreground"
              : speech.supported
                ? "bg-primary"
                : "bg-muted text-muted-foreground",
          )}
        >
          {listening && (
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-destructive/40 motion-safe:animate-ping"
            />
          )}
          <MicIcon
            aria-hidden
            className={cn("relative", listening ? "size-16 fill-current" : "size-24")}
          />
        </button>
        <h1
          id="mic-label"
          aria-live="polite"
          className="relative mt-3 text-center text-2xl leading-snug font-bold text-balance"
        >
          {listening
            ? `${t.listeningLanguage} · ${t.stopMic}`
            : speech.phase === "starting"
              ? t.starting
              : t.micLabel}
        </h1>
        <p className="mt-2 text-base text-muted-foreground">{t.listeningLanguage}</p>
      </div>

      {privateNotice&&<p role="alert" className="rounded-2xl bg-warning p-4 text-lg">{t.personalWarning}</p>}
      <div role="status">
        {notice && (
          <p className="mt-4 flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3 text-lg leading-snug font-medium">
            <CircleAlert aria-hidden className="size-7 shrink-0" />
            {notice}
          </p>
        )}
        {offerTab && (
          <Button asChild size="big" className="mt-3">
            <a href="/ask" target="_blank" rel="noopener">
              <ExternalLink aria-hidden />
              {t.openTab}
            </a>
          </Button>
        )}
      </div>

      <form onSubmit={send} className="mt-5">
        <div className="mb-2 flex min-h-12 items-center justify-between gap-2">
          <label
            htmlFor="question"
            className="flex items-center gap-2 text-lg leading-snug font-bold"
          >
            <MessageCircleQuestion aria-hidden className="size-6 shrink-0" />
            {t.question}
          </label>
          {text && (
            <Button
              type="button"
              variant="ghost"
              size="touch"
              onClick={() => {
                changeText("");
                box.current?.focus();
              }}
            >
              <X aria-hidden />
              {t.clear}
            </Button>
          )}
        </div>
        <Textarea
          id="question"
          ref={box}
          rows={2}
          maxLength={1000}
          value={text}
          placeholder={t.questionHint}
          onChange={(event) => changeText(event.target.value)}
          className="field-sizing-content max-h-60 resize-none min-h-20 rounded-2xl border-2 bg-card px-4 py-3 text-xl leading-snug focus-visible:ring-3 md:text-xl"
        />
        <p className="mt-3 text-sm text-muted-foreground">{t.aiPrivacy}</p>
        <Button
          type="submit"
          size="big"
          className="mt-3"
          disabled={mutation.isPending || coach.isPending}
        >
          <Send aria-hidden className="rtl:-scale-x-100" />
          {mutation.isPending ? t.aiThinking : t.send}
        </Button>
      </form>

      <div ref={answer} aria-live="polite" className="scroll-mb-28">
        {sent && (
          <div key={sent.id} className="mt-5 space-y-3">
            <p className="ms-10 rounded-3xl rounded-ee-md bg-foreground px-5 py-3 text-lg leading-snug break-words whitespace-pre-wrap text-background">
              {sent.question}
            </p>
            {guided ? (
              coach.data ? (
                <MoneyReport
                  key={coach.data.id}
                  id={coach.data.id}
                  report={coach.data.report}
                  explanation={coach.data.explanation}
                  language={coach.data.language}
                />
              ) : (
                <>
                  <GuidedCoach
                    pending={coach.isPending}
                    onComplete={(answers) => coach.mutate({ question: sent.question, answers })}
                  />
                  {coach.isError && <p role="alert">{t.saveFailed}</p>}
                </>
              )
            ) : mutation.isPending ? (
              <p role="status" className="text-xl">
                {t.aiThinking}
              </p>
            ) : mutation.data?.ok ? (
              <AdviceCard id={mutation.data.id} answer={mutation.data.answer} language={mutation.data.language} />
            ) : (
              <p role="alert" className="rounded-2xl bg-secondary p-4 text-xl">
                {t.aiFailed}
              </p>
            )}
          </div>
        )}
      </div>
      {!!history.data?.length && (
        <section className="mt-6 space-y-4">
          <h2 className="text-xl font-bold">{t.myQuestions}</h2>
          {history.data
            .filter(
              (item) =>
                true &&
                item.id !== coach.data?.id &&
                item.id !== (mutation.data?.ok ? mutation.data.id : null),
            )
            .map((item) => (
              <div key={item.id} className="space-y-2">
                <p className="text-lg break-words">{item.question}</p>
                {reportSchema.safeParse(item.money_report).success ? (
                  <MoneyReport
                    id={item.id}
                    {...(item.status === "verified" && item.expert_name && item.expert_linkedin && item.approved_at ? {verification:{name:item.expert_name,expertise:item.expert_expertise??"",linkedin:item.expert_linkedin,at:item.approved_at}} : {})}
                    report={reportSchema.parse(item.money_report)}
                    explanation={item.final_answer ?? item.answer ?? ""}
                    language={isLang(item.language) ? item.language : lang}
                  />
                ) : (
                  <AdviceCard
                    id={item.id}
                    {...(item.status === "verified" && item.expert_name && item.expert_linkedin && item.approved_at ? {verification:{name:item.expert_name,expertise:item.expert_expertise??"",linkedin:item.expert_linkedin,at:item.approved_at}} : {})}
                    answer={item.final_answer ?? item.answer ?? t.explanationUnavailable}
                    language={isLang(item.language) ? item.language : lang}
                  />
                )}
              </div>
            ))}
        </section>
      )}
    </div>
  );
}

const CURLS = ["M12 40 C2 28 24 22 14 6", "M36 38 C24 24 50 16 38 0", "M62 40 C52 28 74 22 64 6"];

/** The three curls of steam from the logo. */
function Steam({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="-2 -4 80 50"
      className="h-12 w-20 overflow-visible text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth={7}
      strokeLinecap="round"
    >
      {CURLS.map((path, index) => (
        <path
          key={path}
          d={path}
          className={active ? "motion-safe:animate-steam" : undefined}
          style={{ animationDelay: `${index * 0.3}s` }}
        />
      ))}
    </svg>
  );
}
