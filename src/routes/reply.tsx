import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Copy, LoaderCircle, MessageSquareReply, Sparkles, Star } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { VoiceButton } from "@/components/voice-button";
import { useI18n } from "@/hooks/use-i18n";
import { getOwnerKey } from "@/lib/owner-key";
import { writeReply } from "@/lib/tools.functions";
import { cn } from "@/lib/utils";

const TITLE = "Reply to a review | KitchenToKart";
const DESCRIPTION = "Write a short, polite reply to a customer review in the customer's language.";
const BOX =
  "field-sizing-content min-h-28 rounded-2xl border-2 bg-card px-4 py-3 text-xl leading-snug md:text-xl";

export const Route = createFileRoute("/reply")({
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
  component: Reply,
});

function Reply() {
  const { t } = useI18n();
  const write = useServerFn(writeReply);
  const [review, setReview] = useState("");
  const [stars, setStars] = useState(0);
  const [reply, setReply] = useState<string | null>(null);
  const [incomplete, setIncomplete] = useState(false);
  const [copied, setCopied] = useState(false);
  const draft = useMutation({
    mutationFn: () => write({ data: { ownerKey: getOwnerKey(), review: review.trim(), stars } }),
    onSuccess: ({ text }) => {
      setReply(text);
      setCopied(false);
    },
  });

  function start() {
    const missing = !review.trim() || !stars;
    setIncomplete(missing);
    if (!missing) draft.mutate();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(reply ?? "");
      setCopied(true);
    } catch {
      // The browser blocks copying: select the words, so the phone offers its own Copy.
      const box = document.getElementById("reply-text");
      if (box instanceof HTMLTextAreaElement) {
        box.focus();
        box.select();
      }
    }
  }

  return (
    <div className="space-y-5 pt-2">
      <h1 className="flex items-center gap-3 text-3xl leading-snug font-extrabold">
        <MessageSquareReply aria-hidden className="size-9 shrink-0 rtl:-scale-x-100" />
        {t.replyTool}
      </h1>
      <div>
        <label htmlFor="review" className="mb-2 block text-xl font-bold">
          {t.reviewText}
        </label>
        <Textarea
          id="review"
          dir="auto"
          maxLength={1500}
          value={review}
          placeholder={t.reviewHint}
          onChange={(event) => setReview(event.target.value)}
          className={cn(BOX, "mb-2")}
        />
        <VoiceButton value={review} onText={setReview} />
      </div>
      <fieldset>
        <legend className="mb-2 text-xl font-bold">{t.starRating}</legend>
        <div className="flex justify-between gap-1">
          {[1, 2, 3, 4, 5].map((count) => (
            <label
              key={count}
              className="flex size-14 cursor-pointer items-center justify-center rounded-2xl has-focus-visible:ring-3 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name="stars"
                value={count}
                checked={stars === count}
                onChange={() => setStars(count)}
                aria-label={`${count} / 5`}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={cn(
                  "size-11",
                  count <= stars ? "fill-primary text-primary" : "text-input",
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-sm text-muted-foreground">{t.replyPrivacy}</p>
      <Button size="big" disabled={draft.isPending} onClick={start}>
        {draft.isPending ? (
          <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
        ) : (
          <Sparkles aria-hidden />
        )}
        {draft.isPending ? t.drafting : t.draftReply}
      </Button>
      {(incomplete || draft.isError || (draft.isSuccess && !draft.data.text)) && (
        <p role="alert" className="text-lg font-bold text-destructive">
          {incomplete ? t.needReview : t.replyFailed}
        </p>
      )}
      {reply !== null && (
        <section className="space-y-3 rounded-3xl border-2 border-primary bg-card p-5">
          <p className="flex items-center gap-2 text-base font-bold">
            <Sparkles aria-hidden className="size-5 shrink-0" />
            {t.aiShort}
          </p>
          <label htmlFor="reply-text" className="block text-xl font-bold">
            {t.yourReply}
          </label>
          <Textarea
            id="reply-text"
            dir="auto"
            value={reply}
            onChange={(event) => {
              setReply(event.target.value);
              setCopied(false);
            }}
            className={BOX}
          />
          <Button size="big" onClick={copy}>
            <Copy aria-hidden />
            {copied ? t.copied : t.copyReply}
          </Button>
          <p role="status" className="sr-only">
            {copied ? t.copied : ""}
          </p>
        </section>
      )}
    </div>
  );
}
