import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess,canManage } from "@/lib/organizations";
const schema=z.object({organizationId:z.string().uuid(),name:z.string().trim().min(2).max(120).optional(),websiteUrl:z.union([z.string().url(),z.literal("")]).optional(),description:z.string().max(2000).nullable().optional(),language:z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).optional(),timezone:z.string().min(1).max(80).optional(),supportEmail:z.union([z.string().email(),z.literal("")]).optional(),supportUrl:z.union([z.string().url(),z.literal("")]).optional()});
type Context={params:Promise<{storeId:string}>};
export async function PATCH(request:Request,context:Context){
 const {storeId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 try{const input=schema.parse(await request.json());const access=await getOrganizationAccess(supabase,user.id,input.organizationId);if(!access||!canManage(access.role))return apiError("You cannot edit this store.",403,"FORBIDDEN");
 const f:Record<string,unknown>={};if(input.name!==undefined)f.name=input.name;if(input.websiteUrl!==undefined)f.website_url=input.websiteUrl||null;if(input.description!==undefined)f.description=input.description;if(input.language!==undefined)f.language=input.language;if(input.timezone!==undefined)f.timezone=input.timezone;if(input.supportEmail!==undefined)f.support_email=input.supportEmail||null;if(input.supportUrl!==undefined)f.support_url=input.supportUrl||null;
 const {data,error}=await supabase.from("stores").update(f).eq("id",storeId).eq("organization_id",input.organizationId).select("*").maybeSingle();if(error)return handleApiError(error);if(!data)return apiError("Store not found.",404,"NOT_FOUND");return Response.json({data});
 }catch(error){return handleApiError(error);}
}
export async function DELETE(request:Request,context:Context){
 const {storeId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const orgId=new URL(request.url).searchParams.get("organizationId");if(!orgId)return apiError("organizationId is required.",422,"VALIDATION_ERROR");const access=await getOrganizationAccess(supabase,user.id,orgId);if(!access||!canManage(access.role))return apiError("You cannot delete this store.",403,"FORBIDDEN");
 const {data,error}=await supabase.from("stores").delete().eq("id",storeId).eq("organization_id",orgId).select("id").maybeSingle();if(error)return handleApiError(error);if(!data)return apiError("Store not found.",404,"NOT_FOUND");
 await supabase.from("audit_logs").insert({organization_id:orgId,actor_user_id:user.id,action:"store.deleted",resource_type:"store",resource_id:storeId});return Response.json({success:true});
}