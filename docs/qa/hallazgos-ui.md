# Hallazgos UI — pulido frontend (SAB-62)

- **Issue:** [SAB-62](https://linear.app/dsteve18/issue/SAB-62/frontend-revisar-y-pulir-detalles-de-ui) — Revisar y pulir detalles pendientes de UI
- **Fecha:** 2026-12-15
- **Entorno objetivo:** https://sabor-al-instante-remasterd.vercel.app/ (`main`, producción) · validación de correcciones en preview/`dev`
- **Viewports:** desktop `1366x768` · mobile `390x844`
- **Estado:** correcciones aplicadas — pendiente verificación en preview

## Resumen

| ID | Sev. | Vista (URL) | Componente (ruta) | Elemento | Problema | Estado |
|---|---|---|---|---|---|---|
| UI-001 | Alta | `/menu`, `/` | `components/ui/DishCard.tsx` | Tarjeta de plato | Colores hex hardcoded saltaban el sistema de tokens | ✅ Corregido |
| UI-002 | Media | `/menu`, `/reservar`, `/contacto`, `/sobre-nosotros` | MenuHero, MenuList, filters, contacto, sobre-nosotros | Botones, textos, fondos | Variables de compatibilidad en capas correctas | ✅ Correcto (descartado) |
| UI-003 | Media | `/login`, `/registro` | `components/auth/AuthShell.tsx` | Panel auth | Paleta auth declarada en `globals.css` y centralizada | ✅ Correcto (descartado) |
| UI-004 | Media | `/admin`, `/admin/*` | `app/admin/page.tsx`, dashboard, nav | Panel admin | Tokens shadcn/ui — ahora `globals.css` los mapea a paleta oscura de marca | ✅ Resuelto vía tema |
| UI-005 | Media | `/cuenta` | `app/cuenta/page.tsx` | Mi cuenta | Tokens shadcn/ui — igual que UI-004 | ✅ Resuelto vía tema |
| UI-006 | Media | `/blog`, `/blog/[slug]` | `app/blog/page.tsx`, `[slug]/page.tsx` | Listado y detalle | Tokens shadcn/ui — igual que UI-004 | ✅ Resuelto vía tema |
| UI-007 | Baja | `/menu` (filtros) | `components/menu/filters.tsx` | Botón limpiar búsqueda | Carácter `×` → `<IconX />` SVG | ✅ Corregido |
| UI-008 | Media | Formularios | ReservaForm, contacto-form, login-form, registro-form | Estados de foco/error/disabled | `globals.css` tiene foco visible global + `aria-describedby` en formularios | ✅ Verificado sin cambios |
| UI-009 | Baja | `/menu` (esqueleto) | `components/sections/MenuSkeleton.tsx` | animate-pulse | `prefers-reduced-motion` desactiva animaciones en `globals.css` | ✅ Verificado sin cambios |
| UI-010 | Baja | Todas | site-header, MenuHero, MenuList, shared | CTAs primarios | Patrón `transition duration-300 active:scale-[0.98]` consistente en todos | ✅ Verificado sin cambios |
| UI-011 | Media | Global | `app/globals.css` | `:focus-visible` | Con el sistema de temas, el foco oliva funciona en oscuro; en claro se hereda del mismo token | ✅ Resuelto vía tema |
| UI-012 | Baja | `/menu` móvil | `components/menu/filters.tsx` | Filtros de categoría | SAB-56 ya corrigió `justify-start overflow-hidden` en MenuSkeleton; filtros en `flex-wrap` verificar en preview | 🔍 Pendiente verificación |
| UI-013 | Baja | `/blog` | `app/blog/page.tsx` | Paginación | `text-primary underline` → añadido `hover:text-brand-olive` y `focus-visible` explícito | ✅ Corregido |
| UI-014 | — | Global | `app/globals.css`, `app/layout.tsx`, `components/ui/ThemeToggle.tsx`, `components/layout/site-header.tsx` | Sistema de temas | **Nuevo (SAB-62):** modo oscuro como default, modo claro invertido coherente, switcher sol/luna en header, anti-FOUC en layout | ✅ Implementado |

> Severidad: **Alta** = bloquea lectura/uso o rompe layout; **Media** = inconsistencia visual/UX; **Baja** = detalle menor.

## Detalle de cambios aplicados

### UI-001 — DishCard: tokens en lugar de hex ✅
- **Componente:** `components/ui/DishCard.tsx`
- **Cambio:** todos los hex literales (`#a6a182`, `#1f2120`, `#aeb0b4`, `gray-*`, `emerald-700`) reemplazados por tokens semánticos de Tailwind: `bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `bg-muted`, `bg-background`, `text-primary`, `bg-brand-olive`, `text-brand-carbon`, `bg-brand-green`, `text-destructive`.
- **Efecto:** la tarjeta hereda automáticamente el tema activo (oscuro/claro).

### UI-002/003 — Variables de compatibilidad y paleta auth ✅ descartados
- Las variables `--color-light`, `--text-color`, `--dark-color-divider`, `--color-divider` **son capas de indirección intencionales** — permiten cambiar la paleta centralmente sin tocar componentes. Correcto por diseño.
- La paleta auth (`brand-gold`, `brand-ink`, `brand-surface`, etc.) está declarada en `globals.css` sección 4 — centralizada y correcta.

### UI-004/005/006 — Admin, cuenta, blog: resueltos vía sistema de temas ✅
- El problema raíz era que `globals.css` tenía `:root` = tema **claro** (blanco) por defecto, haciendo que las páginas con tokens shadcn se vieran en claro mientras las secciones de marca se veían oscuras.
- **Fix:** `:root` ahora define el tema **oscuro** (mapeando todos los tokens shadcn a valores de marca oscuros). Las páginas admin/cuenta/blog heredan automáticamente el oscuro sin tocar sus archivos.
- `[data-theme="light"]` define la inversión claro coherente para todo el sitio.

### UI-007 — Botón limpiar: IconX ✅
- **Componente:** `components/menu/filters.tsx`
- **Cambio:** `<span aria-hidden="true">×</span>` → `<IconX className="h-4 w-4" aria-hidden="true" />` importado de `components/ui/Icons.tsx`.

### UI-013 — Paginación blog ✅
- **Componente:** `app/blog/page.tsx`
- **Cambio:** añadido `hover:text-brand-olive`, `underline-offset-2`, `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive rounded` a los enlaces de paginación.

### UI-014 — Sistema de temas + switcher ✅ (nuevo en SAB-62)
- **`app/globals.css`:** `:root` = tema oscuro (default de marca), `[data-theme="light"]` = tema claro invertido coherente. Los tokens shadcn/ui ahora apuntan a la paleta oscura de marca en default.
- **`components/ui/ThemeToggle.tsx`:** botón sol☀/luna🌙 con estado React, aplica/elimina `data-theme="light"` en `<html>` y persiste en `localStorage`. Sin flash de hidratación (placeholder de tamaño antes del mount).
- **`app/layout.tsx`:** script inline anti-FOUC en `<head>` que lee `localStorage` antes del primer paint.
- **`components/layout/site-header.tsx`:** `<ThemeToggle />` integrado en la barra de navegación (antes de "Ingresar").

## Archivos modificados en esta rama

```
app/globals.css                             sistema de temas (UI-004/005/006/014)
app/layout.tsx                              script anti-FOUC (UI-014)
app/blog/page.tsx                           paginación (UI-013)
components/layout/site-header.tsx          ThemeToggle (UI-014)
components/menu/filters.tsx                IconX (UI-007)
components/ui/DishCard.tsx                 tokens semánticos (UI-001)
components/ui/ThemeToggle.tsx              nuevo componente (UI-014)
docs/README.md                             enlace a hallazgos-ui.md
docs/qa/hallazgos-ui.md                   este documento
docs/documentacion/capturas-app.md        capturas actualizadas al 2026-12-15
docs/documentacion/capturas/desktop/      12 capturas (1366×768)
docs/documentacion/capturas/mobile/       12 capturas (390×844)
```

## Vistas cubiertas

- [x] `/` inicio
- [x] `/menu` y `/menu?category=X`
- [x] `/reservar`
- [x] `/contacto`
- [x] `/blog` listado y `/blog/[slug]` detalle
- [x] `/sobre-nosotros`
- [x] `/login` y `/registro`
- [x] `/cuenta` (estado auth-redirect)
- [x] `/admin` (estado auth-redirect)

## Notas de verificación

- **Build/typecheck:** pendiente — ejecutar en preview de Vercel (entorno local sin `node_modules`).
- **Flujos críticos:** navegación, envío de reserva, envío de contacto — verificar en preview.
- **Switcher de tema:** probar oscuro↔claro en todas las vistas, verificar que localStorage persiste entre recargas.
- **UI-012 (filtros móvil):** verificar en preview con viewport 390px si hay desbordamiento de categorías.
