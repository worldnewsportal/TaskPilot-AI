-- Preserve conversation history when an AI employee configuration is removed.
alter table public.conversations
drop constraint if exists conversations_organization_id_ai_employee_id_fkey;
alter table public.conversations
add constraint conversations_org_employee_fk
foreign key (organization_id, ai_employee_id)
references public.ai_employees(organization_id, id)
on delete set null (ai_employee_id);
