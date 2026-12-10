-- Phase 2 hardening: constrain role escalation and make audit events database-generated.
drop policy if exists members_insert_admin on public.organization_members;
create policy members_insert_admin on public.organization_members
for insert to authenticated
with check (
 (role='MEMBER' and public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]))
 or
 (role='ADMIN' and public.has_org_role(organization_id,array['OWNER']::public.organization_role[]))
);

drop policy if exists audit_insert_member on public.audit_logs;
revoke insert, update, delete on public.audit_logs from anon, authenticated;

create or replace function public.audit_org_row_change()
returns trigger language plpgsql security definer set search_path=public as $$
declare org_id uuid; entity_id text; action_name text;
begin
 if tg_op='DELETE' then
   org_id := old.organization_id;
   entity_id := old.id::text;
   action_name := lower(tg_table_name)||'.deleted';
 else
   org_id := new.organization_id;
   entity_id := new.id::text;
   action_name := lower(tg_table_name)||'.created';
   if tg_op='UPDATE' then action_name := lower(tg_table_name)||'.updated'; end if;
 end if;
 insert into public.audit_logs(organization_id,actor_user_id,action,resource_type,resource_id)
 values(org_id,auth.uid(),action_name,tg_table_name,entity_id);
 if tg_op='DELETE' then return old; else return new; end if;
end; $$;

create trigger audit_store_changes after insert or update or delete on public.stores
for each row execute procedure public.audit_org_row_change();
create trigger audit_employee_changes after insert or update or delete on public.ai_employees
for each row execute procedure public.audit_org_row_change();

-- Authenticated members may add only staff-authored messages; system and AI messages
-- must be written by trusted server-side processes in a later phase.
drop policy if exists messages_insert_members on public.messages;
create policy messages_insert_staff on public.messages
for insert to authenticated
with check (public.is_org_member(organization_id) and sender='STAFF');
