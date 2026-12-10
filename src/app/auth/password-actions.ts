"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
export type PasswordState={error?:string;success?:string};
const emailSchema=z.string().trim().email().max(254);
export async function requestPasswordReset(_prev:PasswordState,formData:FormData):Promise<PasswordState>{
 const email=emailSchema.safeParse(formData.get("email"));if(!email.success)return {error:"Enter a valid email address."};
 const supabase=await createClient();const redirectTo=(process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000")+"/auth/callback?next=/reset-password";
 const {error}=await supabase.auth.resetPasswordForEmail(email.data,{redirectTo});
 if(error)return {error:"We could not send the reset email. Please try again later."};
 return {success:"If an account exists for that address, a password reset link has been sent."};
}
export async function updatePassword(_prev:PasswordState,formData:FormData):Promise<PasswordState>{
 const password=String(formData.get("password")||""),confirm=String(formData.get("confirmPassword")||"");
 if(password.length<8||password.length>128)return {error:"Password must be between 8 and 128 characters."};
 if(password!==confirm)return {error:"The passwords do not match."};
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return {error:"Your reset session is invalid or expired. Request a new link."};
 const {error}=await supabase.auth.updateUser({password});if(error)return {error:"The password could not be updated. Request a new reset link."};
 redirect("/dashboard");
}
