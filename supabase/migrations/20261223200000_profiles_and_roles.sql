-- Profiles and roles.
-- Every Supabase Auth user gets one profile row with a role:
--   customer: shops in the store and chats with support
--   agent:    answers tickets in the dashboard
--   admin:    runs the store and manages roles

create type public.user_role as enum ('customer', 'agent', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per user, created when the user signs up.';

-- Role of the signed-in user. Security definer so policies can call it
-- without running into the profiles policies again.
create function public.my_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.my_role() in ('agent', 'admin'), false);
$$;

-- Create the profile when a user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.phone);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Only an admin can change a role. The server (secret key) and SQL
-- migrations run without a signed-in user, so they are allowed.
create function public.guard_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and public.my_role() is distinct from 'admin' then
    raise exception 'Only an admin can change a role'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- Row level security
alter table public.profiles enable row level security;

revoke all on public.profiles from anon;

create policy "Users read their own profile, staff read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

create policy "Users update their own profile, admins update all"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()) or (select public.my_role()) = 'admin')
  with check (id = (select auth.uid()) or (select public.my_role()) = 'admin');

-- No insert or delete policies: the trigger creates profiles and
-- deleting the auth user removes the profile.
