import {it,expect} from "vitest";
import {expertSchema,httpsLink,linkedinLink,accuracy,topicFallback} from "@/lib/experts";
it("accepts only public LinkedIn in profiles, not lookalike hosts",()=>{expect(linkedinLink.safeParse("https://www.linkedin.com/in/real-person").success).toBe(true);expect(linkedinLink.safeParse("https://www.linkedin.com.attacker.com/in/person").success).toBe(false);expect(linkedinLink.safeParse("http://www.linkedin.com/in/person").success).toBe(false);});
it("accepts HTTPS expert recommendations only",()=>{expect(httpsLink.safeParse("https://example.com/article").success).toBe(true);expect(httpsLink.safeParse("javascript:alert(1)").success).toBe(false);expect(httpsLink.safeParse("https://user:password@example.com").success).toBe(false);});
it("cannot submit approved status in an expert profile",()=>{const v=expertSchema.parse({display_name:"Expert Name",expertise:"licensingExpert",years:5,location:"Hyderabad",linkedin_url:"https://www.linkedin.com/in/expert",status:"approved"});expect(v).not.toHaveProperty("status");});
it("measures as-is divided by total reviewed",()=>{expect(accuracy(3,1)).toBe(75);expect(accuracy(0,0)).toBe(0);});
it("groups fallback questions by a shared short topic",()=>{expect(topicFallback("How to join Zomato?")).toBe("Which app to join");expect(topicFallback("What is the FSSAI licence?")).toBe("Licence and paperwork");});
