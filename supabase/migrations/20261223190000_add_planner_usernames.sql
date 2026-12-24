alter table public.study_sessions
  add column if not exists username text;

alter table public.study_tasks
  add column if not exists username text;

alter table public.study_goals
  add column if not exists username text;

update public.study_sessions sessions
set username = coalesce(
  (select profiles.username from public.profiles where profiles.id = sessions.user_id),
  split_part(coalesce((select users.email from auth.users users where users.id = sessions.user_id), 'student'), '@', 1),
  'student'
)
where sessions.username is null or btrim(sessions.username) = '';

update public.study_tasks tasks
set username = coalesce(
  (select profiles.username from public.profiles where profiles.id = tasks.user_id),
  split_part(coalesce((select users.email from auth.users users where users.id = tasks.user_id), 'student'), '@', 1),
  'student'
)
where tasks.username is null or btrim(tasks.username) = '';

update public.study_goals goals
set username = coalesce(
  (select profiles.username from public.profiles where profiles.id = goals.user_id),
  split_part(coalesce((select users.email from auth.users users where users.id = goals.user_id), 'student'), '@', 1),
  'student'
)
where goals.username is null or btrim(goals.username) = '';

alter table public.study_sessions
  alter column username set default 'student',
  alter column username set not null;

alter table public.study_tasks
  alter column username set default 'student',
  alter column username set not null;

alter table public.study_goals
  alter column username set default 'student',
  alter column username set not null;

notify pgrst, 'reload schema';
