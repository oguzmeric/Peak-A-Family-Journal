-- Peak — 'memories' bucket storage policies
-- Dosya yolu kuralı: <family_id>/<child_id>/<memory_id>/<filename>
-- Böylece path'in ilk segmentinden family_id'yi çekip RLS yapabiliyoruz.

-- SELECT: sadece ailenin üyesi fotoğrafları görebilir
drop policy if exists "memories_select" on storage.objects;
create policy "memories_select"
on storage.objects for select
to authenticated
using (
  bucket_id = 'memories'
  and public.is_family_member((storage.foldername(name))[1]::uuid)
);

-- INSERT: sadece ailenin üyesi yükleyebilir
drop policy if exists "memories_insert" on storage.objects;
create policy "memories_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'memories'
  and public.is_family_member((storage.foldername(name))[1]::uuid)
);

-- UPDATE: sadece ailenin üyesi
drop policy if exists "memories_update" on storage.objects;
create policy "memories_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'memories'
  and public.is_family_member((storage.foldername(name))[1]::uuid)
);

-- DELETE: sadece yükleyen kişi
drop policy if exists "memories_delete" on storage.objects;
create policy "memories_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'memories'
  and owner = auth.uid()
);
