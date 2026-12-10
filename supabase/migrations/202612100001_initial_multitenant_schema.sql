-- TaskPilot AI Phase 2: PostgreSQL schema, constraints and tenant RLS.
create extension if not exists pgcrypto;
create type public.organization_role as enum ('OWNER','ADMIN','MEMBER');
create type public.ai_employee_type as enum ('STORE_CUSTOMER_SUPPORT');
create type public.ai_employee_status as enum ('DRAFT','ACTIVE','DISABLED');
create type public.knowledge_source_status as enum ('PENDING','PROCESSING','READY','FAILED');
create type public.conversation_status as enum ('OPEN','WAITING','ESCALATED','RESOLVED','CLOSED');
create type public.message_sender as enum ('CUSTOMER','AI_EMPLOYEE','STAFF','SYSTEM');

create function public.set_updated_at() returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end; $$;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null, full_name text, avatar_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create function public.handle_new_auth_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email,full_name) values(new.id,coalesce(new.email,''),nullif(new.raw_user_meta_data->>'full_name',''))
 on conflict(id) do update set email=excluded.email;
 return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_auth_user();

create table public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(trim(name)) between 2 and 100),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 owner_user_id uuid not null references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.organization_members (
 organization_id uuid not null references public.organizations(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 role public.organization_role not null default 'MEMBER',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 primary key(organization_id,user_id)
);
create index organization_members_user_idx on public.organization_members(user_id,organization_id);

create function public.is_org_member(target_org uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.organization_members m where m.organization_id=target_org and m.user_id=(select auth.uid()));
$$;
create function public.has_org_role(target_org uuid,allowed_roles public.organization_role[]) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.organization_members m where m.organization_id=target_org and m.user_id=(select auth.uid()) and m.role=any(allowed_roles));
$$;

create table public.audit_logs (
 id uuid primary key default gen_random_uuid(), organization_id uuid references public.organizations(id) on delete set null,
 actor_user_id uuid references public.profiles(id) on delete set null, action text not null, resource_type text not null,
 resource_id text, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index audit_logs_org_created_idx on public.audit_logs(organization_id,created_at desc);

create function public.create_organization(org_name text,org_slug text) returns public.organizations
language plpgsql security definer set search_path=public as $$
declare new_org public.organizations; caller uuid:=auth.uid();
begin
 if caller is null then raise exception 'AUTH_REQUIRED' using errcode='28000'; end if;
 if char_length(trim(org_name))<2 or char_length(trim(org_name))>100 then raise exception 'INVALID_ORGANIZATION_NAME' using errcode='22023'; end if;
 if org_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'INVALID_ORGANIZATION_SLUG' using errcode='22023'; end if;
 insert into public.organizations(name,slug,owner_user_id) values(trim(org_name),org_slug,caller) returning * into new_org;
 insert into public.organization_members(organization_id,user_id,role) values(new_org.id,caller,'OWNER');
 insert into public.audit_logs(organization_id,actor_user_id,action,resource_type,resource_id) values(new_org.id,caller,'organization.created','organization',new_org.id::text);
 return new_org;
end; $$;

create table public.stores (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null check(char_length(trim(name)) between 2 and 120), website_url text, description text,
 language text not null default 'en' check(language ~ '^[a-z]{2}(-[A-Z]{2})?$'), timezone text not null default 'UTC',
 support_email text, support_url text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(organization_id,id)
);
create index stores_org_created_idx on public.stores(organization_id,created_at desc);

create table public.ai_employees (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 store_id uuid not null, name text not null check(char_length(trim(name)) between 2 and 80),
 employee_type public.ai_employee_type not null default 'STORE_CUSTOMER_SUPPORT',
 instructions text not null default '' check(char_length(instructions)<=12000),
 status public.ai_employee_status not null default 'DRAFT',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(organization_id,store_id) references public.stores(organization_id,id) on delete cascade,
 unique(organization_id,id)
);
create index ai_employees_org_store_idx on public.ai_employees(organization_id,store_id);

create table public.knowledge_sources (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 store_id uuid not null, title text not null check(char_length(trim(title)) between 1 and 180),
 source_type text not null check(source_type in ('FAQ','POLICY','PRODUCT','DOCUMENT','URL')),
 status public.knowledge_source_status not null default 'PENDING', storage_key text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(organization_id,store_id) references public.stores(organization_id,id) on delete cascade,
 unique(organization_id,id)
);
create index knowledge_sources_org_store_idx on public.knowledge_sources(organization_id,store_id);

create table public.conversations (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 store_id uuid not null, ai_employee_id uuid, customer_ref text, customer_language text, subject text,
 status public.conversation_status not null default 'OPEN',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(organization_id,store_id) references public.stores(organization_id,id) on delete cascade,
 foreign key(organization_id,ai_employee_id) references public.ai_employees(organization_id,id) on delete cascade
);
create index conversations_org_updated_idx on public.conversations(organization_id,updated_at desc);
create index conversations_store_status_idx on public.conversations(store_id,status);

create table public.messages (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 conversation_id uuid not null, sender public.message_sender not null,
 body text not null check(char_length(body) between 1 and 20000), evidence jsonb not null default '[]'::jsonb,
 created_at timestamptz not null default now(),
 foreign key(organization_id,conversation_id) references public.conversations(organization_id,id) on delete cascade
);
create index messages_org_conversation_created_idx on public.messages(organization_id,conversation_id,created_at);

create table public.usage_records (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
 event_type text not null check(char_length(event_type) between 1 and 80), quantity numeric(18,6) not null default 1 check(quantity>=0),
 unit text not null, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index usage_records_org_created_idx on public.usage_records(organization_id,created_at desc);

create table public.subscription_plans (
 id uuid primary key default gen_random_uuid(), code text not null unique, name text not null, description text,
 monthly_price_cents integer not null default 0 check(monthly_price_cents>=0), currency char(3) not null default 'USD',
 limits jsonb not null default '{}'::jsonb, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
insert into public.subscription_plans(code,name,description,monthly_price_cents,limits)
values('starter','Starter','Initial plan; billing is not enabled.',0,'{"stores":1,"ai_employees":1}'::jsonb) on conflict(code) do nothing;

create table public.rate_limit_buckets(bucket_key text primary key,window_started_at timestamptz not null,request_count integer not null check(request_count>=0));
revoke all on public.rate_limit_buckets from anon,authenticated;
create function public.consume_rate_limit(p_bucket_key text,p_limit integer,p_window_seconds integer) returns boolean
language plpgsql security definer set search_path=public as $$
declare allowed boolean;
begin
 insert into public.rate_limit_buckets(bucket_key,window_started_at,request_count) values(p_bucket_key,now(),1)
 on conflict(bucket_key) do update set
 window_started_at=case when rate_limit_buckets.window_started_at<now()-make_interval(secs=>p_window_seconds) then now() else rate_limit_buckets.window_started_at end,
 request_count=case when rate_limit_buckets.window_started_at<now()-make_interval(secs=>p_window_seconds) then 1 else rate_limit_buckets.request_count+1 end
 returning request_count<=p_limit into allowed;
 return allowed;
end; $$;

do $$ declare t text; begin
 foreach t in array array['profiles','organizations','organization_members','stores','ai_employees','knowledge_sources','conversations','subscription_plans'] loop
 execute format('create trigger %I before update on public.%I for each row execute procedure public.set_updated_at()','set_'||t||'_updated_at',t);
 end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.stores enable row level security;
alter table public.ai_employees enable row level security;
alter table public.knowledge_sources enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.usage_records enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.audit_logs enable row level security;
alter table public.rate_limit_buckets enable row level security;

create policy profiles_read_self on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy organizations_read_members on public.organizations for select to authenticated using(public.is_org_member(id));
create policy organizations_update_admins on public.organizations for update to authenticated using(public.has_org_role(id,array['OWNER','ADMIN']::public.organization_role[])) with check(public.has_org_role(id,array['OWNER','ADMIN']::public.organization_role[]));
create policy organizations_delete_owner on public.organizations for delete to authenticated using(public.has_org_role(id,array['OWNER']::public.organization_role[]));
create policy members_read_org on public.organization_members for select to authenticated using(public.is_org_member(organization_id));
create policy members_insert_admin on public.organization_members for insert to authenticated with check(role<>'OWNER' and public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy members_update_owner on public.organization_members for update to authenticated using(public.has_org_role(organization_id,array['OWNER']::public.organization_role[])) with check(role<>'OWNER' and public.has_org_role(organization_id,array['OWNER']::public.organization_role[]));
create policy members_delete_admin on public.organization_members for delete to authenticated using(role<>'OWNER' and public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));

create policy stores_read_members on public.stores for select to authenticated using(public.is_org_member(organization_id));
create policy stores_insert_admin on public.stores for insert to authenticated with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy stores_update_admin on public.stores for update to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[])) with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy stores_delete_admin on public.stores for delete to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));

create policy employees_read_members on public.ai_employees for select to authenticated using(public.is_org_member(organization_id));
create policy employees_insert_admin on public.ai_employees for insert to authenticated with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy employees_update_admin on public.ai_employees for update to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[])) with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy employees_delete_admin on public.ai_employees for delete to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));

create policy knowledge_read_members on public.knowledge_sources for select to authenticated using(public.is_org_member(organization_id));
create policy knowledge_write_admin on public.knowledge_sources for all to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[])) with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy conversations_read_members on public.conversations for select to authenticated using(public.is_org_member(organization_id));
create policy conversations_update_admin on public.conversations for update to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[])) with check(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy messages_read_members on public.messages for select to authenticated using(public.is_org_member(organization_id));
create policy messages_insert_members on public.messages for insert to authenticated with check(public.is_org_member(organization_id));
create policy usage_read_admin on public.usage_records for select to authenticated using(public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy usage_insert_members on public.usage_records for insert to authenticated with check(public.is_org_member(organization_id));
create policy plans_read_active on public.subscription_plans for select to authenticated using(is_active=true);
create policy audit_read_owner_admin on public.audit_logs for select to authenticated using(organization_id is not null and public.has_org_role(organization_id,array['OWNER','ADMIN']::public.organization_role[]));
create policy audit_insert_member on public.audit_logs for insert to authenticated with check(organization_id is not null and public.is_org_member(organization_id) and actor_user_id=(select auth.uid()));

grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid,public.organization_role[]) to authenticated;
grant execute on function public.create_organization(text,text) to authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to authenticated;
revoke all on function public.create_organization(text,text) from public,anon;
revoke all on function public.consume_rate_limit(text,integer,integer) from public,anon;
