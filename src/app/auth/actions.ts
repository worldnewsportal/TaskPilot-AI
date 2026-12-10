"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
export type AuthState={error?:string;success?:string};
const schema=z.object({email:z.string().trim().email().max(254),password:z.string().min(8).max(128)});
export async function signUp(_previous:AuthState,formData:FormData):Promise<AuthState>{
 const parsed=schema.safeParse({email:formData.get("email"),password:formData.get("password")});
 if(!parsed.success)return {error:"Enter a valid email and a password of at least 8 characters."};
 const fullName=String(formData.get("fullName")||"").trim().slice(0,100),supabase=await createClient();
 const {data,error}=await supabase.auth.signUp({email:parsed.data.email,password:parsed.data.password,options:{data:{full_name:fullName},emailRedirectTo:(process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000")+"/auth/callback?next=/onboarding"}});
 if(error)return {error:"We could not create the account. Check your details or try again later."};
 if(data.session)redirect("/onboarding");
 return {success:"Check your email for a verification link, then return here to continue."};
}
export async function signIn(_previous:AuthState,formData:FormData):Promise<AuthState>{
 const parsed=schema.safeParse({email:formData.get("email"),password:formData.get("password")});
 if(!parsed.success)return {error:"Enter a valid email and password."};
 const supabase=await createClient(),{error}=await supabase.auth.signInWithPassword(parsed.data);
 if(error)return {error:"Email or password is incorrect."};redirect("/dashboard");
}
export async function signOut(){const supabase=await createClient();await supabase.auth.signOut();redirect("/");}
