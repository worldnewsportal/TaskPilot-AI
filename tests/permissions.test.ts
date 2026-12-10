import { describe,expect,it } from "vitest";
import { canManage,canGrantAdmin,canAccessOrganization } from "../src/lib/permissions";
describe("organization roles",()=>{
 it("allows OWNER and ADMIN to manage stores and employees",()=>{expect(canManage("OWNER")).toBe(true);expect(canManage("ADMIN")).toBe(true);expect(canManage("MEMBER")).toBe(false);});
 it("allows only OWNER to grant ADMIN",()=>{expect(canGrantAdmin("OWNER")).toBe(true);expect(canGrantAdmin("ADMIN")).toBe(false);expect(canGrantAdmin("MEMBER")).toBe(false);});
 it("recognizes all defined membership roles",()=>{expect(canAccessOrganization("OWNER")).toBe(true);expect(canAccessOrganization("ADMIN")).toBe(true);expect(canAccessOrganization("MEMBER")).toBe(true);expect(canAccessOrganization(null)).toBe(false);});
});
