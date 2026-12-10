import type { SupabaseClient } from "@supabase/supabase-js";
export async function getOrganizationAccess(supabase:SupabaseClient,userId:string,organizationId:string){const {data,error}=await supabase.from("organization_members").select("role,organization:organizations(id,name,slug,owner_user_id)").eq("organization_id",organizationId).eq("user_id",userId).maybeSingle();if(error)throw error;if(!data)return null;return {role:data.role as "OWNER"|"ADMIN"|"MEMBER",organization:data.organization};}
export function canManage(role:string){return role==="OWNER"||role==="ADMIN";}
