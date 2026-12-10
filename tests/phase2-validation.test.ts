import { describe,expect,it } from "vitest";
import { storeSchema,employeeSchema,memberSchema,organizationSchema } from "../src/lib/validation";

describe("Phase 2 request validation",()=>{
 it("accepts a valid organization name and rejects short names",()=>{
  expect(organizationSchema.safeParse({name:"Northstar"}).success).toBe(true);
  expect(organizationSchema.safeParse({name:" "}).success).toBe(false);
 });
 it("rejects malformed website URLs and accepts an omitted website",()=>{
  const base={organizationId:"00000000-0000-4000-8000-000000000001",name:"Northstar"};
  expect(storeSchema.safeParse({...base,websiteUrl:"javascript:alert(1)"}).success).toBe(false);
  expect(storeSchema.safeParse(base).success).toBe(true);
 });
 it("requires an employee to reference a UUID store and organization",()=>{
  expect(employeeSchema.safeParse({organizationId:"bad",storeId:"bad",name:"Support"}).success).toBe(false);
 });
 it("does not allow OWNER to be assigned through the member API schema",()=>{
  expect(memberSchema.safeParse({userId:"00000000-0000-4000-8000-000000000001",role:"OWNER"}).success).toBe(false);
  expect(memberSchema.safeParse({userId:"00000000-0000-4000-8000-000000000001",role:"MEMBER"}).success).toBe(true);
 });
});
