import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { employeeSchema } from "@/lib/validation";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess,canManage } from "@/lib/organizations";
export async function GET(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const orgId=new URL(request.url).searchParams.get("organizationId");if(!orgId)return apiError("organizationId is required.",422,"VALIDATION_ERROR");if(!await getOrganizationAccess(supabase,user.id,orgId))return apiError("Organization not found.",404,"NOT_FOUND");
 const {data,error}=await supabase.from("ai_employees").select("*").eq("organization_id",orgId).order("created_at",{ascending:false});if(error)return handleApiError(error);return NextResponse.json({data:data??[]});
}
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 try{const input=employeeSchema.parse(await request.json());const access=await getOrganizationAccess(supabase,user.id,input.organizationId);if(!access||!canManage(access.role))return apiError("You cannot create AI employees.",403,"FORBIDDEN");
 const {data:store}=await supabase.from("stores").select("id").eq("id",input.storeId).eq("organization_id",input.organizationId).maybeSingle();if(!store)return apiError("Store not found in this organization.",404,"STORE_NOT_FOUND");
 const {data,error}=await supabase.from("ai_employees").insert({organization_id:input.organizationId,store_id:input.storeId,name:input.name,instructions:input.instructions,status:input.status,employee_type:"STORE_CUSTOMER_SUPPORT"}).select("*").single();if(error)return handleApiError(error);
 await supabase.from("audit_logs").insert({organization_id:input.organizationId,actor_user_id:user.id,action:"ai_employee.created",resource_type:"ai_employee",resource_id:data.id});return NextResponse.json({data},{status:201});
 }catch(error){return handleApiError(error);}
}