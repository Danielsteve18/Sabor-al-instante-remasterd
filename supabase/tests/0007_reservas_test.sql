-- supabase/tests/0007_reservas_test.sql · SAB-30 · Pruebas de constraints y cupo
-- Cómo usarlo: pegar TODO en el SQL Editor de Supabase y ejecutar.
-- Corre dentro de una transacción y termina con ROLLBACK: no deja datos.
-- Resultado esperado: una tabla donde todas las filas dicen "OK".
-- La prueba de concurrencia real (dos sesiones a la vez) está en docs/base-datos/reservas.md.

begin;

-- Valores fijos para que la prueba no dependa de la configuración real.
update public.reservation_settings
set max_people_per_slot = 40, slot_minutes = 30,
    last_slot_before_close_minutes = 60, max_days_ahead = 60
where id;

update public.schedule set closed = true,  open_time = null,    close_time = null    where day_of_week = 0;
update public.schedule set closed = false, open_time = '12:00', close_time = '22:00' where day_of_week between 1 and 6;

create temp table resultados (n serial, prueba text, esperado text, obtenido text);

-- Ejecuta una sentencia y guarda qué código de error dio ('ok' si no falló).
create function pg_temp.probar(nombre text, esperado text, sentencia text)
returns void language plpgsql as $$
declare obtenido text;
begin
  begin
    execute sentencia;
    obtenido := 'ok';
  exception when others then
    obtenido := case when sqlstate = 'P0001' then sqlerrm else sqlstate end;
  end;
  insert into resultados (prueba, esperado, obtenido) values (nombre, esperado, obtenido);
end;
$$;

-- Próximo lunes (siempre abierto, siempre en el futuro) y próximo domingo.
create temp table fechas as
select
  (current_date + ((8 - extract(isodow from current_date)::int) % 7 + 7))::date as lunes,
  (current_date + ((7 - extract(isodow from current_date)::int) % 7 + 7))::date as domingo;

-- Usuarios de prueba (se borran con el rollback).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'prueba-a@sabor.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'prueba-b@sabor.test');

do $$
declare
  l date := (select lunes from fechas);
  d date := (select domingo from fechas);
  ins text := 'insert into public.reservations (user_id, guest_name, guest_phone, reserved_date, reserved_time, people) values ';
  ua text := '''00000000-0000-0000-0000-0000000000a1''';
  ub text := '''00000000-0000-0000-0000-0000000000b2''';
begin
  -- Válidas
  perform pg_temp.probar('Usuario reserva lunes 19:00 para 10', 'ok',
    ins || format('(%s, null, null, %L, ''19:00'', 10)', ua, l));
  perform pg_temp.probar('Invitado reserva lunes 19:00 para 20', 'ok',
    ins || format('(null, ''Ana Pérez'', ''300 123 4567'', %L, ''19:00'', 20)', l));
  perform pg_temp.probar('Última franja (21:00)', 'ok',
    ins || format('(%s, null, null, %L, ''21:00'', 2)', ub, l));

  -- Duplicados
  perform pg_temp.probar('Mismo usuario, misma franja', '23505',
    ins || format('(%s, null, null, %L, ''19:00'', 1)', ua, l));
  perform pg_temp.probar('Mismo invitado (teléfono con otro formato)', '23505',
    ins || format('(null, ''Ana P.'', ''3001234567'', %L, ''19:00'', 1)', l));

  -- Cupo: ya hay 30 de 40 en lunes 19:00
  perform pg_temp.probar('Sobrepasa el cupo (30 + 15 > 40)', 'reserva_sin_cupo',
    ins || format('(%s, null, null, %L, ''19:00'', 15)', ub, l));
  perform pg_temp.probar('Llena justo el cupo (30 + 10 = 40)', 'ok',
    ins || format('(%s, null, null, %L, ''19:00'', 10)', ub, l));
  perform pg_temp.probar('Franja llena, 1 persona más', 'reserva_sin_cupo',
    ins || format('(null, ''Luis Gómez'', ''3110000000'', %L, ''19:00'', 1)', l));

  -- Fecha y horario
  perform pg_temp.probar('Fecha pasada', 'reserva_fecha_pasada',
    ins || format('(%s, null, null, %L, ''19:00'', 2)', ua, current_date - 1));
  perform pg_temp.probar('Más de 60 días', 'reserva_fecha_lejana',
    ins || format('(%s, null, null, %L, ''19:00'', 2)', ua, l + 70));
  perform pg_temp.probar('Domingo cerrado', 'reserva_dia_cerrado',
    ins || format('(%s, null, null, %L, ''19:00'', 2)', ua, d));
  perform pg_temp.probar('Antes de abrir (11:30)', 'reserva_fuera_de_horario',
    ins || format('(%s, null, null, %L, ''11:30'', 2)', ua, l));
  perform pg_temp.probar('Después de la última franja (21:30)', 'reserva_fuera_de_horario',
    ins || format('(%s, null, null, %L, ''21:30'', 2)', ua, l));
  perform pg_temp.probar('Hora fuera de la cuadrícula (19:15)', 'reserva_fuera_de_horario',
    ins || format('(%s, null, null, %L, ''19:15'', 2)', ua, l));

  -- Datos
  perform pg_temp.probar('Personas no permitidas (3)', 'reserva_personas_invalidas',
    ins || format('(%s, null, null, %L, ''20:00'', 3)', ua, l));
  perform pg_temp.probar('Invitado sin teléfono', '23514',
    ins || format('(null, ''Ana Pérez'', null, %L, ''20:00'', 2)', l));
  perform pg_temp.probar('Invitado con teléfono muy corto', '23514',
    ins || format('(null, ''Ana Pérez'', ''123'', %L, ''20:00'', 2)', l));

  -- Estados
  perform pg_temp.probar('Confirmar una pendiente', 'ok',
    format('update public.reservations set status = ''confirmada'' where user_id = %s and reserved_time = ''19:00''', ua));
  perform pg_temp.probar('Confirmada -> pendiente', 'reserva_transicion_invalida',
    format('update public.reservations set status = ''pendiente'' where user_id = %s and reserved_time = ''19:00''', ua));
  perform pg_temp.probar('Cancelar una confirmada', 'ok',
    format('update public.reservations set status = ''cancelada'' where user_id = %s and reserved_time = ''19:00''', ua));
  perform pg_temp.probar('Reactivar una cancelada', 'reserva_transicion_invalida',
    format('update public.reservations set status = ''pendiente'' where user_id = %s and reserved_time = ''19:00''', ua));
  perform pg_temp.probar('Tras cancelar, el usuario puede volver a reservar la franja', 'ok',
    ins || format('(%s, null, null, %L, ''19:00'', 10)', ua, l));
  perform pg_temp.probar('Mover una reserva a una franja llena', 'reserva_sin_cupo',
    format('update public.reservations set reserved_time = ''19:00'' where user_id = %s and reserved_time = ''21:00''', ub));
end;
$$;

-- Disponibilidad: lunes 19:00 debe tener 40 ocupados y 0 libres; 12:00 libre.
insert into resultados (prueba, esperado, obtenido)
select 'Disponibilidad 19:00 sin cupo', '40/0', people_booked || '/' || remaining
from public.reservation_availability((select lunes from fechas)) where slot_time = '19:00';
insert into resultados (prueba, esperado, obtenido)
select 'Disponibilidad: 19 franjas (12:00 a 21:00)', '19', count(*)::text
from public.reservation_availability((select lunes from fechas));
insert into resultados (prueba, esperado, obtenido)
select 'Disponibilidad domingo vacía', '0', count(*)::text
from public.reservation_availability((select domingo from fechas));

select n, prueba, esperado, obtenido,
       case when esperado = obtenido then 'OK' else 'FALLA' end as estado
from resultados order by n;

rollback;
