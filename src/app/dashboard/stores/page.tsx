import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { getCurrentMembership } from "@/lib/organizations";
import { StoreManager } from "@/components/store-manager";
export default async function StoresPage(){const {supabase,user}=await requireUser();const m=await getCurrentMembership(supabase,user.id);if(!m)redirect("/onboarding");return <div className="dashboard-page"><header className="page-header"><div><div className="eyebrow">WORKSPACE CONFIGURATION</div><h1>Stores</h1><p>Manage the businesses connected to your organization.</p></div></header><StoreManager organizationId={m.organization_id} canEdit={m.role!=="MEMBER"}/></div>;}