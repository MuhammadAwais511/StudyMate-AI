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
  name = excluded.name,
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
