# Auditoría responsive y accesibilidad (SAB-56)

Fecha: 2026-12-15  
Rama: `hldjhldj4/sab-56-qa-auditoria-responsive-y-accesibilidad` (base `origin/dev`)  
Alcance: home, menú, reserva, contacto, login/registro, admin (resumen/platos/reservas/mensajes/usuarios).

## Matriz de dispositivos

| Dispositivo | Viewport | Navegadores/meta | Objetivo |
|---|---:|---|---|
| Móvil | 375x812 | móvil (touch + teclado virtual) | sin overflow horizontal, navegación usable, formularios legibles |
| Tablet | 768x1024 | tablet | rejillas/columnas correctas, header y admin drawer |
| Escritorio | 1280x800 | desktop | layout completo, sidebar admin fijo, foco visible |

## Checklist ejecutado

- [x] Revisión responsive por código en breakpoints (sm/md/lg y min-[993px] usado por admin).
- [x] Navegación por teclado: enlaces/botones/inputs con foco visible, skip link.
- [x] Formularios: labels asociados, errores con aria-invalid + aria-describedby.
- [x] Contraste y estados: uso de tokens de marca (brand-*) y estados hover/focus/disabled.
- [x] Textos alternativos: imágenes decorativas con alt="" / aria-hidden; imágenes informativas con alt descriptivo.
- [x] Verificación automática: bun x tsc --noEmit y bun run build (OK).

## Hallazgos y correcciones

| # | Severidad | Página/Componente | Hallazgo | Corrección aplicada | Estado |
|---|---|---|---|---|---|
| 1 | Alta | components/sections/MenuHero.tsx:41 | CTA "Reserva una mesa" enlazaba a /reserva (ruta inexistente); la ruta real es /reservar. | Enlace corregido a /reservar. | Corregido |
| 2 | Media | components/menu/filters.tsx:83-91 | Botón "Limpiar búsqueda" mostraba "?" (carácter corrupto/mojibake) y no tenía foco visible explícito. | Se reemplazó por icono × con aria-hidden, aria-label="Limpiar búsqueda" y ring de foco visible. | Corregido |
| 3 | Media | components/forms/ReservaForm.tsx:110-116 | El mensaje de error por campo no tenía id, pero el control lo referenciaba con aria-describedby="${id}-error" (relación rota para lectores de pantalla). | Se agregó id al mensaje de error (id="${id}-error"). | Corregido |
| 4 | Media | components/forms/contacto-form.tsx:51-69 | Errores de campos sin id ni aria-describedby; el control solo tenía aria-invalid. | Se agregó aria-describedby condicional y id al texto de error por campo. | Corregido |
| 5 | Media | app/layout.tsx:15-30 | No existía "saltar al contenido" en el layout público (sí existía en admin). | Se añadió skip link + contenedor #contenido-principal con tabIndex={-1}. | Corregido |
| 6 | Baja | components/admin/admin-nav.tsx:106-110 | "Reservas" y "Mensajes" seguían marcadas soon: true aunque las páginas ya existen y funcionan. | Se quitó soon de Reservas y Mensajes (se mantiene en "Testimonios y blog", sin página). | Corregido |

## Observaciones (sin cambio, aceptadas)

- components/layout/site-header.tsx: navegación responsive con flex-wrap (sin menú hamburguesa en móvil). Funciona en 375px pero ocupa varias filas; aceptable para el alcance actual.
- Admin usa breakpoint min-[993px] (consistente en shell y estilos); sidebar fijo en desktop y drawer con Escape/foco en móvil (ya implementado en SAB-18).
- Imágenes decorativas usan alt="" (hero/categorías) y las informativas usan texto alternativo (DishCard).
- app/contacto/page.tsx y app/(auth)/* conservan estilos heredados; sin overflow observado por estructura de columnas (grid + max-w + padding).

## Resultado

- Defectos encontrados: 6 (1 alta, 4 media, 1 baja). Corregidos: 6.
- Build/typecheck: OK en la rama de auditoría.
- Pendiente de validación manual en dispositivo real/navegador: confirmar visualmente 375/768/1280 y tab order completo en flujo de reserva y login.
