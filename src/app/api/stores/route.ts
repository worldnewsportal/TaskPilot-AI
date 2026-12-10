import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { storeSchema } from "@/lib/validation";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess,canManage } from "@/lib/organizations";
export async function GET(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const orgId=new URL(request.url).searchParams.get("organizationId");if(!orgId)return apiError("organizationId is required.",422,"VALIDATION_ERROR");
 if(!await getOrganizationAccess(supabase,user.id,orgId))return apiError("Organization not found.",404,"NOT_FOUND");
 const {data,error}=await supabase.from("stores").select("*").eq("organization_id",orgId).order("created_at",{ascending:false});if(error)return handleApiError(error);return NextResponse.json({data:data??[]});
}
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 try{const input=storeSchema.parse(await request.json());const access=await getOrganizationAccess(supabase,user.id,input.organizationId);if(!access||!canManage(access.role))return apiError("You cannot create stores.",403,"FORBIDDEN");
 const {organizationId,...f}=input;const {data,error}=await supabase.from("stores").insert({organization_id:organizationId,name:f.name,website_url:f.websiteUrl,description:f.description,language:f.language,timezone:f.timezone,support_email:f.supportEmail,support_url:f.supportUrl}).select("*").single();
 if(error)return handleApiError(error);await supabase.from("audit_logs").insert({organization_id:organizationId,actor_user_id:user.id,action:"store.created",resource_type:"store",resource_id:data.id});return NextResponse.json({data},{status:201});
 }catch(error){return handleApiError(error);}
}