create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null
    check (char_length(btrim(title)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null
    references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 100000),
  created_at timestamptz not null default now()
);

create index if not exists ai_conversations_user_updated_idx
  on public.ai_conversations (user_id, updated_at desc);

create index if not exists ai_messages_conversation_created_idx
  on public.ai_messages (conversation_id, created_at);

create or replace function public.set_ai_conversation_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.ai_conversations
  set updated_at = pg_catalog.now()
  where id = new.conversation_id
    and user_id = auth.uid();
  return new;
end;
$$;

drop trigger if exists ai_messages_set_conversation_updated_at
  on public.ai_messages;

create trigger ai_messages_set_conversation_updated_at
after insert or update on public.ai_messages
for each row
execute function public.set_ai_conversation_updated_at();

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

revoke all privileges on table public.ai_conversations from anon, authenticated;
revoke all privileges on table public.ai_messages from anon, authenticated;

grant select, insert, update, delete on table public.ai_conversations to authenticated;
grant select, insert, update, delete on table public.ai_messages to authenticated;

drop policy if exists ai_conversations_owner_all
  on public.ai_conversations;

create policy ai_conversations_owner_all
on public.ai_conversations
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists ai_messages_owner_all
  on public.ai_messages;

create policy ai_messages_owner_all
on public.ai_messages
for all
to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.ai_conversations conversation
    where conversation.id = conversation_id
      and conversation.user_id = (select auth.uid())
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.ai_conversations conversation
    where conversation.id = conversation_id
      and conversation.user_id = (select auth.uid())
  )
);
