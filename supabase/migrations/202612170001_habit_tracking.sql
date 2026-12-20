-- Apply once after reviewing and backing up. Existing completion rows stay untouched.
begin;
alter table public.habits
  add column created_on date,
  add column plans jsonb not null default '[]' check (jsonb_typeof(plans) = 'array'),
  add column sort_order integer,
  add constraint habits_owner_key unique (id, user_id);

-- Validate existing ownership as part of the transaction. Stop on a mismatch.
alter table public.completions add constraint completions_owner_fkey
  foreign key (habit_id, user_id) references public.habits(id,user_id) on delete cascade;
create index completions_owner_page on public.completions(user_id,id);
create index habits_owner_page on public.habits(user_id,id);

-- Legacy clients treat any row in completions as a success.
create table public.habit_exceptions (
  id bigint generated always as identity primary key,
  habit_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  date_key text not null,
  status text not null check (status in ('partial','missed')),
  reason text check (length(reason) <= 100),
  unique (habit_id,date_key),
  foreign key (habit_id,user_id) references public.habits(id,user_id) on delete cascade
);
create index exceptions_owner_page on public.habit_exceptions(user_id,id);
alter table public.habit_exceptions enable row level security;
create policy own_exceptions on public.habit_exceptions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select,insert,update,delete on public.habit_exceptions to authenticated;
revoke all on public.habit_exceptions from anon;

-- A completion from a legacy client supersedes a partial/missed entry.
create function public.habit_complete() returns trigger language plpgsql
security invoker set search_path = '' as $$
begin
  delete from public.habit_exceptions where user_id = new.user_id
    and habit_id = new.habit_id and date_key = new.date_key;
  return new;
end $$;
create trigger clear_exception after insert on public.completions
  for each row execute function public.habit_complete();

-- Compare each edit with the row the device actually saw. All changes in a batch
-- succeed together. This runs with caller permissions and the original RLS rules.
create function public.apply_habit_changes(owner_id uuid, changes jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  c jsonb;
  prev jsonb;
  desired jsonb;
  actual jsonb;
  hid text;
  day_key text;
begin
  if auth.uid() is null or owner_id is distinct from auth.uid() then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
  for c in select value from jsonb_array_elements(changes) loop
    hid := c->>'id';
    prev := c->'before';
    desired := c->'after';
    if c->>'kind' = 'habit' then
      select jsonb_build_object('id',id,'name',name,'emoji',emoji,'color',color,
        'plans',plans,'rank',sort_order) into actual
        from public.habits where user_id=owner_id and id=hid for update;
      if prev <> 'null' then prev := prev - 'createdAt' - 'createdOn'; end if;
      if desired <> 'null' then desired := desired - 'createdAt' - 'createdOn'; end if;
      if coalesce(actual,'null') = desired then continue; end if;
      if coalesce(actual,'null') <> prev then raise exception 'Habit conflict'; end if;
      if desired = 'null' then
        delete from public.habits where user_id=owner_id and id=hid;
      elsif actual is null then
        insert into public.habits(id,user_id,name,emoji,color,created_at,created_on,plans,sort_order)
        values (hid,owner_id,desired->>'name',desired->>'emoji',desired->>'color',
          (c->'after'->>'createdAt')::timestamptz,(c->'after'->>'createdOn')::date,
          desired->'plans',(desired->>'rank')::integer);
      else
        update public.habits set name=desired->>'name',emoji=desired->>'emoji',
          color=desired->>'color',plans=desired->'plans',sort_order=(desired->>'rank')::integer,
          created_on=coalesce(created_on,(c->'after'->>'createdOn')::date)
          where id=hid and user_id=owner_id;
      end if;
    elsif c->>'kind' = 'entry' then
      day_key := c->>'day';
      if not exists(select 1 from public.habits where id=hid and user_id=owner_id)
        then raise exception 'Habit unavailable'; end if;
      select jsonb_strip_nulls(jsonb_build_object('status',status,'reason',reason))
        into actual from public.habit_exceptions
        where user_id=owner_id and habit_id=hid and date_key=day_key for update;
      if exists(select 1 from public.completions where user_id=owner_id and habit_id=hid and date_key=day_key)
        then actual := 'true'; end if;
      if coalesce(actual,'null') = desired then continue; end if;
      if coalesce(actual,'null') <> prev then raise exception 'Check-in conflict'; end if;
      delete from public.completions where user_id=owner_id and habit_id=hid and date_key=day_key;
      delete from public.habit_exceptions where user_id=owner_id and habit_id=hid and date_key=day_key;
      if desired = 'true' then
        insert into public.completions(habit_id,user_id,date_key) values(hid,owner_id,day_key);
      elsif desired <> 'null' then
        insert into public.habit_exceptions(habit_id,user_id,date_key,status,reason)
          values(hid,owner_id,day_key,desired->>'status',desired->>'reason');
      end if;
    else raise exception 'Unexpected change type';
    end if;
  end loop;
end $$;
revoke execute on function public.apply_habit_changes(uuid,jsonb) from public, anon;
grant execute on function public.apply_habit_changes(uuid,jsonb) to authenticated;
commit;
