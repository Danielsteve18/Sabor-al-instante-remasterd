-- 0012_auditoria_rls.sql - SAB-55 - Hallazgos de auditoria RLS/rendimiento
-- Re-ejecutable. Cierra accesos indebidos/desajustes detectados en la auditoria.
--
-- Hallazgo 1 (seguridad): la vista reservation_slot_usage (0001) se ejecutaba con
-- privilegios del owner (security_invoker=false por defecto en PG15), lo que permite
-- leer agregados de reservas saltandose RLS si anon/authenticated tienen SELECT.
-- La interfaz publica prevista es la funcion reservation_availability() (0007), que
-- ya expone solo conteos y tiene GRANT explicito. Se fuerza security_invoker y se
-- revoca acceso directo a la vista.
alter view public.reservation_slot_usage set (security_invoker = true);

revoke all on public.reservation_slot_usage from anon, authenticated;

-- Hallazgo 2 (higiene, sin impacto de seguridad): 0002 y 0010 definieron politicas
-- SELECT/UPDATE duplicadas para contact_messages. En RLS permisivo se combinan con OR,
-- por lo que no ampliaban acceso (ambas exigian is_admin()), pero se eliminan las
-- redundantes para dejar una sola politica por accion.
drop policy if exists contact_select on public.contact_messages;
drop policy if exists contact_update on public.contact_messages;

-- Hallazgo 3 (flujo publico bloqueado): contact_insert (0002) limitaba a authenticated,
-- pero el formulario /contacto es publico y el servidor inserta con cliente anon (sin
-- sesion). Esto hacia fallar el guardado por RLS para visitantes anonimos.
-- Se permite INSERT a anon+authenticated; no se otorga SELECT (los mensajes solo los
-- lee admin via contact_messages_admin_select de 0010).
drop policy if exists contact_insert on public.contact_messages;
create policy contact_insert on public.contact_messages
  for insert to anon, authenticated
  with check (true);
