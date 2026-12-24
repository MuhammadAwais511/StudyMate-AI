create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null
    check (char_length(btrim(title)) between 1 and 200),
  description text not null default ''
    check (char_length(description) <= 3000),
  class_level smallint not null
    check (class_level in (9, 10, 11, 12)),
  subject text not null
    check (char_length(btrim(subject)) between 1 and 80),
  chapter_name text not null
    check (char_length(btrim(chapter_name)) between 1 and 160),
  file_path text not null unique
    check (char_length(btrim(file_path)) > 0),
  file_name text not null
    check (file_name ~* '\.pdf$'),
  file_size bigint not null
    check (file_size between 1 and 52428800),
  mime_type text not null default 'application/pdf'
    check (mime_type = 'application/pdf'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists study_materials_published_class_subject_created_idx
  on public.study_materials (class_level, subject, created_at desc)
  where is_published;

create index if not exists study_materials_published_created_idx
  on public.study_materials (created_at desc)
  where is_published;

create or replace function public.set_study_materials_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists study_materials_set_updated_at
  on public.study_materials;

create trigger study_materials_set_updated_at
before update on public.study_materials
for each row
execute function public.set_study_materials_updated_at();

alter table public.study_materials enable row level security;

revoke all privileges on table public.study_materials from anon, authenticated;
grant select on table public.study_materials to authenticated;

drop policy if exists study_materials_select_published
  on public.study_materials;

create policy study_materials_select_published
on public.study_materials
for select
to authenticated
using (is_published);

create or replace function public.search_study_materials(
  p_search text default null,
  p_class_level smallint default null,
  p_subject text default null,
  p_page integer default 1,
  p_page_size integer default 12
)
returns table (
  id uuid,
  title text,
  description text,
  class_level smallint,
  subject text,
  chapter_name text,
  file_name text,
  file_size bigint,
  created_at timestamptz,
  total_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with filtered as (
    select
      material.id,
      material.title,
      material.description,
      material.class_level,
      material.subject,
      material.chapter_name,
      material.file_name,
      material.file_size,
      material.created_at
    from public.study_materials as material
    where material.is_published
      and (
        p_class_level is null
        or material.class_level = p_class_level
      )
      and (
        p_subject is null
        or material.subject = p_subject
      )
      and (
        nullif(btrim(p_search), '') is null
        or strpos(
          lower(material.title),
          lower(btrim(p_search))
        ) > 0
        or strpos(
          lower(material.subject),
          lower(btrim(p_search))
        ) > 0
        or strpos(
          lower(material.chapter_name),
          lower(btrim(p_search))
        ) > 0
        or strpos(
          lower(material.description),
          lower(btrim(p_search))
        ) > 0
      )
  )
  select
    filtered.id,
    filtered.title,
    filtered.description,
    filtered.class_level,
    filtered.subject,
    filtered.chapter_name,
    filtered.file_name,
    filtered.file_size,
    filtered.created_at,
    count(*) over () as total_count
  from filtered
  order by filtered.created_at desc, filtered.id desc
  limit least(greatest(coalesce(p_page_size, 12), 1), 50)
  offset (
    least(greatest(coalesce(p_page, 1), 1), 100000) - 1
  ) * least(greatest(coalesce(p_page_size, 12), 1), 50);
$$;

revoke all privileges on function public.search_study_materials(
  text,
  smallint,
  text,
  integer,
  integer
) from public, anon;

grant execute on function public.search_study_materials(
  text,
  smallint,
  text,
  integer,
  integer
) to authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'study_materials',
  'study_materials',
  false,
  52428800,
  array['application/pdf']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists study_materials_read_published_objects
  on storage.objects;

create policy study_materials_read_published_objects
on storage.objects
for select
to authenticated
using (
  bucket_id = 'study_materials'
  and exists (
    select 1
    from public.study_materials as material
    where material.file_path = storage.objects.name
      and material.is_published
  )
);

drop policy if exists study_materials_block_insert
  on storage.objects;

create policy study_materials_block_insert
on storage.objects
as restrictive
for insert
to public
with check (bucket_id <> 'study_materials');

drop policy if exists study_materials_block_update
  on storage.objects;

create policy study_materials_block_update
on storage.objects
as restrictive
for update
to public
using (bucket_id <> 'study_materials')
with check (bucket_id <> 'study_materials');

drop policy if exists study_materials_block_delete
  on storage.objects;

create policy study_materials_block_delete
on storage.objects
as restrictive
for delete
to public
using (bucket_id <> 'study_materials');
