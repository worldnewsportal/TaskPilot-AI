import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { canManage } from "@/lib/permissions";
export { canManage } from "@/lib/permissions";
export async function getOrganizationAccess(supabase:SupabaseClient,userId:string,organizationId:string){
 const {data,error}=await supabase.from("organization_members").select("role,organization:organizations(id,name,slug,owner_user_id)").eq("organization_id",organizationId).eq("user_id",userId).maybeSingle();
 if(error)throw error;if(!data)return null;return {role:data.role as "OWNER"|"ADMIN"|"MEMBER",organization:data.organization};
}
export async function getCurrentMembership(supabase:SupabaseClient,userId:string){
 const cookieStore=await cookies();const selected=cookieStore.get("taskpilot_org")?.value;
 if(selected){const selectedMembership=await supabase.from("organization_members").select("organization_id,role,organization:organizations(id,name,slug)").eq("user_id",userId).eq("organization_id",selected).maybeSingle();if(selectedMembership.data)return selectedMembership.data;}
 const {data}=await supabase.from("organization_members").select("organization_id,role,organization:organizations(id,name,slug)").eq("user_id",userId).order("created_at",{ascending:true}).limit(1).maybeSingle();
 return data??null;
}
