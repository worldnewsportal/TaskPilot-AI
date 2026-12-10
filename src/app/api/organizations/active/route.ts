import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/http";
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const body=await request.json().catch(()=>({}));if(typeof body.organizationId!=="string")return apiError("organizationId is required.",422,"VALIDATION_ERROR");
 const {data}=await supabase.from("organization_members").select("organization_id").eq("organization_id",body.organizationId).eq("user_id",user.id).maybeSingle();
 if(!data)return apiError("Organization not found.",404,"NOT_FOUND");
 const response=NextResponse.json({success:true});response.cookies.set("taskpilot_org",body.organizationId,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*30});return response;
}
