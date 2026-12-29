import type { Lang } from "./i18n";

/** Decides which YouTube results a cook may see: her language first, English only to fill, nothing else. */
export type VideoFacts = { title: string; audio?: string | undefined; text?: string | undefined };

const SCRIPT: Record<Lang, RegExp> = {
  te: /[\u0c00-\u0c7f]/u,
  hi: /[\u0900-\u097f]/u,
  ar: /[\u0600-\u06ff]/u,
  en: /[a-z]/iu,
};
// Letters of Urdu and Persian that Arabic does not use.
const NOT_ARABIC = /[ٹڈڑںےیک]/u;
const HINDI_IN_ENGLISH = /\b(?:kaise|kare|karen|karein|karna|par|ghar|kitna|shuru|apna|mein)\b/iu;
const TELUGU_IN_ENGLISH = /\b(?:cheyali|ela|intlo|nundi|ela cheyali|cheyandi|gurinchi)\b/iu;
const LANGUAGE_NAMES =
  /\b(telugu|hindi|tamil|malayalam|kannada|marathi|bengali|bangla|gujarati|punjabi|odia|urdu|nepali|sinhala|arabic)\b/giu;
const NAME: Record<Lang, string> = { te: "telugu", hi: "hindi", ar: "arabic", en: "english" };
const code = (value: string | undefined) => value?.toLowerCase().split("-")[0] || undefined;

export function matchesLanguage(video: VideoFacts, lang: Lang): boolean {
  const title = video.title.normalize("NFC");
  const audio = code(video.audio);
  const text = code(video.text);
  // What is spoken decides: a third language is out, whatever the title says.
  if (audio && audio !== lang && audio !== "en") return false;
  if (audio === lang && lang !== "en") return true;
  const named = [...title.matchAll(LANGUAGE_NAMES)].map((match) => match[1]!.toLowerCase());
  if (named.length && !named.includes(NAME[lang])) return false;

  if (lang === "en")
    return (
      SCRIPT.en.test(title) &&
      !/[^\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{Extended_Pictographic}\p{M}\p{Cf}]/u.test(title) &&
      !HINDI_IN_ENGLISH.test(title) &&
      !TELUGU_IN_ENGLISH.test(title) &&
      (audio === "en" || !text || text === "en")
    );
  if (text === lang) return true;
  if (named.includes(NAME[lang])) return true;
  if (lang === "hi" && HINDI_IN_ENGLISH.test(title)) return true;
  return SCRIPT[lang].test(title) && !(lang === "ar" && NOT_ARABIC.test(title));
}

const COURIER_OR_PROMO =
  /delivery\s?(?:boy|partner|job|agent)|\brider\b|promo\s?code|coupon|discount|डिलीवरी\s?(?:बॉय|पार्टनर)|డెలివరీ\s?(?:బాయ్|పార్ట్)|مندوب|مناديب|كابتن|سائق|كود|خصم|عروض|عرض\s|عرووو|توصيل مجان/iu;
const ABOUT_SELLING =
  /regist|partner|onboard|\blist|\bjoin|\badd\b|\bstart|\bsell|business|cloud kitchen|home kitchen|commission|licen|fssai|kaise|cheyali|रजिस्ट|कैसे|बिज़?नेस|लाइसेंस|कमीशन|రిజిస్ట|నమోదు|ఎలా|బిజినెస్|వ్యాపార|కమీషన్|లైసెన్|تسجيل|اسجل|أسجل|تنضم|انضم|شريك|اضافة|إضافة|اشترك|كيف|طريقة|آلية|رخصة|ترخيص|وثيقة|عمولة|نسب|الأسر المنتجة|الاسر المنتجة/iu;

/** Rider jobs and promo codes name the same apps, but teach a cook nothing. */
export function teachesCooks(title: string) {
  const text = title.normalize("NFC");
  return ABOUT_SELLING.test(text) && !COURIER_OR_PROMO.test(text);
}
