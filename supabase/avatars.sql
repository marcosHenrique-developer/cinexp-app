-- Bucket público de fotos de perfil. O arquivo fica no Storage.
-- A URL pública é gravada em profiles.avatar_url no banco da API.
-- Rode este script uma vez no SQL Editor do Supabase.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Avatares são públicos para leitura" on storage.objects;
drop policy if exists "Cada pessoa envia o próprio avatar" on storage.objects;
drop policy if exists "Cada pessoa substitui o próprio avatar" on storage.objects;
drop policy if exists "Cada pessoa apaga o próprio avatar" on storage.objects;

create policy "Avatares são públicos para leitura"
on storage.objects
for select
to public
using (bucket_id = 'avatars');

create policy "Cada pessoa envia o próprio avatar"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Cada pessoa substitui o próprio avatar"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Cada pessoa apaga o próprio avatar"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
