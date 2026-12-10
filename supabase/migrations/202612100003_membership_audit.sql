-- Add audit coverage for organization membership changes.
create or replace function public.audit_membership_change()
returns trigger language plpgsql security definer set search_path=public as $$
declare org_id uuid; target_user uuid; action_name text; role_name text;
begin
 if tg_op='DELETE' then org_id:=old.organization_id;target_user:=old.user_id;action_name:='organization_member.deleted';role_name:=old.role::text;
 elsif tg_op='UPDATE' then org_id:=new.organization_id;target_user:=new.user_id;action_name:='organization_member.role_updated';role_name:=new.role::text;
 else org_id:=new.organization_id;target_user:=new.user_id;action_name:='organization_member.added';role_name:=new.role::text;end if;
 insert into public.audit_logs(organization_id,actor_user_id,action,resource_type,resource_id,metadata)
 values(org_id,auth.uid(),action_name,'organization_member',target_user::text,jsonb_build_object('role',role_name));
 if tg_op='DELETE' then return old;else return new;end if;
end; $$;
create trigger audit_membership_changes after insert or update or delete on public.organization_members
for each row execute procedure public.audit_membership_change();
