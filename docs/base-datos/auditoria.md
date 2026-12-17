# Auditoria de RLS y rendimiento de consultas (SAB-55)

**Fecha:** 2026-12-14  
**Rama:** `jesuseduardozapataquinte/sab-55-auditoria-rls-rendimiento` (base `dev`)  
**Alcance:** `supabase/migrations/0001`-`0012`, `supabase/storage/dish-images.sql`, consultas reales en `lib/` y `app/`.

## Resumen ejecutivo

- **RLS activo en todas las tablas publicas** (10/10) y en `storage.objects` para el bucket de platos. Ver matriz.
- **Accesos indebidos (anon key):** no se detectaron lecturas/escrituras indebidas que expongan datos privados. Se hallo 1 riesgo de exposicion por **vista con security definer por defecto** (`reservation_slot_usage`): se corrige en `0012_auditoria_rls.sql` (`security_invoker=true` + revocacion de acceso directo anon/authenticated). Tambien se detecto un desajuste que bloqueaba el formulario publico de contacto para visitantes anonimos (H3) y se corrige.
- **Indices:** las consultas criticas observadas en codigo estan cubiertas por indices existentes; no se requieren indices nuevos (ver detalle).
- **Correcciones en repo:** `supabase/migrations/0012_auditoria_rls.sql` (re-ejecutable).

> Verificacion: auditoria estatica de SQL/politicas + revision de consultas en codigo. No se ejecuto contra un proyecto Supabase en vivo desde esta sesion (no se usaron credenciales). Queda el checklist de revalidacion en entorno real al final.

## 1) RLS por tabla (todas activas)

| Tabla | RLS | Lectura (anon/auth) | Escritura | Fuente |
|---|---:|---|---|---|
| `profiles` | Si | propio usuario / admin | insert propio (rol cliente); update propio sin cambiar rol / admin; delete admin | 0001,0002,0003 |
| `categories` | Si | publico solo `active=true`; admin todo | admin (ALL) | 0001,0002,0006 |
| `dishes` | Si | publico (todas las filas) | admin (ALL) | 0001,0002 |
| `daily_offers` | Si | publico solo `active=true` y `offer_date=hoy` (America/Bogota) / admin todo | admin (ALL) | 0001,0002,0008 |
| `reservations` | Si | autenticado: propias / admin todas | insert autenticado `user_id=auth.uid()`; update admin o dueño cancela propia pendiente (>2h); delete admin | 0001,0002,0007,0009 |
| `contact_messages` | Si | admin (select) | insert anon/auth (formulario publico, validado en servidor); update admin; delete admin | 0001,0002,0010,0012 |
| `testimonials` | Si | publico `approved=true`; autor propio; admin | admin (ALL) | 0001,0002,0011 |
| `posts` | Si | publico `published=true` / admin | admin (ALL) | 0001,0002 |
| `schedule` | Si | publico | admin (ALL) | 0001,0002,0007 |
| `reservation_settings` | Si | publico (lectura de config) | update solo admin (sin insert/delete) | 0007 |

**Storage:** bucket `dish-images` publico para lectura; INSERT/UPDATE/DELETE en `storage.objects` solo admin (`supabase/storage/dish-images.sql`).

## 2) Accesos con anon key (revision)

| Superficie | anon | authenticated | admin | Conclusion |
|---|---|---|---|---|
| `profiles` | sin acceso (to authenticated) | solo su fila | todo | OK |
| `categories` | SELECT solo activas | igual + admin todo | CRUD | OK |
| `dishes` | SELECT todas (app filtra `available`) | igual | CRUD | OK (decision existente 0002; no expone datos sensibles) |
| `daily_offers` | SELECT solo activas de hoy | igual | CRUD | OK |
| `reservations` | sin SELECT/INSERT directo | inserta la suya, ve la suya, cancela la suya (pendiente, >2h) | gestiona | OK. Invitado inserta via service_role en servidor (`createAdminClient`) con `user_id=null` y validacion previa + trigger |
| `contact_messages` | INSERT (solo insertar, sin SELECT) | INSERT (sin SELECT) | SELECT/UPDATE/DELETE | OK tras 0012: permite el formulario publico pero no filtra mensajes |
| `testimonials/posts/schedule` | SELECT publico limitado | idem | CRUD | OK |
| `reservation_settings` | SELECT | SELECT | UPDATE | OK |
| `reservation_availability(p_date)` RPC | EXECUTE | EXECUTE | EXECUTE | OK: solo conteos, security definer controlado |
| `reservation_slot_usage` (vista) | **antes:** podia leer agregados saltando RLS (owner bypass) | idem | idem | **RIESGO CORREGIDO en 0012** |

## 3) Hallazgos y correcciones

| # | Severidad | Hallazgo | Estado | Correccion |
|---|---|---|---|---|
| H1 | Alta | `reservation_slot_usage` (0001) es vista sin `security_invoker`; por defecto ejecuta como owner y puede exponer conteos de reservas ignorando RLS si se otorga SELECT. La interfaz publica correcta ya es `reservation_availability()`. | Corregido | `0012_auditoria_rls.sql`: `security_invoker=true` + `revoke all` a anon/authenticated. |
| H2 | Baja | Politicas duplicadas en `contact_messages`: `contact_select/contact_update` (0002) + `contact_messages_admin_select/admin_update` (0010). Sin ampliacion de acceso (ambas admin-only, OR permisivo), pero confuso. | Corregido | `0012_auditoria_rls.sql`: drop de las politicas antiguas redundantes. |
| H3 | Media | `contact_messages` INSERT estaba limitado a `authenticated` (0002), pero el formulario `/contacto` es publico y el server inserta con cliente anon sin sesion. Resultado: el guardado fallaria por RLS para visitantes no autenticados. No es acceso indebido; es bloqueo indebido del flujo publico. | Corregido | `0012_auditoria_rls.sql`: recrea `contact_insert` para `anon, authenticated` (INSERT only, sin SELECT). |
| H4 | Media (diseño, aceptado) | `dishes` tiene SELECT publico total (`using (true)`) y el filtro `available` se hace en app. Coherente con decision documentada en RLS; endurecer a `available=true or is_admin()` requiere validar UI admin. | Aceptado/documentado | Sin cambio (evitar ruptura). |
| H5 | Baja | `categories_select` usa `public.is_admin()` (funcion) en vez de subquery inline; `is_admin()` es `security definer stable` (OK) pero ligeramente menos optimizable que el patron `(select auth.uid())` directo. | Aceptado | Sin cambio funcional; bajo impacto dado volumen. |
| H6 | Info | `profiles_insert` exige `role='cliente'` y `id=auth.uid()`; trigger `handle_new_user` tambien fuerza cliente. Defensa en profundidad correcta. | OK | Ninguna. |
| H7 | Info | `reservation_settings` no tiene politica INSERT/DELETE (solo SELECT/UPDATE): la fila unica se protege por PK/check; correcto. | OK | Ninguna. |

## 4) Consultas criticas e indices

| Consulta (codigo) | Tabla/RPC | Indice existente | Veredicto |
|---|---|---|---|
| Catalogo por categoria/orden (`lib/queries/catalog.ts`) | `categories`, `dishes` | `categories` PK/unique(slug); `dishes_category_id_idx` | Cubierto |
| Ofertas del dia activas (`lib/queries/offers.ts`, `offers/admin.ts`) | `daily_offers` | `daily_offers_date_idx`, unique(dish_id,offer_date) | Cubierto |
| Disponibilidad por fecha (`lib/reservations/validate.ts` RPC) | `reservation_availability` -> `reservations`/`schedule` | `reservations_slot_idx (date,time WHERE status<>'cancelada')` | Cubierto (agrega por slot) |
| Mis reservas (`lib/reservations/mine.ts`) | `reservations` | `reservations_user_idx`; filtro user+orden fecha aceptable a volumen bajo | Cubierto |
| Admin reservas por fecha/estado (`lib/admin/reservas.ts`) | `reservations` | `reservations_slot_idx` ayuda por fecha | Aceptable; si crece, considerar indice `(reserved_date, status)` |
| Mensajes contacto listados por fecha (`lib/contact/admin.ts`) | `contact_messages` | `contact_messages_created_at_idx (created_at desc,id desc)` | Cubierto |
| Posts publicados/slug (`lib/blog/posts.ts`, `lib/queries/posts.ts`) | `posts` | `posts_published_idx (published,published_at desc)`, unique(slug) | Cubierto |
| Testimonios publicados/orden (`lib/queries/testimonials.ts`) | `testimonials` | `testimonials_sort_order_idx (sort_order,id)` | Cubierto |
| Horario por dia (`lib/queries/schedule.ts`) | `schedule` | PK/unique(day_of_week) pequeño (7 filas) | Cubierto |
| Perfiles por id / listado admin (`lib/supabase/server.ts`, `admin/usuarios`) | `profiles` | PK(id) | Cubierto |

No se agregaron indices nuevos: no hay evidencia de consulta critica sin soporte. Candidato futuro: `(reserved_date, status)` en `reservations` si el volumen admin crece.

## 5) Como revalidar en Supabase (cierre)

1. Aplicar migracion `0012_auditoria_rls.sql` en el entorno (SQL editor / `supabase db push` segun flujo del proyecto).
2. Con rol `anon`: verificar SELECT denegado en `profiles`, `contact_messages`, `reservation_slot_usage`; SELECT permitido en `categories` (solo activas), `dishes`, `daily_offers` (hoy activas), `posts` publicados, `schedule`, `reservation_settings`. INSERT en `contact_messages` permitido; SELECT en `contact_messages` denegado.
3. Con usuario `cliente`: solo ve sus `profiles/reservations`; no puede cambiar `role`; no puede leer `contact_messages`.
4. Con `admin`: puede listar mensajes, gestionar catalogo/contenido.
5. Confirmar RPC `reservation_availability(date)` accesible a anon/auth y devolviendo solo agregados.

## 6) Archivos tocados

- `supabase/migrations/0012_auditoria_rls.sql` (nuevo, correcciones H1/H2/H3)
- `docs/base-datos/auditoria.md` (este informe)
- `docs/README.md` (enlace al informe)


## 7) Prueba integral del 16 de diciembre de 2026

Se probó el sitio desplegado de punta a punta (reserva de invitado → panel de administrador → confirmar) y se revisó la base de producción. Hallazgos y correcciones:

| # | Hallazgo | Corrección |
|---|---|---|
| 1 | La migración `0012_auditoria_rls.sql` nunca se aplicó en producción: los visitantes sin sesión no podían guardar mensajes de contacto (RLS) y la vista `reservation_slot_usage` seguía con `security_invoker = false` (aviso crítico del linter). | Aplicada en Supabase el 16 dic 2026. |
| 2 | En producción quedaban políticas antiguas creadas a mano (`*_admin_total`, `*_lectura_publica`, `perfil_*`, `reservas_*`...) que se sumaban a las de 0002: dejaban ver categorías desactivadas, permitían insertar reservas de invitado directo por la API pública y duplicaban el trabajo de RLS. | Nueva migración `0013_limpieza_politicas.sql` (aplicada). También quita a `anon`/`authenticated` el permiso de ejecutar `handle_new_user()`. |
| 3 | El filtro anti-spam de `/contacto` comparaba la hora del servidor con la del navegador: si el reloj del visitante iba adelantado, el mensaje se descartaba en silencio aunque se le mostrara "¡Gracias!". | El navegador envía `tiempo_llenado` (ms medidos con su propio reloj) y el servidor solo valida ese valor. |
| 4 | No había pantalla para gestionar ofertas (solo la API). Las ofertas sembradas llegaban al 15 dic y la home mostraba "Hoy no hay ofertas". | Nueva página `/admin/ofertas` (programar, activar/desactivar, eliminar) y enlace en el menú del panel. Se programaron ofertas del 16 dic 2026 al 15 ene 2027. |
| 5 | `/contacto` mostraba dirección, teléfono y horario distintos a `/reservar`. | Datos de contacto en `lib/restaurante.ts` y horario leído de la tabla `schedule` en ambas páginas. |

Avisos del linter que quedan y son intencionales: `is_admin()`, `is_staff()` y `my_role()` deben poder ejecutarse porque las usan las políticas RLS; `reservation_availability()` es la interfaz pública de cupos; `set_user_role()` valida `is_admin()` adentro. La protección de contraseñas filtradas (HaveIBeenPwned) se activa en el panel de Supabase (Authentication → configuración de contraseñas).
