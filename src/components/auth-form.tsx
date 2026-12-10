"use client";
import { useActionState } from "react";
import { signIn,signUp,type AuthState } from "@/app/auth/actions";
const initial:AuthState={};
export function AuthForm({mode}:{mode:"login"|"signup"}){
 const [state,action,pending]=useActionState(mode==="login"?signIn:signUp,initial);
 return <form action={action} className="auth-form">
 {mode==="signup"&&<label>Full name<input name="fullName" autoComplete="name" maxLength={100}/></label>}
 <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
 <label>Password<input name="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={8} maxLength={128}/></label>
 {state.error&&<p className="form-message form-error" role="alert">{state.error}</p>}{state.success&&<p className="form-message form-success" role="status">{state.success}</p>}
 <button className="button button-primary auth-submit" disabled={pending}>{pending?"Please wait…":mode==="login"?"Sign in":"Create account"} ↗</button></form>;
}
