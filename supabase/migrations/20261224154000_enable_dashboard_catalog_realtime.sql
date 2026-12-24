do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'study_materials'
  ) then
    alter publication supabase_realtime add table public.study_materials;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'past_papers'
  ) then
    alter publication supabase_realtime add table public.past_papers;
  end if;
end $$;
