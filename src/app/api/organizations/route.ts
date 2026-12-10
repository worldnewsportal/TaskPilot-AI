import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError, handleApiError } from "@/lib/http";
const schema = z.object({ name: z.string().trim().min(2).max(100) });
function slugify(s: string) { return s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48) || "workspace"; }
export async function GET() {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const {data,error}=await supabase.from("organization_members").select("role,organization:organizations(id,name,slug,created_at)").eq("user_id",user.id);
 if(error)return handleApiError(error); return NextResponse.json({data:data??[]});
}
export async function POST(request:Request) {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
 if(!user)return apiError("Authentication required.",401,"UNAUTHENTICATED");
 const rate=await supabase.rpc("consume_rate_limit",{p_bucket_key:"org-create:"+user.id,p_limit:5,p_window_seconds:3600});
 if(rate.error)return handleApiError(rate.error); if(rate.data===false)return apiError("Too many organization creation attempts. Try again later.",429,"RATE_LIMITED");
 try { const input=schema.parse(await request.json()); const slug=slugify(input.name)+"-"+crypto.randomUUID().slice(0,8);
 const {data,error}=await supabase.rpc("create_organization",{org_name:input.name,org_slug:slug});
 if(error)return handleApiError(error); return NextResponse.json({data},{status:201});
 } catch(error) { return handleApiError(error); }
}
