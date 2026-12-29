export function redactPersonal(text:string) {
 const cleaned=text.replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/gu,"[private]").replace(/(?:\+?[\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f][\s().-]*){7,}/gu,"[private]");
 return {text:cleaned,redacted:cleaned!==text};
}
const APP_NAMES: Record<string, RegExp> = {
 Zomato: /zomato|ज़ोमैटो|जोमैटो|జొమాటో|زوماتو/iu,
 Swiggy: /swiggy|स्विगी|స్విగ్గీ|سويغي/iu,
 HungerStation: /hunger\s?station|هنقرستيشن|هنجرستيشن/iu,
 Jahez: /jahez|جاهز/iu,
 Keeta: /keeta|كيتا/iu,
 // "نون" also sits inside other words such as "قانون", so it must stand alone.
 "Noon Food": /noon\s?(?:food|app)|(?:^|[^\u0600-\u06ff])(?:[بفل]?ـ?)نون(?![\u0600-\u06ff])/iu,
 Mrsool: /mrsool|marsool|مرسول/iu,
};
export function namesApp(text:string,app:string) {
 const clean=text.normalize("NFC");
 return APP_NAMES[app]?.test(clean) ?? Object.values(APP_NAMES).some(re=>re.test(clean));
}
export function videoRelevant(title:string,description:string,app:string) {
 const text=(title+" "+description).normalize("NFC");
 const registration=/partner|register|registration|onboarding|listing|fssai|पंजीकरण|रजिस्ट|రిజిస్ట్ర|నమోదు|تسجيل|مطعم|الأسر المنتجة|شريك/iu;
 return namesApp(text,app) || namesApp(text,"any") || registration.test(text);
}
/** The one app a question names. No app, or several, means the general phrases. */
export function detectedApp(q:string,country:string) {
 const local=country==="SA"?["HungerStation","Jahez","Keeta","Noon Food","Mrsool"]:["Zomato","Swiggy"];
 const found=local.filter(app=>namesApp(q,app)); return found.length===1 ? found[0]! : "Both";
}

export function fallbackInScope(q:string) {return /food|cook|dish|kitchen|meal|sell|app|zomato|swiggy|biryani|licen|fssai|profit|pric|cost|gst|order|menu|photo|packag|business|వంట|ఆహార|అమ్మ|యాప్|బిర్యానీ|ధర|లాభ|ఖర్చు|खाना|रसोई|बेच|ऐप|लाभ|मुनाफ|कीमत|मेनू|फोटो|طعام|طبخ|مطبخ|تطبيق|هنقر|جاهز|ربح|أربح|سعر|طبق|صور|طلبات|أسجل|تسجيل|كيتا|مرسول/iu.test(q);}
