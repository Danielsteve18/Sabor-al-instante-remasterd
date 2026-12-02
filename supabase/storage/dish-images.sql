-- supabase/storage/dish-images.sql · SAB-27 · Bucket de imágenes de platos
-- Re-ejecutable. Lectura pública (bucket público); subir, cambiar y borrar: solo admin.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dish-images', 'dish-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do update
                            set public = excluded.public,
                            file_size_limit = excluded.file_size_limit,
                            allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists dish_images_admin_insert on storage.objects;
create policy dish_images_admin_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'dish-images'
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

drop policy if exists dish_images_admin_update on storage.objects;
create policy dish_images_admin_update on storage.objects
  for update to authenticated
                                  using (
                                  bucket_id = 'dish-images'
                                  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
                                  )
      with check (bucket_id = 'dish-images');

drop policy if exists dish_images_admin_delete on storage.objects;
create policy dish_images_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'dish-images'
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

