import { describe, expect, it } from "vitest";

import { matchesLanguage, teachesCooks } from "@/lib/video-language";

describe("videos in the cook's language", () => {
  it.each([
    ["te", { title: "How to do Zomato Restaurant Registration", audio: "te", text: "en" }],
    ["te", { title: "జొమాటోలో రిజిస్ట్రేషన్ ఎలా చేయాలి" }],
    ["hi", { title: "ज़ोमैटो पर रजिस्ट्रेशन" }],
    ["hi", { title: "Zomato Par Apna Business Kaise Kare" }],
    ["ar", { title: "كيف تنضم كشريك في كيتا", audio: "ar-SA" }],
    ["en", { title: "How to register your restaurant on Zomato 🍔", audio: "en-IN" }],
  ] as const)("keeps %s", (lang, video) => {
    expect(matchesLanguage(video, lang)).toBe(true);
  });
  it.each([
    ["te", { title: "Zomato registration process", audio: "hi" }],
    ["te", { title: "Zomato registration process" }],
    ["hi", { title: "Zomato par kaise", audio: "ta" }],
    ["ar", { title: "کیتا پر رجسٹریشن کیسے کریں" }],
    ["en", { title: "Zomato Business Partner Registration Process in Malayalam" }],
    ["en", { title: "Zomato Par Apna Business Kaise Kare", text: "en" }],
    ["en", { title: "Zomato registration", audio: "te" }],
    ["en", { title: "ज़ोमैटो registration", text: "en" }],
  ] as const)("never shows another language for %s", (lang, video) => {
    expect(matchesLanguage(video, lang)).toBe(false);
  });
  it("drops rider jobs and promo codes that only name the app", () => {
    expect(teachesCooks("كيف تنضم كشريك في كيتا")).toBe(true);
    expect(teachesCooks("كود خصم كيتا V4")).toBe(false);
    expect(teachesCooks("طريقة التسجيل في هنقرستيشن مندوب")).toBe(false);
    expect(teachesCooks("Zomato Delivery Partner Registration 2026")).toBe(false);
  });
});
