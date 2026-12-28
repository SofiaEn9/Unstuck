-- Private progress history: check-ins and toolkit practice.

-- 1. Saving is off until the user turns it on. Turning it off keeps past entries.
alter table public.profiles add column save_progress boolean not null default false;
grant update (save_progress) on table public.profiles to authenticated;

-- 2. occurred_on is the user's local date, so it may differ from UTC by a day.
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  headspace text not null check (headspace in ('steady', 'scattered', 'tense', 'low', 'restless')),
  situation_id text references public.toolkits(id) on delete set null,
  recommended_id text references public.toolkits(id) on delete set null,
  minutes integer not null check (minutes in (2, 5, 10)),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  check (occurred_on - (created_at at time zone 'UTC')::date between -1 and 1)
);
create index check_ins_user_date_idx on public.check_ins (user_id, occurred_on desc);
create index check_ins_situation_idx on public.check_ins (situation_id);
create index check_ins_recommended_idx on public.check_ins (recommended_id);

-- A finished exercise, or a toolkit used in a real work situation.
-- helped stays empty until the user answers "Did this help?".
create table public.practice_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  toolkit_id text references public.toolkits(id) on delete set null,
  kind text not null check (kind in ('exercise', 'at_work')),
  helped text check (helped in ('yes', 'a_little', 'not_today')),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  check (occurred_on - (created_at at time zone 'UTC')::date between -1 and 1)
);
create index practice_entries_user_date_idx on public.practice_entries (user_id, occurred_on desc);
create index practice_entries_toolkit_idx on public.practice_entries (toolkit_id);

-- 3. The server's secret key is also denied, so admin pages cannot read this history.
alter table public.check_ins enable row level security;
alter table public.practice_entries enable row level security;
revoke all on table public.check_ins, public.practice_entries from public, anon, authenticated, service_role;
grant select, delete on table public.check_ins, public.practice_entries to authenticated;
grant insert (headspace, situation_id, recommended_id, minutes, occurred_on) on table public.check_ins to authenticated;
grant insert (toolkit_id, kind, helped, occurred_on) on table public.practice_entries to authenticated;
grant update (helped) on table public.practice_entries to authenticated;

-- 4. Users reach only their own entries, and can add to them only while saving is on.
create policy "Users can read their own check-ins" on public.check_ins
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can delete their own check-ins" on public.check_ins
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Users can save check-ins when saving is on" on public.check_ins
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and situation_id is not null and recommended_id is not null
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.save_progress)
  );

create policy "Users can read their own practice" on public.practice_entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can delete their own practice" on public.practice_entries
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Users can save practice when saving is on" on public.practice_entries
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and toolkit_id is not null
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.save_progress)
  );
create policy "Users can rate their own practice when saving is on" on public.practice_entries
  for update to authenticated using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.save_progress)
  );
