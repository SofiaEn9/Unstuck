alter table public.profiles
  alter column id drop default,
  add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
