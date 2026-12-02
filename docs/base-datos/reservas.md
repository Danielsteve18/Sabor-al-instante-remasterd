# Reglas de reservas

Reglas que la base de datos aplica a cada reserva. Origen: `supabase/migrations/0007_reservas.sql` (SAB-30).
La validación previa en el servidor está en `lib/reservations/validate.ts` (SAB-31) y usa las mismas reglas.

## Resumen

| Regla | Dónde se aplica | Error |
|---|---|---|
| Personas: 1, 2, 5, 10, 15 o 20 (RF-08) | Trigger y check `reservations_people_options_chk` | `reserva_personas_invalidas` |
| La fecha y hora no pueden haber pasado | Trigger `reservations_enforce_rules` | `reserva_fecha_pasada` |
| Máximo 60 días de anticipación | Trigger | `reserva_fecha_lejana` |
| Domingos y días cerrados no se reserva (RF-09) | Trigger + tabla `schedule` | `reserva_dia_cerrado` |
| Solo franjas del horario del día | Trigger + tabla `schedule` | `reserva_fuera_de_horario` |
| Cupo máximo de personas por fecha y hora | Trigger con candado por franja | `reserva_sin_cupo` |
| Un usuario no repite franja con una reserva activa | Índice único `reservations_user_slot_uniq` | `23505` |
| Un invitado (mismo teléfono) no repite franja | Índice único `reservations_guest_slot_uniq` | `23505` |
| Invitado con nombre (3+ letras) y teléfono (7 a 15 dígitos) | Check `reservations_guest_fields_chk` | `23514` |
| Cambios de estado permitidos | Trigger | `reserva_transicion_invalida` |

El código aparece en el campo `message` del error que devuelve Supabase. El campo `details` trae el texto para el usuario (por ejemplo, "Quedan 6 lugares en esa franja.").

## Configuración

Tabla `reservation_settings`, con una sola fila. Cualquiera puede leerla y solo el admin puede editarla.

| Columna | Valor inicial | Significado |
|---|---|---|
| `max_people_per_slot` | 40 | Personas máximas sumadas en una misma fecha y hora |
| `slot_minutes` | 30 | Cada cuántos minutos hay una franja, desde la apertura |
| `last_slot_before_close_minutes` | 60 | La última franja es 60 min antes del cierre |
| `max_days_ahead` | 60 | Días máximos de anticipación |
| `timezone` | `America/Bogota` | Zona horaria para decidir qué ya pasó |

Para cambiar el cupo:

```sql
update public.reservation_settings set max_people_per_slot = 50 where id;
```

## Horario

La migración carga un horario base solo si `schedule` estaba vacío:

| Día | Horario | Franjas |
|---|---|---|
| Lunes a sábado | 12:00 a 22:00 | 12:00, 12:30, …, 21:00 (19 franjas) |
| Domingo | Cerrado | — |

Si el restaurante tiene otro horario, se edita la tabla `schedule`. No hace falta otra migración. El cierre debe ser después de la apertura el mismo día (check `schedule_order_chk`).

## Estados

```mermaid
stateDiagram-v2
  [*] --> pendiente
  pendiente --> confirmada
  pendiente --> cancelada
  confirmada --> cancelada
  cancelada --> [*]
```

- Una reserva **activa** es `pendiente` o `confirmada`. Solo las activas ocupan cupo y cuentan para los duplicados.
- `cancelada` es final: no se reactiva. Para volver a reservar se crea otra reserva.
- Confirmar o cancelar no vuelve a validar fecha ni cupo. Cambiar fecha, hora o personas sí.

## Cupo y concurrencia

Antes de guardar, el trigger toma un candado (`pg_advisory_xact_lock`) por fecha y hora, y luego suma las personas activas de esa franja.
Si dos reservas de la misma franja llegan al mismo tiempo, la segunda espera a que la primera termine y ya la cuenta. Las franjas distintas no se bloquean entre sí.

La función es `security definer` para que la suma vea las reservas de todos los usuarios, aunque RLS solo le muestre a cada uno las suyas.

## Disponibilidad

`reservation_availability(p_date date)` devuelve las franjas válidas de un día con su cupo:

| Columna | Descripción |
|---|---|
| `slot_time` | Hora de la franja |
| `people_booked` | Personas en reservas activas |
| `capacity` | Cupo de la franja |
| `remaining` | Lugares libres |

Devuelve cero filas si el día está cerrado, ya pasó o supera los días de anticipación. Del día de hoy solo devuelve las franjas que aún no pasaron. La pueden llamar `anon` y `authenticated`. No expone datos personales.

```ts
const { data } = await supabase.rpc("reservation_availability", { p_date: "2026-12-07" });
```

## Pruebas

### Inserciones válidas e inválidas

`supabase/tests/0007_reservas_test.sql` tiene 26 casos. Se pega completo en el SQL Editor y se ejecuta. Corre dentro de una transacción con `rollback`, así que no deja datos. Todas las filas deben decir `OK`.

### Inserciones concurrentes

Prueba automática en Postgres 16 local: 20 sesiones de usuarios distintos, con rol `authenticated` y RLS activo, reservan 5 personas cada una en la misma franja al mismo tiempo. El cupo es 40.

| Versión | Reservas guardadas | Personas | Resultado |
|---|---|---|---|
| Sin candado | 20 | 100 | Sobreventa |
| Con candado (`0007`) | 8 | 40 | Correcto. Las otras 12 fallan con `reserva_sin_cupo` |

Prueba manual en Supabase, con dos pestañas del SQL Editor:

1. Dejar el cupo en 10: `update public.reservation_settings set max_people_per_slot = 10 where id;`
2. En la pestaña A, cambiar la fecha por un lunes futuro y ejecutar:

   ```sql
   begin;
   insert into public.reservations (guest_name, guest_phone, reserved_date, reserved_time, people)
   values ('Prueba A', '3000000001', '2026-12-07', '19:00', 10);
   select pg_sleep(15);
   commit;
   ```

3. En los 15 segundos siguientes, en la pestaña B ejecutar:

   ```sql
   insert into public.reservations (guest_name, guest_phone, reserved_date, reserved_time, people)
   values ('Prueba B', '3000000002', '2026-12-07', '19:00', 5);
   ```

4. La pestaña B se queda esperando. Cuando A termina, B falla con `reserva_sin_cupo`.
5. Limpiar:

   ```sql
   delete from public.reservations where guest_name in ('Prueba A', 'Prueba B');
   update public.reservation_settings set max_people_per_slot = 40 where id;
   ```

## Pendiente para otras issues

- Las políticas RLS de 0002 solo dejan insertar a usuarios autenticados. La reserva de invitado (RF-10) la resuelve SAB-32.
- La vista `reservation_slot_usage` (0001) sigue disponible. Para el formulario conviene usar `reservation_availability`, que ya calcula las franjas válidas.
