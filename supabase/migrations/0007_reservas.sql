-- 0007_reservas.sql · SAB-30 · Constraints y cupo de reservas
-- Evita sobreventa y reservas duplicadas desde la base de datos.
-- Requiere 0001_init.sql, 0002_rls.sql y 0003_roles.sql.
-- Re-ejecutable: usa "if not exists", "create or replace" y "on conflict do nothing".
-- Reglas documentadas en docs/base-datos/reservas.md.
--
-- Códigos de error que lanza esta migración (campo "message" del error de Supabase).
-- lib/reservations/validate.ts los traduce a mensajes para el usuario:
--   reserva_fecha_pasada        la fecha y hora ya pasaron
--   reserva_fecha_lejana        supera el máximo de días de anticipación
--   reserva_dia_cerrado         el restaurante no abre ese día
--   reserva_fuera_de_horario    la hora no es una franja válida del día
--   reserva_personas_invalidas  personas fuera de 1, 2, 5, 10, 15, 20
--   reserva_sin_cupo            la franja no tiene cupo para esas personas
--   reserva_transicion_invalida cambio de estado no permitido
-- Las reservas duplicadas fallan con el código 23505 (unique_violation).

-- ============ 1. Configuración de reservas ============
-- Una sola fila (id = true). El admin puede ajustar los valores sin otra migración.
create table if not exists public.reservation_settings (
  id boolean primary key default true check (id),
  max_people_per_slot int not null default 40 check (max_people_per_slot > 0),
  slot_minutes int not null default 30 check (slot_minutes in (15, 30, 60)),
  last_slot_before_close_minutes int not null default 60
    check (last_slot_before_close_minutes >= 0),
  max_days_ahead int not null default 60 check (max_days_ahead > 0),
  timezone text not null default 'America/Bogota',
  updated_at timestamptz not null default now()
);

comment on table public.reservation_settings is
  'Configuración de reservas (una sola fila). Ver docs/base-datos/reservas.md.';
comment on column public.reservation_settings.max_people_per_slot is
  'Personas máximas sumadas por fecha y hora (reservas pendientes y confirmadas).';
comment on column public.reservation_settings.slot_minutes is
  'Cada cuántos minutos hay una franja, contando desde la hora de apertura.';
comment on column public.reservation_settings.last_slot_before_close_minutes is
  'La última franja es esta cantidad de minutos antes del cierre.';

insert into public.reservation_settings (id) values (true)
on conflict (id) do nothing;

alter table public.reservation_settings enable row level security;

drop policy if exists reservation_settings_select on public.reservation_settings;
create policy reservation_settings_select on public.reservation_settings
  for select to anon, authenticated using (true);

drop policy if exists reservation_settings_update on public.reservation_settings;
create policy reservation_settings_update on public.reservation_settings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============ 2. Horario base ============
-- schedule estaba vacío. RF-09: domingos cerrados.
-- Si el horario ya fue cargado, no se sobrescribe.
insert into public.schedule (day_of_week, open_time, close_time, closed) values
  (0, null,    null,    true),   -- domingo
  (1, '12:00', '22:00', false),  -- lunes
  (2, '12:00', '22:00', false),
  (3, '12:00', '22:00', false),
  (4, '12:00', '22:00', false),
  (5, '12:00', '22:00', false),
  (6, '12:00', '22:00', false)   -- sábado
on conflict (day_of_week) do nothing;

-- El cálculo de franjas asume que el cierre es después de la apertura el mismo día.
alter table public.schedule drop constraint if exists schedule_order_chk;
alter table public.schedule add constraint schedule_order_chk
  check (closed or close_time > open_time);

-- ============ 3. Estados y valores permitidos ============
-- Estados (ya definidos en 0001): pendiente, confirmada, cancelada.
-- "Activa" = pendiente o confirmada. Solo las activas ocupan cupo.
comment on column public.reservations.status is
  'pendiente -> confirmada | cancelada; confirmada -> cancelada; cancelada es final.';

-- RF-08: solo las opciones del negocio. "not valid" no revisa filas viejas,
-- pero sí aplica a toda inserción y actualización nueva.
alter table public.reservations drop constraint if exists reservations_people_options_chk;
alter table public.reservations add constraint reservations_people_options_chk
  check (people in (1, 2, 5, 10, 15, 20)) not valid;

-- Un invitado debe dejar nombre y teléfono no vacíos.
alter table public.reservations drop constraint if exists reservations_guest_fields_chk;
alter table public.reservations add constraint reservations_guest_fields_chk
  check (
    user_id is not null
    or (length(btrim(guest_name)) >= 3
        and length(regexp_replace(guest_phone, '\D', '', 'g')) between 7 and 15)
  ) not valid;

-- ============ 4. Sin reservas activas duplicadas ============
-- Un usuario no puede tener dos reservas activas en la misma fecha y hora.
create unique index if not exists reservations_user_slot_uniq
  on public.reservations (user_id, reserved_date, reserved_time)
  where user_id is not null and status in ('pendiente', 'confirmada');

-- Lo mismo para invitados, identificados por su teléfono (solo dígitos).
create unique index if not exists reservations_guest_slot_uniq
  on public.reservations (
    (regexp_replace(guest_phone, '\D', '', 'g')), reserved_date, reserved_time
  )
  where user_id is null and status in ('pendiente', 'confirmada');

-- ============ 5. Reglas de fecha, horario, cupo y estados ============
-- security definer: debe sumar las reservas de todos los usuarios aunque RLS
-- solo deje ver las propias.
create or replace function public.reservations_enforce_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg     public.reservation_settings;
  dia     public.schedule;
  ahora   timestamp;
  ultima  time;
  usadas  int;
begin
  -- Transiciones de estado
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if old.status = 'cancelada'
       or (old.status = 'confirmada' and new.status = 'pendiente') then
      raise exception using
        errcode = 'P0001',
        message = 'reserva_transicion_invalida',
        detail  = format('No se puede pasar de %s a %s.', old.status, new.status);
    end if;
  end if;

  -- Una reserva cancelada no ocupa cupo: no hay nada más que validar.
  if new.status = 'cancelada' then
    return new;
  end if;

  -- Confirmar sin cambiar fecha, hora ni personas no vuelve a validar el cupo.
  if tg_op = 'UPDATE'
     and new.reserved_date = old.reserved_date
     and new.reserved_time = old.reserved_time
     and new.people = old.people then
    return new;
  end if;

  if new.people not in (1, 2, 5, 10, 15, 20) then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_personas_invalidas',
      detail  = 'Las opciones son 1, 2, 5, 10, 15 o 20 personas.';
  end if;

  select * into cfg from public.reservation_settings where id;
  if not found then
    cfg := row(true, 40, 30, 60, 60, 'America/Bogota', now())::public.reservation_settings;
  end if;

  ahora := now() at time zone cfg.timezone;

  if new.reserved_date + new.reserved_time <= ahora then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_fecha_pasada',
      detail  = 'La fecha y hora de la reserva ya pasaron.';
  end if;

  if new.reserved_date > ahora::date + cfg.max_days_ahead then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_fecha_lejana',
      detail  = format('Solo se reserva con hasta %s días de anticipación.', cfg.max_days_ahead);
  end if;

  select * into dia from public.schedule
  where day_of_week = extract(dow from new.reserved_date);

  if not found or dia.closed then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_dia_cerrado',
      detail  = 'El restaurante no abre ese día.';
  end if;

  ultima := dia.close_time - make_interval(mins => cfg.last_slot_before_close_minutes);

  if new.reserved_time < dia.open_time
     or new.reserved_time > ultima
     or (extract(epoch from new.reserved_time - dia.open_time)::int
         % (cfg.slot_minutes * 60)) <> 0 then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_fuera_de_horario',
      detail  = format('Las franjas van de %s a %s cada %s minutos.',
                       to_char(dia.open_time, 'HH24:MI'),
                       to_char(ultima, 'HH24:MI'),
                       cfg.slot_minutes);
  end if;

  -- Cupo. El candado serializa las inserciones de la MISMA franja: si dos
  -- llegan a la vez, la segunda espera a que la primera termine y ya la cuenta.
  -- Franjas distintas no se bloquean entre sí.
  perform pg_advisory_xact_lock(
    hashtext('reservations_slot'),
    hashtext(new.reserved_date::text || ' ' || new.reserved_time::text)
  );

  select coalesce(sum(r.people), 0) into usadas
  from public.reservations r
  where r.reserved_date = new.reserved_date
    and r.reserved_time = new.reserved_time
    and r.status in ('pendiente', 'confirmada')
    and r.id is distinct from new.id;

  if usadas + new.people > cfg.max_people_per_slot then
    raise exception using
      errcode = 'P0001',
      message = 'reserva_sin_cupo',
      detail  = format('Quedan %s lugares en esa franja.',
                       greatest(cfg.max_people_per_slot - usadas, 0));
  end if;

  return new;
end;
$$;

drop trigger if exists reservations_enforce_rules on public.reservations;
create trigger reservations_enforce_rules
  before insert or update of reserved_date, reserved_time, people, status
  on public.reservations
  for each row execute function public.reservations_enforce_rules();

-- ============ 6. Disponibilidad por fecha ============
-- Franjas válidas de un día con su cupo restante. Lectura pública: no expone
-- datos personales, solo totales. Lo usa lib/reservations/validate.ts.
create or replace function public.reservation_availability(p_date date)
returns table (
  slot_time     time,
  people_booked int,
  capacity      int,
  remaining     int
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  cfg    public.reservation_settings;
  dia    public.schedule;
  ahora  timestamp;
  ultima time;
begin
  select * into cfg from public.reservation_settings where id;
  if not found then
    cfg := row(true, 40, 30, 60, 60, 'America/Bogota', now())::public.reservation_settings;
  end if;

  ahora := now() at time zone cfg.timezone;

  if p_date is null
     or p_date < ahora::date
     or p_date > ahora::date + cfg.max_days_ahead then
    return;
  end if;

  select * into dia from public.schedule where day_of_week = extract(dow from p_date);
  if not found or dia.closed then
    return;
  end if;

  ultima := dia.close_time - make_interval(mins => cfg.last_slot_before_close_minutes);

  return query
  with franjas as (
    select (dia.open_time + make_interval(mins => n * cfg.slot_minutes))::time as t
    from generate_series(
      0,
      (extract(epoch from ultima - dia.open_time)::int / 60) / cfg.slot_minutes
    ) as n
  )
  select
    f.t,
    coalesce(sum(r.people), 0)::int,
    cfg.max_people_per_slot,
    greatest(cfg.max_people_per_slot - coalesce(sum(r.people), 0)::int, 0)
  from franjas f
  left join public.reservations r
    on r.reserved_date = p_date
   and r.reserved_time = f.t
   and r.status in ('pendiente', 'confirmada')
  where p_date + f.t > ahora
  group by f.t
  order by f.t;
end;
$$;

revoke all on function public.reservation_availability(date) from public;
grant execute on function public.reservation_availability(date) to anon, authenticated;

-- La funcion de trigger no se expone por la API (/rest/v1/rpc). El trigger sigue funcionando sin este permiso.
revoke execute on function public.reservations_enforce_rules() from public, anon, authenticated;
