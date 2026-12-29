import {it,expect,vi} from "vitest";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Database} from "@/integrations/supabase/types";
vi.mock("@/integrations/supabase/client.server",()=>({supabaseAdmin:{}}));
import {requireExpert,requireAdmin} from "@/lib/experts.server";
function client(data:unknown){const query={select:()=>query,eq:()=>query,single:async()=>({data,error:null}),maybeSingle:async()=>({data,error:null})};return {from:()=>query} as unknown as SupabaseClient<Database>;}
it("blocks pending experts from protected group review",async()=>{await expect(requireExpert(client({status:"pending"}),"test")).rejects.toThrow("Approved expert only");await expect(requireExpert(client({status:"approved"}),"test")).resolves.toBeUndefined();});
it("blocks non-admin expert approvals without a protected admin role",async()=>{await expect(requireAdmin(client(null),"test")).rejects.toThrow("Admin only");await expect(requireAdmin(client({role:"admin"}),"test")).resolves.toBeUndefined();});
