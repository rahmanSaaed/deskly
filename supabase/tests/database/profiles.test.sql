begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

-- Users made inside this test; everything rolls back at the end.
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'c1@test.local', '{"full_name":"Customer One"}'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'c2@test.local', '{"full_name":"Customer Two"}'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'agent@test.local', '{}'),
  ('aaaaaaaa-0000-0000-0000-000000000004', 'admin@test.local', '{}');

update public.profiles set role = 'agent' where id = 'aaaaaaaa-0000-0000-0000-000000000003';
update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000004';

select is(
  (select role::text from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'customer',
  'Sign-up creates a profile with the customer role'
);

select is(
  (select full_name from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'Customer One',
  'Sign-up copies the full name'
);

select is(
  (select is_active from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  true,
  'New profiles start active'
);

-- Signed in as customer one
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","role":"authenticated"}', true);

select is(
  (select count(*)::int from public.profiles),
  1,
  'A customer sees only their own profile'
);

update public.profiles set full_name = 'Customer 1' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select is(
  (select full_name from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'Customer 1',
  'A customer can edit their own name'
);

update public.profiles set full_name = 'Hacked' where id = 'aaaaaaaa-0000-0000-0000-000000000002';

select throws_ok(
  $$ update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001' $$,
  '42501',
  'Only an admin can change a role',
  'A customer cannot make themselves admin'
);

-- Signed in as the agent
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000003","role":"authenticated"}', true);

select is(
  (select count(*)::int from public.profiles where id::text like 'aaaaaaaa-%'),
  4,
  'An agent sees every profile'
);

select throws_ok(
  $$ update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000003' $$,
  '42501',
  'Only an admin can change a role',
  'An agent cannot change roles'
);

-- Signed in as the admin
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000004","role":"authenticated"}', true);

select lives_ok(
  $$ update public.profiles set role = 'agent' where id = 'aaaaaaaa-0000-0000-0000-000000000002' $$,
  'An admin can change a role'
);

-- Not signed in
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select throws_ok(
  $$ select * from public.profiles $$,
  '42501',
  null,
  'Visitors who are not signed in cannot read profiles'
);

-- Back to the test owner to check what really changed
reset role;

select is(
  (select full_name from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000002'),
  'Customer Two',
  'A customer cannot edit someone else''s profile'
);

select is(
  (select role::text from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000002'),
  'agent',
  'The admin''s role change was saved'
);

select * from finish();
rollback;
