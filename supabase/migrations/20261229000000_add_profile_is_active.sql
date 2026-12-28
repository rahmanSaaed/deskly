-- Lets an admin turn off a staff account without deleting it.
alter table public.profiles
  add column is_active boolean not null default true;
