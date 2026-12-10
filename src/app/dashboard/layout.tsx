import Link from "next/link";
import { requireUser } from "@/lib/auth/require-user";
import { getCurrentMembership } from "@/lib/organizations";
import { signOut } from "@/app/auth/actions";
import { OrganizationSwitcher } from "@/components/organization-switcher";
export default async function DashboardLayout({children}:{children:React.ReactNode}){
 const {supabase,user}=await requireUser();
 const {data:organizations}=await supabase.from("organization_members").select("organization_id,role,organization:organizations(name)").eq("user_id",user.id).order("created_at");
 const active=await getCurrentMembership(supabase,user.id);
 return <div className="app-shell"><aside className="app-sidebar"><Link href="/" className="app-logo"><span className="brand-mark">T</span> taskpilot<span>.ai</span></Link>
 <OrganizationSwitcher organizations={(organizations??[]) as {organization_id:string;organization:{name:string}}[]} activeId={active?.organization_id??""}/>
 <nav className="app-nav"><Link href="/dashboard" className="app-nav-link active">▦ <span>Overview</span></Link><Link href="/dashboard/stores" className="app-nav-link">▣ <span>Stores</span></Link><Link href="/dashboard/ai-employees" className="app-nav-link">✳ <span>AI Employees</span></Link><span className="app-nav-link disabled">▤ <span>Knowledge Base</span><small>Later</small></span><span className="app-nav-link disabled">☷ <span>Conversations</span><small>Later</small></span></nav>
 <div className="sidebar-bottom"><div className="user-chip"><span className="user-avatar">{(user.email?.[0]||"U").toUpperCase()}</span><span><strong>{user.email}</strong><small>{active?.role??"USER"}</small></span></div><form action={signOut}><button className="signout-button">Sign out ↗</button></form></div></aside><main className="app-content">{children}</main></div>;
}