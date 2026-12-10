export type OrganizationRole = "OWNER" | "ADMIN" | "MEMBER";
export function canManage(role: OrganizationRole) { return role === "OWNER" || role === "ADMIN"; }
export function canGrantAdmin(role: OrganizationRole) { return role === "OWNER"; }
export function canAccessOrganization(role: OrganizationRole | null | undefined) { return role === "OWNER" || role === "ADMIN" || role === "MEMBER"; }
