create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_class smallint check (preferred_class is null or preferred_class in (9,10,11,12)),
  preferred_board text not null default '',
  preferred_subjects text[] not null default '{}',
  academic_preferences text not null default '',
  theme text not null default 'system' check (theme in ('dark','light','system')),
  language text not null default 'English',
  timezone text not null default 'UTC',
  date_format text not null default 'DD/MM/YYYY',
  study_reminders_enabled boolean not null default true,
  task_reminders_enabled boolean not null default true,
  exam_reminders_enabled boolean not null default true,
  goal_reminders_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

revoke all privileges on table public.user_preferences from anon, authenticated;
grant select, insert, update on table public.user_preferences to authenticated;

drop policy if exists user_preferences_read_self on public.user_preferences;
create policy user_preferences_read_self
on public.user_preferences for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists user_preferences_insert_self on public.user_preferences;
create policy user_preferences_insert_self
on public.user_preferences for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists user_preferences_update_self on public.user_preferences;
create policy user_preferences_update_self
on public.user_preferences for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create or replace function public.set_user_preferences_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists user_preferences_updated_at on public.user_preferences;
create trigger user_preferences_updated_at
before update on public.user_preferences
for each row execute function public.set_user_preferences_updated_at();

create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','reviewed','completed','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.account_deletion_requests enable row level security;
revoke all privileges on table public.account_deletion_requests from anon, authenticated;
grant select, insert on table public.account_deletion_requests to authenticated;

drop policy if exists account_deletion_requests_read_self on public.account_deletion_requests;
create policy account_deletion_requests_read_self
on public.account_deletion_requests for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists account_deletion_requests_insert_self on public.account_deletion_requests;
create policy account_deletion_requests_insert_self
on public.account_deletion_requests for insert to authenticated
with check (user_id = (select auth.uid()));

notify pgrst, 'reload schema';
