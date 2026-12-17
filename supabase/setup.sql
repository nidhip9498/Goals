-- Nutri SiNi database setup. Paste into Supabase > SQL Editor and click Run.
-- Before running, change the email on the last line to your own login email.

create table if not exists public.members (
  email text primary key,
  name text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz default now()
);

-- Shared household data: home menu, grocery bills, shopping ticks
create table if not exists public.shared (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz default now()
);

-- Each person's private data: profile, weight, own menu, food log, goals, personal expenses
create table if not exists public.personal (
  user_email text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

create or replace function public.my_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where lower(email) = public.my_email())
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where lower(email) = public.my_email() and role = 'admin')
$$;

alter table public.members enable row level security;
alter table public.shared enable row level security;
alter table public.personal enable row level security;

drop policy if exists "members read" on public.members;
drop policy if exists "admin adds" on public.members;
drop policy if exists "admin edits" on public.members;
drop policy if exists "admin removes" on public.members;
create policy "members read" on public.members for select using (public.is_member());
create policy "admin adds" on public.members for insert with check (public.is_admin());
create policy "admin edits" on public.members for update using (public.is_admin());
create policy "admin removes" on public.members for delete using (public.is_admin() and lower(email) <> public.my_email());

drop policy if exists "household read" on public.shared;
drop policy if exists "household write" on public.shared;
drop policy if exists "household update" on public.shared;
create policy "household read" on public.shared for select using (public.is_member());
create policy "household write" on public.shared for insert with check (public.is_member());
create policy "household update" on public.shared for update using (public.is_member());

drop policy if exists "own data" on public.personal;
create policy "own data" on public.personal for all
  using (public.is_member() and lower(user_email) = public.my_email())
  with check (public.is_member() and lower(user_email) = public.my_email());

-- Let signed-in users reach these tables (the rules above still limit what each person sees)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.members, public.shared, public.personal to authenticated;
grant execute on function public.my_email(), public.is_member(), public.is_admin() to authenticated;

-- The first admin. CHANGE THIS EMAIL to the one you will log in with.
insert into public.members (email, name, role) values (lower('YOUR-EMAIL@example.com'), 'Nidhi', 'admin')
on conflict (email) do update set role = 'admin';
