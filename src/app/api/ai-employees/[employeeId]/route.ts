import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess,canManage } from "@/lib/organizations";
const schema=z.object({organizationId:z.string().uuid(),storeId:z.string().uuid().optional(),name:z.string().trim().min(2).max(80).optional(),instructions:z.string().max(12000).optional(),status:z.enum(["DRAFT","ACTIVE","DISABLED"]).optional()});
type Context={params:Promise<{employeeId:string}>};
export async function PATCH(request:Request,context:Context){
 const {employeeId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 try{const input=schema.parse(await request.json());const access=await getOrganizationAccess(supabase,user.id,input.organizationId);if(!access||!canManage(access.role))return apiError("You cannot edit AI employees.",403,"FORBIDDEN");
 if(input.storeId){const {data:store}=await supabase.from("stores").select("id").eq("id",input.storeId).eq("organization_id",input.organizationId).maybeSingle();if(!store)return apiError("Store not found in this organization.",404,"STORE_NOT_FOUND");}
 const f:Record<string,unknown>={};if(input.storeId!==undefined)f.store_id=input.storeId;if(input.name!==undefined)f.name=input.name;if(input.instructions!==undefined)f.instructions=input.instructions;if(input.status!==undefined)f.status=input.status;
 const {data,error}=await supabase.from("ai_employees").update(f).eq("id",employeeId).eq("organization_id",input.organizationId).select("*").maybeSingle();if(error)return handleApiError(error);if(!data)return apiError("AI employee not found.",404,"NOT_FOUND");return Response.json({data});
 }catch(error){return handleApiError(error);}
}
export async function DELETE(request:Request,context:Context){
 const {employeeId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const orgId=new URL(request.url).searchParams.get("organizationId");if(!orgId)return apiError("organizationId is required.",422,"VALIDATION_ERROR");const access=await getOrganizationAccess(supabase,user.id,orgId);if(!access||!canManage(access.role))return apiError("You cannot delete AI employees.",403,"FORBIDDEN");
 const {data,error}=await supabase.from("ai_employees").delete().eq("id",employeeId).eq("organization_id",orgId).select("id").maybeSingle();if(error)return handleApiError(error);if(!data)return apiError("AI employee not found.",404,"NOT_FOUND");
 await supabase.from("audit_logs").insert({organization_id:orgId,actor_user_id:user.id,action:"ai_employee.deleted",resource_type:"ai_employee",resource_id:employeeId});return Response.json({success:true});
}
