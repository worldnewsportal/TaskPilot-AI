import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError,handleApiError } from "@/lib/http";
import { getOrganizationAccess } from "@/lib/organizations";
const schema=z.object({name:z.string().trim().min(2).max(100)});
type Context={params:Promise<{organizationId:string}>};
export async function PATCH(request:Request,context:Context){
 const {organizationId}=await context.params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const access=await getOrganizationAccess(supabase,user.id,organizationId);
 if(!access||!["OWNER","ADMIN"].includes(access.role))return apiError("You cannot edit organization settings.",403,"FORBIDDEN");
 try{const input=schema.parse(await request.json());const {data,error}=await supabase.from("organizations").update({name:input.name}).eq("id",organizationId).select("id,name,slug,updated_at").maybeSingle();if(error)return handleApiError(error);if(!data)return apiError("Organization not found.",404,"NOT_FOUND");return Response.json({data});}catch(error){return handleApiError(error);}
}
