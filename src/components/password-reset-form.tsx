"use client";
import { useActionState } from "react";
import { requestPasswordReset,updatePassword,type PasswordState } from "@/app/auth/password-actions";
const empty:PasswordState={};
export function PasswordResetForm({mode}:{mode:"request"|"update"}){
 const [state,action,pending]=useActionState(mode==="request"?requestPasswordReset:updatePassword,empty);
 return <form action={action} className="auth-form">
 {mode==="request"?<label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>:<><label>New password<input type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" required/></label><label>Confirm new password<input type="password" name="confirmPassword" minLength={8} maxLength={128} autoComplete="new-password" required/></label></>}
 {state.error&&<p className="form-message form-error" role="alert">{state.error}</p>}{state.success&&<p className="form-message form-success" role="status">{state.success}</p>}
 <button className="button button-primary auth-submit" disabled={pending}>{pending?"Please wait…":mode==="request"?"Send reset link":"Update password"} ↗</button>
 </form>;
}
