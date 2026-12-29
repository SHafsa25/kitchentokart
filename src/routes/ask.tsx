import { redactPersonal } from "@/lib/responsible-ai";
import { createFileRoute } from "@tanstack/react-router";
import {
  CircleAlert,
  LoaderCircle,
  MessageCircleQuestion,
  Mic,
  Pencil,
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
import { useVoice } from "@/hooks/use-voice";
import { MicProblem } from "@/components/voice-button";
import { cn } from "@/lib/utils";

const TITLE = "Ask a question | KitchenToKart";
const REVIEW_MS = 2000;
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
  const voice = useVoice(lang);
  const listening = voice.phase === "listening";
  const recording = listening || voice.phase === "starting";
  const { cancel: cancelVoice } = voice;
  useEffect(() => cancelVoice(), [lang, cancelVoice]);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<{ id: number; question: string } | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);
  const [privateNotice,setPrivateNotice] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const answer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) answer.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [sent]);

  // A recorded question is shown for two seconds, then sent unless the cook wants to change it.
  const [review, setReview] = useState<string | null>(null);
  const submit = useRef<(question: string) => void>(() => {});
  useEffect(() => {
    if (review === null) return;
    const timer = setTimeout(() => {
      setReview(null);
      submit.current(review);
    }, REVIEW_MS);
    return () => clearTimeout(timer);
  }, [review]);

  function tapMic() {
    setReview(null);
    if (voice.phase === "starting") return voice.cancel();
    if (listening) return voice.stop();
    setShowEmpty(false);
    // New words go after what is already in the box, so a pause never loses the question.
    const before = text.trim();
    const add = (heard: string) => (before ? `${before} ${heard}` : heard);
    voice.start({
      onWords: (heard) => setText(add(heard)),
      onRecorded: (heard) => {
        setText(add(heard.text));
        setPrivateNotice(heard.redacted);
        setReview(add(heard.text));
      },
    });
  }

  function changeText(value: string) {
    voice.cancel();
    setReview(null);
    setShowEmpty(false);
    setText(value);
  }

  function ask(words: string) {
    voice.cancel();
    setReview(null);
    const clean = redactPersonal(words.trim());
    const question = clean.text;
    setPrivateNotice(clean.redacted || question.includes("[private]"));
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
  submit.current = ask;

  function send(event: FormEvent) {
    event.preventDefault();
    ask(text);
  }

  const writing = voice.phase === "writing";
  const MicIcon = writing ? LoaderCircle : listening ? Square : Mic;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col items-center">
        <Steam active={listening} />
        <button
          type="button"
          onClick={tapMic}
          disabled={writing}
          aria-labelledby="mic-label"
          className={cn(
            "relative flex size-44 cursor-pointer items-center justify-center rounded-full border-8 border-secondary transition-transform active:scale-95 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-hidden",
            recording ? "bg-destructive text-destructive-foreground" : "bg-primary",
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
            className={cn(
              "relative",
              writing
                ? "size-20 motion-safe:animate-spin"
                : listening
                  ? "size-16 fill-current"
                  : "size-24",
            )}
          />
        </button>
        <h1
          id="mic-label"
          aria-live="polite"
          className="relative mt-3 text-center text-2xl leading-snug font-bold text-balance"
        >
          {writing
            ? t.writingWords
            : listening
              ? voice.mode === "live"
                ? `${t.listeningLanguage} · ${t.stopMic}`
                : t.listeningLanguage
              : voice.phase === "starting"
                ? t.starting
                : t.micLabel}
        </h1>
        {listening && voice.mode === "record" ? (
          <Button type="button" size="big" variant="destructive" className="mt-3" onClick={tapMic}>
            <Square aria-hidden className="fill-current" />
            {t.tapToStop}
          </Button>
        ) : (
          !listening && (
            <p className="mt-2 text-base text-muted-foreground">{t.listeningLanguage}</p>
          )
        )}
        {voice.mode === "record" && (
          <p className="mt-2 text-center text-sm text-muted-foreground">{t.recordPrivacy}</p>
        )}
      </div>

      {privateNotice&&<p role="alert" className="rounded-2xl bg-warning p-4 text-lg">{t.personalWarning}</p>}
      <div role="status">
        {showEmpty && (
          <p className="mt-4 flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3 text-lg leading-snug font-medium">
            <CircleAlert aria-hidden className="size-7 shrink-0" />
            {t.emptyQuestion}
          </p>
        )}
        {review !== null && (
          <div className="mt-4 space-y-3 rounded-2xl border-2 border-primary bg-card p-4">
            <p className="text-base font-bold">{t.heardYou}</p>
            <p className="text-xl leading-snug break-words">{review}</p>
            <p className="text-base text-muted-foreground">{t.sendingSoon}</p>
            <Button
              type="button"
              size="big"
              variant="outline"
              onClick={() => {
                setReview(null);
                box.current?.focus();
              }}
            >
              <Pencil aria-hidden />
              {t.edit}
            </Button>
          </div>
        )}
      </div>
      {!showEmpty && voice.phase === "idle" && voice.problem && (
        <MicProblem problem={voice.problem} />
      )}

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
