export function redactPersonal(text:string) {
 const cleaned=text.replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/gu,"[private]").replace(/(?:\+?[\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f][\s().-]*){7,}/gu,"[private]");
 return {text:cleaned,redacted:cleaned!==text};
}
export function videoRelevant(title:string,description:string,app:string) {
 const text=title+" "+description;
 const registration=/partner|register|registration|onboarding|listing|fssai|पंजीकरण|రిజిస్ట్ర|నమోదు|تسجيل/iu;
 const apps:Record<string,RegExp>={Zomato:/zomato|ज़ोमैटो|जोमैटो|జొమాటో|زوماتو/iu,Swiggy:/swiggy|स्विगी|స్విగ్గీ|سويغي/iu,HungerStation:/hunger\s?station|هنقرستيشن/iu,Jahez:/jahez|جاهز/iu,Keeta:/keeta|كيتا/iu};
 return (apps[app]?.test(text) ?? /zomato|swiggy|hunger\s?station|jahez|keeta|هنقرستيشن|جاهز|كيتا/iu.test(text)) || registration.test(text);
}
export function detectedApp(q:string,country:string) {
 const names=[[/zomato|ज़ोमैटो|జొమాటో|زوماتو/iu,"Zomato"],[/swiggy|स्विगी|స్విగ్గీ/iu,"Swiggy"],[/hunger\s?station|هنقرستيشن/iu,"HungerStation"],[/jahez|جاهز/iu,"Jahez"],[/keeta|كيتا/iu,"Keeta"]] as const;
 const found=names.filter(([re])=>re.test(q)); return found.length===1 ? found[0]![1] : country==="SA"?"HungerStation":"Both";
}

export function fallbackInScope(q:string) {return /food|cook|dish|kitchen|meal|sell|app|zomato|swiggy|biryani|licen|fssai|profit|pric|cost|gst|order|menu|photo|packag|business|వంట|ఆహార|అమ్మ|యాప్|బిర్యానీ|ధర|లాభ|ఖర్చు|खाना|रसोई|बेच|ऐप|लाभ|मुनाफ|कीमत|मेनू|फोटो|طعام|طبخ|مطبخ|تطبيق|هنقر|جاهز|ربح|أربح|سعر|طبق|صور|طلبات/iu.test(q);}
