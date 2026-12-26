create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null,
  review jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists quiz_sessions_user_expires_idx
  on public.quiz_sessions (user_id, expires_at);

alter table public.quiz_sessions enable row level security;

revoke all privileges on table public.quiz_sessions from anon, authenticated;
grant select, insert, delete on table public.quiz_sessions to authenticated;

drop policy if exists quiz_sessions_owner_all
  on public.quiz_sessions;

create policy quiz_sessions_owner_all
on public.quiz_sessions
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
