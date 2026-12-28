-- Toolkits and phrases a logged-in user has saved, so they follow the account.
create table public.saved_items (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  toolkit_id text not null references public.toolkits(id) on delete cascade,
  kind text not null check (kind in ('toolkit', 'phrase')),
  created_at timestamptz not null default now(),
  primary key (user_id, toolkit_id, kind)
);
create index saved_items_toolkit_idx on public.saved_items (toolkit_id);

-- Users reach only their own items. The server's secret key has no access.
alter table public.saved_items enable row level security;
revoke all on table public.saved_items from public, anon, authenticated, service_role;
grant select, delete on table public.saved_items to authenticated;
grant insert (toolkit_id, kind) on table public.saved_items to authenticated;

create policy "Users can read their own saved items" on public.saved_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can save items" on public.saved_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can remove their own saved items" on public.saved_items
  for delete to authenticated using ((select auth.uid()) = user_id);
