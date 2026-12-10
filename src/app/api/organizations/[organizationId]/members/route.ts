import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { memberSchema } from "@/lib/validation";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess } from "@/lib/organizations";
type Context={params:Promise<{organizationId:string}>};
export async function GET(_request:Request,context:Context){
 const {organizationId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const access=await getOrganizationAccess(supabase,user.id,organizationId);if(!access)return apiError("Organization not found.",404,"NOT_FOUND");
 const {data,error}=await supabase.from("organization_members").select("role,created_at,profile:profiles(id,email,full_name)").eq("organization_id",organizationId);
 if(error)return handleApiError(error);return NextResponse.json({data:data??[]});
}
export async function POST(request:Request,context:Context){
 const {organizationId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const access=await getOrganizationAccess(supabase,user.id,organizationId);
 if(!access||!["OWNER","ADMIN"].includes(access.role))return apiError("You cannot manage members.",403,"FORBIDDEN");
 try{const input=memberSchema.parse(await request.json());if(input.role==="ADMIN"&&access.role!=="OWNER")return apiError("Only the owner can grant admin access.",403,"FORBIDDEN");
 const {data,error}=await supabase.from("organization_members").insert({organization_id:organizationId,user_id:input.userId,role:input.role}).select("organization_id,user_id,role,created_at").single();
 if(error)return handleApiError(error);await supabase.from("audit_logs").insert({organization_id:organizationId,actor_user_id:user.id,action:"member.added",resource_type:"organization_member",resource_id:input.userId,metadata:{role:input.role}});
 return NextResponse.json({data},{status:201});}catch(error){return handleApiError(error);}
}
export async function DELETE(request:Request,context:Context){
 const {organizationId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const access=await getOrganizationAccess(supabase,user.id,organizationId);
 if(!access||!["OWNER","ADMIN"].includes(access.role))return apiError("You cannot manage members.",403,"FORBIDDEN");
 const body=await request.json().catch(()=>({}));if(typeof body.userId!=="string")return apiError("A valid userId is required.",422,"VALIDATION_ERROR");
 if(body.userId===access.organization?.owner_user_id)return apiError("The organization owner cannot be removed.",409,"OWNER_PROTECTED");
 const {error}=await supabase.from("organization_members").delete().eq("organization_id",organizationId).eq("user_id",body.userId);
 if(error)return handleApiError(error);await supabase.from("audit_logs").insert({organization_id:organizationId,actor_user_id:user.id,action:"member.removed",resource_type:"organization_member",resource_id:body.userId});
 return NextResponse.json({success:true});
}

export async function PATCH(request:Request,context:Context){
 const {organizationId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const access=await getOrganizationAccess(supabase,user.id,organizationId);
 if(!access||access.role!=="OWNER")return apiError("Only the organization owner can change member roles.",403,"FORBIDDEN");
 const body=await request.json().catch(()=>({}));
 if(typeof body.userId!=="string"||!["ADMIN","MEMBER"].includes(body.role))return apiError("A valid userId and role are required.",422,"VALIDATION_ERROR");
 if(body.userId===access.organization?.owner_user_id)return apiError("The owner role cannot be changed.",409,"OWNER_PROTECTED");
 const {data,error}=await supabase.from("organization_members").update({role:body.role}).eq("organization_id",organizationId).eq("user_id",body.userId).select("user_id,role").maybeSingle();
 if(error)return handleApiError(error);if(!data)return apiError("Member not found.",404,"NOT_FOUND");
 return Response.json({data});
}
