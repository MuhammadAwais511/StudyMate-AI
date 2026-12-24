create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  username text not null check (char_length(btrim(username)) between 3 and 30),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
  class_level text not null default '' check (class_level in ('', '9', '10', '11', '12')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username)
);

alter table public.profiles
  add column if not exists email text not null default '';

update public.profiles profiles
set email = coalesce(users.email, '')
from auth.users users
where profiles.id = users.id
  and (profiles.email is null or profiles.email = '');

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_username text;
  candidate text;
  suffix integer := 0;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(coalesce(new.email, 'student'), '@', 1)), '[^a-zA-Z0-9_.-]', '', 'g'));
  if char_length(base_username) < 3 then
    base_username := 'student';
  end if;
  base_username := left(base_username, 30);
  candidate := base_username;
  while exists (select 1 from public.profiles where username = candidate and id <> new.id) loop
    suffix := suffix + 1;
    candidate := left(base_username, 24) || '-' || suffix;
  end loop;

  insert into public.profiles (id, email, username, full_name, class_level)
  values (
    new.id,
    coalesce(new.email, ''),
    candidate,
    coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), 'Student'),
    coalesce(nullif(new.raw_user_meta_data->>'class', ''), '')
  )
  on conflict (id) do update set
    email = excluded.email,
    username = excluded.username,
    full_name = excluded.full_name,
    class_level = excluded.class_level,
    updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, email, username, full_name, class_level)
select
  users.id,
  coalesce(users.email, ''),
  left(
    lower(regexp_replace(coalesce(users.raw_user_meta_data->>'username', split_part(coalesce(users.email, 'student'), '@', 1)), '[^a-zA-Z0-9_.-]', '', 'g')),
    24
  ) || case when row_number() over (partition by lower(regexp_replace(coalesce(users.raw_user_meta_data->>'username', split_part(coalesce(users.email, 'student'), '@', 1)), '[^a-zA-Z0-9_.-]', '', 'g')) order by users.created_at) > 1
    then '-' || (row_number() over (partition by lower(regexp_replace(coalesce(users.raw_user_meta_data->>'username', split_part(coalesce(users.email, 'student'), '@', 1)), '[^a-zA-Z0-9_.-]', '', 'g')) order by users.created_at) - 1)::text
    else '' end,
  coalesce(nullif(btrim(users.raw_user_meta_data->>'full_name'), ''), 'Student'),
  coalesce(nullif(users.raw_user_meta_data->>'class', ''), '')
from auth.users users
on conflict (id) do update set
  email = excluded.email,
  full_name = excluded.full_name,
  class_level = excluded.class_level,
  updated_at = pg_catalog.now();

alter table public.profiles enable row level security;

revoke all privileges on table public.profiles from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists profiles_read_self on public.profiles;
create policy profiles_read_self
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

create or replace function public.set_profiles_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_profiles_updated_at();

notify pgrst, 'reload schema';
