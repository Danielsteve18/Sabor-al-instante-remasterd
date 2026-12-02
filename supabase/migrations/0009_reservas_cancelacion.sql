-- 0009_reservas_cancelacion.sql · SAB-33 · Cancelación con tiempo mínimo
-- El dueño solo cancela reservas PENDIENTES y con más de 2 horas de anticipación (hora de Colombia).
-- Se elimina reservas_cancelar_propia, sobra del repo anterior: las políticas se combinan
-- con OR y dejaría cancelar sin respetar el tiempo mínimo.
drop policy if exists reservas_cancelar_propia on public.reservations;

drop policy if exists reservations_cancel_own on public.reservations;
create policy reservations_cancel_own on public.reservations
  for update to authenticated
                           using (
                           user_id = (select auth.uid())
                           and status = 'pendiente'
                           and (reserved_date + reserved_time) - interval '2 hours' > (now() at time zone 'America/Bogota')
                           )
      with check (user_id = (select auth.uid()) and status = 'cancelada');
