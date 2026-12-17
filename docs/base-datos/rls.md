# Políticas RLS y funciones de rol

Migraciones: `supabase/migrations/0002_rls.sql` y `supabase/migrations/0003_roles.sql`

## Funciones
- `my_role()`: devuelve el rol (cliente, staff y admin) del usuario autenticado, leyendo `profiles.role`.
- `is_admin()`: `true` si `my_role() = 'admin'`.
- `is_staff()` (0003): `true` si el rol es `staff` o `admin`.
- `set_user_role(target_user, new_role)` (0003): única vía para asignar roles. Lanza error si el llamante no es admin, si el rol no es válido o si un admin intenta quitarse su propio rol.

Las funciones son `security definer` con `search_path` vacío, para que las políticas de `profiles` no se llamen a sí mismas en bucle.

## Matriz de permisos

Desde `0014_permisos_staff.sql` (SAB-63), "staff" quiere decir staff o admin (`is_staff()`).

| Tabla | SELECT | INSERT | UPDATE | DELETE |
| -- | -- | -- | -- | -- |
| profiles | propio / staff | propio (rol `cliente`) | propio sin cambiar el rol / admin | admin |
| categories | público (`active`) / staff | staff | staff | staff |
| dishes | público | staff | staff | staff |
| daily_offers | público (`active`) / staff | staff | staff | staff |
| schedule | público | admin | admin | admin |
| reservation_settings | público | — | admin | — |
| reservations | propio / staff | autenticado (a su nombre) | staff / propio (cancelar si está pendiente) | admin |
| contact_messages | staff | público | staff | admin |
| testimonials | público (`approved`), propios y staff | staff | staff | staff |
| posts | público (`published`) / staff | staff | staff | staff |
| storage `dish-images` | público | staff | staff | staff |

## Pruebas realizadas
- **anon:** lee `dishes`; `reservations` devuelve 0 filas; insertar en `categories` falla por RLS.
- **cliente autenticado:** `my_role()` = `cliente`, `is_admin()` = `false`; solo ve su fila en `profiles`; no lee `contact_messages`; no puede cambiarse el rol.
- **admin:** `is_admin()` = `true`; ve todas las filas de `profiles`.

## Notas
- Las reservas de invitado (`user_id` nulo) solo se pueden crear desde el servidor.
- La vista `reservation_slot_usage` expone únicamente conteos por franja horaria.

## Roles (SAB-17)
- `profiles.role` admite `cliente` (por defecto), `staff` y `admin`.
- Helpers en `lib/auth.ts`: `getCurrentRole()`, `isAdmin()`, `isStaff()`, `requireRole()`, `requireAdmin()`, `requireStaff()` y `setUserRole()`.
- Promover a un usuario por SQL (primer admin, desde el SQL Editor): `update public.profiles set role = 'admin' where id = '<uuid>';`
- Después, los roles se asignan con `select public.set_user_role('<uuid>', 'staff');` autenticado como admin.

### Pruebas con un usuario de cada rol (por ejecutar en Supabase)
| Usuario | `my_role()` | `set_user_role(...)` | UPDATE propio de `role` |
| -- | -- | -- | -- |
| cliente | `cliente` | error 42501 | sin efecto (RLS) |
| staff | `staff` | error 42501 | sin efecto (RLS) |
| admin | `admin` | permitido | permitido |

## Testimonios (SAB-42)
- Migración `0011_testimonios_orden.sql`: agrega `testimonials.sort_order` (entero, menor primero) y su índice. `approved` es el estado: `true` = publicado, `false` = oculto.
- Lectura pública: solo `approved = true` (política existente). Escritura: solo admin (`is_admin()`).
- API del panel, protegida con `adminApi()` (401 sin sesión, 403 sin rol admin) y, además, por RLS:

| Método y ruta | Uso |
| -- | -- |
| `GET /api/admin/testimonios[?estado=publicado\|oculto]` | Lista en el orden configurado |
| `POST /api/admin/testimonios` | Crea `{ author_name, content, rating?, approved?, sort_order? }`; sin `sort_order` queda al final |
| `GET /api/admin/testimonios/:id` | Detalle |
| `PATCH /api/admin/testimonios/:id` | Cambios parciales; publicar = `{ "approved": true }`, ocultar = `{ "approved": false }` |
| `DELETE /api/admin/testimonios/:id` | Elimina (204) |

- Consulta pública para la home: `getPublishedTestimonials()` en `lib/queries/testimonials.ts`.

## Rol staff en el panel (SAB-63)
- Staff entra a `/admin` y usa Platos, Categorías, Ofertas, Reservas, Mensajes, Blog y Testimonios.
- Usuarios y roles siguen siendo solo de admin: la sección no aparece en el menú de staff y, si la abre a mano, vuelve al Resumen.
- En el código, el panel usa `requireStaff()` de `lib/supabase/server.ts`; `/admin/usuarios` sigue con `requireAdmin()`.
