# Guías de sustentación y presentación

- **Proyecto:** Sabor al Instante (remasterd)
- **Equipo:** Sabor al instante (Linear)
- **Issue:** SAB-57 — (docs) Guías de sustentación y presentación
- **Sprint:** S5 (12–16 dic 2026)
- **Fecha de preparación:** 2026-12-16
- **URL demo (producción):** https://sabor-al-instante-remasterd.vercel.app/
- **Repositorio:** https://github.com/Danielsteve18/Sabor-al-instante-remasterd

## Material de apoyo (evidencia existente)

Ubicación local (workspace): C:\Users\ad\proyectos\Sabor-al-instante-remasterd\docs\documentacion-completa\

- Manual usuario escritorio (PDF): `docs/documentacion-completa/manual-usuario-escritorio.pdf`
- Manual usuario escritorio (DOCX/MD): `docs/documentacion-completa/manual-usuario-escritorio.docx`, `docs/documentacion-completa/manual-usuario-escritorio.md`
- Manual usuario Android (PDF): `docs/documentacion-completa/manual-usuario-android.pdf`
- Manual usuario Android (DOCX/MD): `docs/documentacion-completa/manual-usuario-android.docx`, `docs/documentacion-completa/manual-usuario-android.md`
- Catálogo de capturas (DOCX/MD): `docs/documentacion-completa/capturas-app.docx`, `docs/documentacion-completa/capturas-app.md`
- Capturas: `docs/documentacion-completa/capturas/desktop/` y `docs/documentacion-completa/capturas/mobile/`
- Costos: `docs/documentacion/costos.md`
- Arquitectura/stack/RLS: `docs/infra/stack.md`, `docs/base-datos/modelo-datos.md`, `docs/base-datos/rls.md`, `docs/base-datos/auditoria.md`

> Nota: guion base listo para SAB-57 con integrantes del equipo. Quedan por confirmar solo fechas/participantes/resultados reales de los ensayos antes de exponer.

## 1. Guion de sustentación por integrante

**Duración objetivo:** 12 minutos exposición + 3 minutos preguntas.

| # | Integrante (confirmar) | Rol base (SAB-58) | Tiempo | Tema | Puntos clave | Evidencia / pantalla |
|---:|---|---|---:|---|---|---|
| 1 | Daniel Steve Montaño Arboleda | Product Owner / Líder técnico | 2:30 | Contexto y alcance | Problema, objetivo del producto, alcance MVP, resultado final y URL productiva | `docs/documentacion-completa/capturas/desktop/home.png` |
| 2 | Manuel Vera Angulo | DB / Migraciones y schema | 3:00 | Arquitectura y datos | Stack (Next.js 16 + Supabase + Vercel), modelo de datos, migraciones, RLS/roles y decisiones de seguridad | `docs/infra/stack.md`, `docs/base-datos/rls.md` |
| 3 | HELEN FARINA RENTERIA | Frontend / Identidad visual y diseño | 3:30 | Demo flujo cliente | Recorrido público: inicio, menú/filtro, reserva, contacto, login/registro, mi cuenta y mis reservas (mobile/desktop) | `docs/documentacion-completa/manual-usuario-escritorio.pdf` / `manual-usuario-android.pdf` |
| 4 | JesusZapata / TheGuitret | Backend / RLS y QA / Validaciones | 3:00 | Demo admin + cierre | Panel admin (resumen, platos, categorías, reservas, mensajes, blog, testimonios, usuarios), validaciones, QA y lecciones aprendidas | `docs/documentacion-completa/capturas/desktop/admin.png` y módulos admin |

### Guion hablado (resumen por integrante)

#### Integrante 1 — Contexto y alcance (2:30)
- Presentar “Sabor al Instante” como web para restaurante: carta digital, reservas, contacto y administración.
- Mostrar objetivo: digitalizar la operación y mejorar la experiencia del cliente.
- Mencionar entregables: app desplegada en Vercel, base en Supabase, panel admin, manuales y documentación técnica.
- Cerrar con el mapa de la demo (cliente + admin).

#### Integrante 2 — Arquitectura y decisiones (3:00)
- Explicar stack: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 + Supabase (Auth/Postgres/Storage) + Vercel.
- Explicar separación por rutas: públicas, auth, cuenta y admin.
- Explicar seguridad: RLS en tablas, roles (`cliente`, `staff`, `admin`), helpers de permisos y validaciones en servidor.
- Mencionar decisión de usar Supabase para integrar BD + Auth + Storage en un solo servicio.

#### Integrante 3 — Demo flujo cliente (3:30)
- Inicio: propuesta de valor y CTA a menú/reserva.
- Menú: búsqueda y filtro por categoría.
- Reserva: formulario, validaciones de fecha/hora y confirmación.
- Contacto: envío de mensaje.
- Cuenta: login/registro, perfil y mis reservas (cancelación cuando aplica).
- Mostrar versión móvil (responsividad) usando manual Android/capturas.

#### Integrante 4 — Demo admin y cierre (3:00)
- Ingresar al panel `/admin` con cuenta autorizada.
- Mostrar resumen/métricas y navegación de módulos.
- Recorrer gestión: platos, categorías, reservas (confirmar/cancelar), mensajes, blog, testimonios y usuarios/roles.
- Cerrar con QA (smoke/responsive/a11y), costos y lecciones aprendidas.

## 2. Demo paso a paso del flujo principal

**URL base:** https://sabor-al-instante-remasterd.vercel.app/

### 2.1 Preparación previa (antes de presentar)
- Abrir 2 pestañas: Home pública y `/admin` (o tener sesión admin lista).
- Tener abiertos los manuales PDF como respaldo (por si falla red/datos):
  - `docs/documentacion-completa/manual-usuario-escritorio.pdf`
  - `docs/documentacion-completa/manual-usuario-android.pdf`
- Tener usuarios de prueba listos (cliente y admin/staff) y validar acceso antes de iniciar.
- Zoom navegador 100% y ventana limpia (sin pestañas personales).

### 2.2 Guion de demo (clic a clic)

| Paso | Ruta | Acción (qué hacer) | Resultado esperado | Evidencia de respaldo |
|---:|---|---|---|---|
| 1 | `/` | Mostrar portada, navegación y CTA “Reservar/Explorar menú” | Se entiende la propuesta del restaurante y accesos principales | `capturas/desktop/home.png`, `capturas/mobile/home.png` |
| 2 | `/menu` | Buscar un plato por nombre y filtrar por categoría | La lista se actualiza según búsqueda/filtro | `capturas/desktop/menu.png`, `capturas/desktop/menu-filtro.png` |
| 3 | `/reservar` | Completar formulario (fecha/hora/personas) y enviar | Validaciones activas; reserva confirmada o mensaje de error claro | `capturas/desktop/reservar.png`, `capturas/mobile/reservar.png` |
| 4 | `/contacto` | Diligenciar nombre/correo/mensaje y enviar | Mensaje enviado/confirmación visible | `capturas/desktop/contacto.png` |
| 5 | `/login` / `/registro` | Mostrar acceso/registro (o iniciar sesión con usuario de prueba) | Sesión activa y menú de usuario visible | `capturas/desktop/login.png`, `capturas/desktop/registro.png` |
| 6 | `/cuenta` | Mostrar perfil (nombre/correo/rol) | Se visualizan datos de la cuenta autenticada | `capturas/desktop/cuenta.png`, `capturas/mobile/cuenta.png` |
| 7 | `/cuenta/reservas` | Mostrar historial y opción cancelar (si aplica regla) | Se visualizan reservas del usuario y acción disponible según estado | `capturas/desktop/cuenta-reservas.png`, `capturas/mobile/cuenta-reservas.png` |
| 8 | `/admin` | Entrar al panel con cuenta admin/staff | Se muestra dashboard/resumen y navegación de módulos | `capturas/desktop/admin.png`, `capturas/mobile/admin.png` |
| 9 | `/admin/platos` `/admin/categorias` | Mostrar gestión de catálogo | Evidencia de CRUD/administración operativa | `capturas/desktop/admin-platos.png`, `capturas/desktop/admin-categorias.png` |
| 10 | `/admin/reservas` `/admin/mensajes` | Mostrar gestión operativa (confirmar/cancelar, revisar mensajes) | Flujo administrativo completo y trazabilidad | `capturas/desktop/admin-reservas.png`, `capturas/desktop/admin-mensajes.png` |
| 11 | `/admin/posts` `/admin/testimonios` `/admin/usuarios` | Mostrar gestión de contenido y usuarios/roles | Control de contenido y administración por rol | `capturas/desktop/admin-posts.png`, `capturas/desktop/admin-testimonios.png`, `capturas/desktop/admin-usuarios.png` |

### 2.3 Plan B (si falla la demo en vivo)
- Mostrar el flujo con `docs/documentacion-completa/capturas-app.pdf` o capturas por módulo.
- Explicar con los manuales PDF (desktop/android) el mismo recorrido paso a paso.
- Si falla autenticación, mostrar pantallas ya capturadas de cuenta/admin y explicar la regla de acceso por rol.

## 3. Arquitectura y decisiones

### 3.1 Arquitectura (resumen)

- **Frontend/SSR:** Next.js 16 (App Router) + React 19 + TypeScript.
- **UI:** Tailwind CSS v4 (tokens en `app/globals.css`) + componentes del proyecto.
- **Backend/BaaS:** Supabase (PostgreSQL, Auth, Storage, RLS).
- **Despliegue:** Vercel (producción `main`).
- **Rutas principales:**
  - Públicas: `/`, `/menu`, `/reservar`, `/contacto`, `/blog`, `/sobre-nosotros`
  - Auth: `/login`, `/registro`
  - Cuenta: `/cuenta`, `/cuenta/reservas`
  - Admin: `/admin`, `/admin/platos`, `/admin/categorias`, `/admin/reservas`, `/admin/mensajes`, `/admin/posts`, `/admin/testimonios`, `/admin/usuarios`

### 3.2 Decisiones técnicas clave

| Decisión | Motivo | Impacto |
|---|---|---|
| Next.js 16 + App Router | SSR/Server Components y estructura por rutas | Mejor organización, rendimiento y despliegue simple en Vercel |
| Supabase (DB + Auth + Storage) | Unificar servicios críticos | Menos complejidad de infraestructura |
| RLS + roles (`cliente/staff/admin`) | Seguridad a nivel de datos | Control de acceso real incluso fuera del UI |
| Tailwind v4 con tokens CSS | Consistencia visual y mantenibilidad | Tema claro/oscuro y estilos reutilizables |
| Panel admin por módulos | Operación diaria del restaurante | Gestión centralizada de reservas, contenido y usuarios |
| Manuales + capturas + docs técnicas | Soporte de entrega y sustentación | Evidencia clara para demo y evaluación |

### 3.3 Calidad y control

- QA: smoke test, flujo auth, menú/reservas, responsive/accesibilidad (`docs/qa/*`).
- Seguridad de datos: políticas RLS documentadas (`docs/base-datos/rls.md`).
- Costos estimados del proyecto: `docs/documentacion/costos.md`.
- Regla de trabajo del repo: cambios a `main` vía `dev` (PR), no commits directos.

## 4. Ensayos realizados

> Completar con datos reales después de cada ensayo. No borrar filas: agregar nuevas.

| Ensayo | Fecha | Participantes | Duración | Qué se probó | Hallazgos | Acción correctiva | Estado |
|---:|---|---|---:|---|---|---|---|
| 1 | 2026-12-16 | [CONFIRMAR PARTICIPANTES] | [CONFIRMAR] | Guion completo + demo cliente/admin | [CONFIRMAR] | [CONFIRMAR] | Pendiente |
| 2 | [CONFIRMAR FECHA] | [CONFIRMAR PARTICIPANTES] | [CONFIRMAR] | Ensayo cronometrado con preguntas | [CONFIRMAR] | [CONFIRMAR] | Pendiente |

### Checklist de ensayo (marcar en cada práctica)

- [ ] La URL de producción abre correctamente.
- [ ] Login admin y login cliente funcionan.
- [ ] Flujo cliente completo (inicio → menú → reserva → contacto → cuenta/reservas) probado.
- [ ] Flujo admin completo (resumen + 2-3 módulos) probado.
- [ ] Demo en móvil (o capturas mobile) preparada.
- [ ] Tiempo total dentro del límite.
- [ ] Plan B listo (PDF/capturas) en caso de falla de red.
- [ ] Roles de speaking confirmados por integrante.

## 5. Cierre sugerido (30-45 seg)

“Sabor al Instante quedó como una solución web funcional para operación real de restaurante: permite a clientes consultar el menú y reservar, y al equipo administrativo gestionar reservas, contenido y usuarios desde un panel seguro. La solución está desplegada en producción, documentada y validada con pruebas funcionales y de experiencia de uso.” 


