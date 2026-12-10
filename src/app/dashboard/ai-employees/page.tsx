import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { getCurrentMembership } from "@/lib/organizations";
import { EmployeeManager } from "@/components/employee-manager";
export default async function EmployeesPage(){const {supabase,user}=await requireUser();const m=await getCurrentMembership(supabase,user.id);if(!m)redirect("/onboarding");return <div className="dashboard-page"><header className="page-header"><div><div className="eyebrow">AUTOMATION CONFIGURATION</div><h1>AI Employees</h1><p>Configure AI employee profiles for your stores.</p></div></header><EmployeeManager organizationId={m.organization_id} canEdit={m.role!=="MEMBER"}/></div>;}