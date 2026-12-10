"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Org={organization_id:string;organization:{name:string}};
export function OrganizationSwitcher({organizations,activeId}:{organizations:Org[];activeId:string}){
 const [busy,setBusy]=useState(false),router=useRouter();
 async function change(id:string){setBusy(true);try{const r=await fetch("/api/organizations/active",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({organizationId:id})});if(r.ok){router.refresh();router.push("/dashboard");}}finally{setBusy(false);}}
 if(organizations.length<2)return <div className="workspace-name">{organizations[0]?.organization?.name??"No workspace"}</div>;
 return <label className="org-switcher"><span className="workspace-label">WORKSPACE</span><select disabled={busy} value={activeId} onChange={e=>change(e.target.value)} aria-label="Switch organization">{organizations.map(o=><option value={o.organization_id} key={o.organization_id}>{o.organization.name}</option>)}</select></label>;
}
