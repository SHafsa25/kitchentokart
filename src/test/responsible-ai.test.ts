import {it,expect} from "vitest";
import {redactPersonal,videoRelevant,detectedApp,fallbackInScope} from "@/lib/responsible-ai";
it("hides personal phone, ID and bank numbers before saving or AI",()=>{expect(redactPersonal("Call 9876543210 or ID 1234 5678 9012").text).not.toMatch(/9876543210|1234/);expect(redactPersonal("رقمي ٠٥٥١٢٣٤٥٦٧").redacted).toBe(true);expect(redactPersonal("Price 250 cost 120").redacted).toBe(false);});
it("hides email and links from questions",()=>expect(redactPersonal("Contact a@example.com").text).not.toContain("a@example.com"));
it("never uses a raw dish question to identify an app",()=>{expect(detectedApp("I want to list biryani on Zomato","IN")).toBe("Zomato");expect(detectedApp("Zomato or Swiggy","IN")).toBe("Both");expect(detectedApp("Unknown","SA")).toBe("HungerStation");});
it("filters unrelated cooking videos while retaining registration videos",()=>{expect(videoRelevant("Chicken biryani recipe","delicious rice","Zomato")).toBe(false);expect(videoRelevant("Zomato restaurant registration","","Zomato")).toBe(true);expect(videoRelevant("Partner registration for restaurants","","Zomato")).toBe(true);expect(videoRelevant("التسجيل في هنقرستيشن","","HungerStation")).toBe(true);});

it("keeps all supported food-business topics in scope during provider failure",()=>{for(const q of ["How do I get my first orders?","How should I do pricing?","What photos for my menu?","నా బిర్యానీ ధర ఎంత ఉండాలి?","मुनाफा कैसे बढ़ाएं?","كم أربح من كل طبق؟"])expect(fallbackInScope(q)).toBe(true);expect(fallbackInScope("What is the weather today?")).toBe(false);});
