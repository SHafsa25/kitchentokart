import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { expertSchema,httpsLink } from "./experts";
export const getExpertAccount=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const profile=await context.supabase.from("experts").select("*").eq("user_id",context.userId).maybeSingle();
 const role=await context.supabase.from("user_roles").select("role").eq("user_id",context.userId).eq("role","admin").maybeSingle();
 if(profile.error||role.error)throw new Error("Account unavailable");return {profile:profile.data,admin:!!role.data};
});
export const saveExpert=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(d=>expertSchema.parse(d)).handler(async({data,context})=>{
 const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
 const {conduct,...profile}=data;
 const r=await db.from("experts").upsert({...profile,conduct_accepted_at:new Date().toISOString(),user_id:context.userId,status:"pending"});if(r.error)throw new Error("Profile save failed");return true;
});
export const getExpertDashboard=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {requireExpert,dashboard}=await import("./experts.server");await requireExpert(context.supabase,context.userId);return dashboard();
});
export const getPendingExperts=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {requireAdmin}=await import("./experts.server");await requireAdmin(context.supabase,context.userId);
 const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");const r=await db.from("experts").select("user_id,display_name,expertise,years,location,linkedin_url,status").eq("status","pending").order("created_at").limit(50);if(r.error)throw new Error("Profiles unavailable");return r.data;
});
export const approveExpert=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({context,data})=>{
 const {requireAdmin}=await import("./experts.server");await requireAdmin(context.supabase,context.userId);const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");const r=await db.from("experts").update({status:"approved"}).eq("user_id",data.id).eq("status","pending");if(r.error)throw new Error("Approval failed");await db.from("expert_audit").insert({expert_id:context.userId,action:"expert_approved",after_answers:{user_id:data.id,status:"approved"}});return true;
});
export const reviewGroup=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({topic:z.string().min(1).max(60),country:z.enum(["IN","SA"]),kind:z.enum(["as_is","edited"]),answer:z.string().trim().max(4000),url:httpsLink.optional(),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()}).refine(v=>!v.url||!!v.date).refine(v=>v.kind!=="edited"||v.answer.length>0).parse(d)).handler(async({context,data})=>{
 const {requireExpert,review}=await import("./experts.server");await requireExpert(context.supabase,context.userId);return review(context.userId,data);
});
export const loadDemoQuestions=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {requireExpert,loadDemo}=await import("./experts.server");await requireExpert(context.supabase,context.userId);return loadDemo(context.userId);
});
