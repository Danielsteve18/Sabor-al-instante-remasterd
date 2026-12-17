-- 0014_permisos_staff.sql - SAB-63 · Darle funciones al rol staff en el panel
-- Re-ejecutable.
--
-- Hasta ahora todas las políticas exigían is_admin(), así que una cuenta staff no podía
-- hacer nada. Desde aquí, staff (y admin, porque is_staff() incluye a admin) gestiona:
--   * platos, categorías e imágenes de platos
--   * ofertas del día
--   * reservas (ver y cambiar estado) y los nombres de quien reserva
--   * mensajes de contacto (ver y marcar como atendidos)
--   * blog y testimonios
-- Quedan solo para admin:
--   * perfiles: editar y borrar, y asignar roles (set_user_role)
--   * configuración de reservas (reservation_settings) y horarios (schedule)
--   * borrar reservas y mensajes de contacto

-- Catálogo
alter policy categories_admin on public.categories
  using (public.is_staff()) with check (public.is_staff());
alter policy categories_select on public.categories
  using (active = true or public.is_staff());

alter policy dishes_admin on public.dishes
  using (public.is_staff()) with check (public.is_staff());

alter policy daily_offers_admin on public.daily_offers
  using (public.is_staff()) with check (public.is_staff());
alter policy daily_offers_select on public.daily_offers
  using (
    (active and offer_date = (now() at time zone 'America/Bogota')::date)
    or public.is_staff()
  );

-- Operación
alter policy reservations_select on public.reservations
  using (user_id = (select auth.uid()) or public.is_staff());
alter policy reservations_update_admin on public.reservations
  using (public.is_staff()) with check (public.is_staff());

alter policy contact_messages_admin_select on public.contact_messages
  using (public.is_staff());
alter policy contact_messages_admin_update on public.contact_messages
  using (public.is_staff()) with check (public.is_staff());

-- Staff ve los nombres de quien reserva. Editar perfiles sigue siendo solo de admin
-- (profiles_update) y los roles solo los cambia set_user_role, que exige is_admin().
alter policy profiles_select on public.profiles
  using (id = (select auth.uid()) or public.is_staff());

-- Contenido
alter policy posts_admin on public.posts
  using (public.is_staff()) with check (public.is_staff());
alter policy posts_select on public.posts
  using (published = true or public.is_staff());

alter policy testimonials_admin on public.testimonials
  using (public.is_staff()) with check (public.is_staff());
alter policy testimonials_select on public.testimonials
  using (approved = true or user_id = (select auth.uid()) or public.is_staff());

-- Imágenes de platos (bucket dish-images). Ver también supabase/storage/dish-images.sql.
drop policy if exists dish_images_admin_insert on storage.objects;
create policy dish_images_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'dish-images' and public.is_staff());

drop policy if exists dish_images_admin_update on storage.objects;
create policy dish_images_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'dish-images' and public.is_staff())
  with check (bucket_id = 'dish-images');

drop policy if exists dish_images_admin_delete on storage.objects;
create policy dish_images_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'dish-images' and public.is_staff());
