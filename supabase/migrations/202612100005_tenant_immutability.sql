-- Prevent cross-tenant row moves even for users who belong to multiple organizations.
create or replace function public.prevent_tenant_reassignment()
returns trigger language plpgsql set search_path=public as $$
begin
 if tg_table_name='organizations' then
   if new.owner_user_id is distinct from old.owner_user_id then
     raise exception 'Organization ownership transfer is not supported by this application.';
   end if;
 elsif tg_table_name='organization_members' then
   if new.organization_id is distinct from old.organization_id or new.user_id is distinct from old.user_id then
     raise exception 'Membership identity cannot be reassigned.';
   end if;
 else
   if new.organization_id is distinct from old.organization_id then
     raise exception 'Tenant ownership cannot be reassigned.';
   end if;
 end if;
 return new;
end; $$;
create trigger immutable_org_owner before update on public.organizations
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_membership_identity before update on public.organization_members
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_store_tenant before update on public.stores
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_employee_tenant before update on public.ai_employees
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_knowledge_tenant before update on public.knowledge_sources
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_conversation_tenant before update on public.conversations
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_message_tenant before update on public.messages
for each row execute procedure public.prevent_tenant_reassignment();
create trigger immutable_usage_tenant before update on public.usage_records
for each row execute procedure public.prevent_tenant_reassignment();

-- Usage is written only by trusted server-side metering code in a later phase.
drop policy if exists usage_insert_members on public.usage_records;
revoke insert,update,delete on public.usage_records from anon,authenticated;
