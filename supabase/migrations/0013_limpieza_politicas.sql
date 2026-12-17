-- 0013_limpieza_politicas.sql - Limpieza de políticas RLS heredadas (prueba integral del 16 dic 2026)
-- Re-ejecutable.
--
-- Contexto: en la base de producción quedaron, además de las políticas de 0002, unas
-- políticas antiguas creadas a mano antes de 0002 (nombres en español: *_admin_total,
-- *_lectura_publica, perfil_*, reservas_*, etc.). No están en ninguna migración del repo.
-- En RLS permisivo se suman con OR, así que:
--   * categorias_lectura_publica (using true) dejaba ver categorías desactivadas a cualquiera.
--   * reservas_insert (to public) dejaba insertar reservas de invitado directo por la API
--     pública, saltándose el servidor (las reservas de invitado las crea el servidor con
--     service_role, que no necesita política).
--   * contacto_insert exigía sesión y se sumaba a contact_insert.
--   * Duplicaban el trabajo de RLS en cada consulta (advertencia multiple_permissive_policies)
--     y varias usaban auth.uid() sin (select ...) (advertencia auth_rls_initplan).
-- Se eliminan; quedan solo las políticas definidas en 0002 y siguientes.

-- categories: quedan categories_select (activas o admin) y categories_admin.
drop policy if exists categorias_admin_total on public.categories;
drop policy if exists categorias_lectura_publica on public.categories;

-- contact_messages: quedan contact_insert (0012), contact_messages_admin_select/update (0010)
-- y contact_delete (0002).
drop policy if exists contacto_admin_total on public.contact_messages;
drop policy if exists contacto_insert on public.contact_messages;

-- dishes: quedan dishes_select y dishes_admin.
drop policy if exists platos_admin_total on public.dishes;
drop policy if exists platos_lectura_publica on public.dishes;

-- posts: quedan posts_select y posts_admin.
drop policy if exists posts_admin_total on public.posts;
drop policy if exists posts_lectura on public.posts;

-- profiles: quedan profiles_select/insert/update/delete.
drop policy if exists perfil_delete_admin on public.profiles;
drop policy if exists perfil_insert on public.profiles;
drop policy if exists perfil_select on public.profiles;
drop policy if exists perfil_update on public.profiles;

-- reservations: quedan reservations_select/insert/update_admin/cancel_own/delete.
drop policy if exists reservas_delete_admin on public.reservations;
drop policy if exists reservas_insert on public.reservations;
drop policy if exists reservas_select on public.reservations;
drop policy if exists reservas_update_admin on public.reservations;

-- schedule: quedan schedule_select y schedule_admin.
drop policy if exists horarios_admin_total on public.schedule;
drop policy if exists horarios_lectura_publica on public.schedule;

-- testimonials: quedan testimonials_select y testimonials_admin.
drop policy if exists testimonios_admin_total on public.testimonials;
drop policy if exists testimonios_lectura on public.testimonials;

-- handle_new_user() solo la usa el trigger on_auth_user_created; nadie debe llamarla por
-- /rest/v1/rpc. El trigger sigue funcionando sin el permiso EXECUTE de anon/authenticated.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
