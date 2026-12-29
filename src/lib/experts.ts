import { z } from "zod";
export const EXPERTISE = ["licensingExpert", "pricingExpert", "taxExpert", "operationsExpert", "growthExpert"] as const;
export const TOPICS = ["Which app to join", "Pricing and profit", "Licence and paperwork", "Menu and photos", "Getting first orders", "Other"] as const;
export const httpsLink = z.string().url().max(1000).refine(s => { const u = new URL(s); return u.protocol === "https:" && !u.username && !u.password; });
export const linkedinLink = httpsLink.refine(s => {const u = new URL(s); return u.hostname === "www.linkedin.com" && /^\/in\/[^/]+/.test(u.pathname);});
export const expertSchema = z.object({display_name:z.string().trim().min(2).max(80),expertise:z.enum(EXPERTISE),years:z.number().int().min(0).max(80),location:z.string().trim().min(2).max(100),linkedin_url:linkedinLink,conduct:z.literal(true)});
export const videoSchema = z.object({id:z.string().regex(/^[\w-]{11}$/),title:z.string(),channel:z.string(),thumbnail:z.string().url(),published:z.string(),language:z.string().default("en")});
export function topicFallback(q:string) {
 if (/licen|fssai|gst|paper|లైసెన్స్|లైసెన్సు|లైసెన్సింగ్|लाइसेंस|ترخيص|وثيق/iu.test(q)) return "Licence and paperwork";
 if (/profit|pric|cost|లాభ|ధర|मुनाफ|कीमत|ربح|سعر/iu.test(q)) return "Pricing and profit";
 if (/app|join|zomato|swiggy|list|యాప్|ऐप|تطبيق|هنقر/iu.test(q)) return "Which app to join";
 return "Other";
}
export function accuracy(asIs:number,edited:number) {return asIs+edited ? asIs/(asIs+edited)*100 : 0;}
