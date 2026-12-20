-- Test fixture for a new, disposable local PostgreSQL cluster only.
\set ON_ERROR_STOP on
create role anon;
create role authenticated;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql as $$
  select current_setting('test.owner')::uuid;
$$;
grant usage on schema auth to authenticated;
create table public.habits (
  id text primary key, user_id uuid not null references auth.users on delete cascade,
  name text not null, emoji text not null, color text not null,
  created_at timestamptz not null default now()
);
create table public.completions (
  id bigserial primary key, habit_id text not null references habits on delete cascade,
  user_id uuid not null references auth.users on delete cascade, date_key text not null,
  unique (habit_id,date_key)
);
alter table habits enable row level security;
alter table completions enable row level security;
create policy own on habits using (auth.uid() = user_id);
create policy own on completions using (auth.uid() = user_id);
grant select, insert, update, delete on habits, completions to authenticated;
grant usage on sequence completions_id_seq to authenticated;
set test.owner='00000000-0000-4000-8000-000000000001';
insert into auth.users values(auth.uid()),('00000000-0000-4000-8000-000000000002');
insert into habits values('h',auth.uid(),'Read','X','blue',now());
insert into completions(habit_id,user_id,date_key) values ('h',auth.uid(),'2026-12-12');
\ir ../supabase/migrations/202612170001_habit_tracking.sql
set role authenticated;
do $$
declare
  create_habit jsonb := '[{"kind":"habit","id":"x","before":null,"after":{"id":"x","name":"Test","emoji":"T","color":"red","createdAt":"2026-12-01T00:00:00Z","createdOn":"2026-12-01","rank":null,"plans":[]}}]';
  edit jsonb := '[{"kind":"entry","id":"h","day":"2026-12-12","before":true,"after":{"status":"partial","reason":"Other"}}]';
begin
  assert (select count(*) from completions)=1;
  perform apply_habit_changes(auth.uid(),create_habit);
  perform apply_habit_changes(auth.uid(),create_habit);
  perform apply_habit_changes(auth.uid(),edit);
  perform apply_habit_changes(auth.uid(),edit);
  assert (select count(*) from completions)=0;
  assert (select reason from habit_exceptions)='Other';
  begin
    perform apply_habit_changes(auth.uid(),'[{"kind":"entry","id":"h","day":"2026-12-12","before":null,"after":true}]');
    assert false;
  exception when raise_exception then null; end;
  insert into completions(habit_id,user_id,date_key) values ('h',auth.uid(),'2026-12-12');
  assert (select count(*) from habit_exceptions)=0;
  perform apply_habit_changes(auth.uid(),'[{"kind":"entry","id":"h","day":"2026-12-12","before":true,"after":null}]');
  assert (select count(*) from completions)=0;
  perform apply_habit_changes(auth.uid(), '[{"kind":"habit","id":"x",
    "before":{"id":"x","name":"Test","emoji":"T","color":"red","rank":null,"plans":[]},
    "after":{"id":"x","name":"Exercise","emoji":"T","color":"red","rank":1,"plans":[{"from":"2027-01-01","days":[1,3]}]}}]');
  assert (select sort_order from habits where id='x')=1;
  assert (select plans->0->'days' from habits where id='x')='[1,3]'::jsonb;
  perform apply_habit_changes(auth.uid(),'[{"kind":"entry","id":"x","day":"2027-01-04","before":null,"after":{"status":"missed"}}]');
  assert (select status from habit_exceptions)='missed';
  perform set_config('test.owner','00000000-0000-4000-8000-000000000002',true);
  assert (select count(*) from habits)=0;
  assert (select count(*) from habit_exceptions)=0;
  begin
    insert into completions(habit_id,user_id,date_key) values ('h',auth.uid(),'2026-12-12');
    assert false;
  exception when foreign_key_violation then null; end;
end $$;
