# Capturas de la aplicación — Sabor al Instante

- **Proyecto:** Sabor al Instante (remasterd)
- **Fecha de captura:** 2026-12-15
- **Entorno:** producción (`main`) desplegado en Vercel
- **URL:** https://sabor-al-instante-remasterd.vercel.app/
- **Alcance:** vistas públicas existentes en `main` al momento de la captura (desktop y mobile). Incluye `/cuenta` y `/admin` (muestran estado de redirección/login al no tener sesión activa). No incluye funcionalidades que aún están solo en `dev`.

## Vistas

### 1. Inicio (Home)
Página principal con la presentación del restaurante y accesos a las secciones clave.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Home desktop](capturas/desktop/home.png) | ![Home mobile](capturas/mobile/home.png) |

### 2. Menú
Catálogo de platos disponibles con filtros por categoría y búsqueda.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Menú desktop](capturas/desktop/menu.png) | ![Menú mobile](capturas/mobile/menu.png) |

#### 2.1 Menú — Filtro por categoría
Vista del menú filtrado por una categoría específica (ej. `/menu/categoria/entradas`).

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Menú filtro desktop](capturas/desktop/menu-filtro.png) | ![Menú filtro mobile](capturas/mobile/menu-filtro.png) |

### 3. Reservar
Formulario de reserva de mesa con selección de fecha, hora y número de personas.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Reservar desktop](capturas/desktop/reservar.png) | ![Reservar mobile](capturas/mobile/reservar.png) |

### 4. Contacto
Página de contacto con formulario y datos del restaurante.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Contacto desktop](capturas/desktop/contacto.png) | ![Contacto mobile](capturas/mobile/contacto.png) |

### 5. Blog
Listado de publicaciones del blog con paginación.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Blog desktop](capturas/desktop/blog.png) | ![Blog mobile](capturas/mobile/blog.png) |

#### 5.1 Blog — Detalle de publicación
Vista individual de una entrada del blog (ej. `/blog/primer-post`).

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Blog detalle desktop](capturas/desktop/blog-detalle.png) | ![Blog detalle mobile](capturas/mobile/blog-detalle.png) |

### 6. Sobre nosotros
Información institucional del restaurante: historia, valores y equipo.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Sobre nosotros desktop](capturas/desktop/sobre-nosotros.png) | ![Sobre nosotros mobile](capturas/mobile/sobre-nosotros.png) |

### 7. Iniciar sesión
Pantalla de acceso para usuarios registrados (layout dividido desktop, banner móvil).

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Login desktop](capturas/desktop/login.png) | ![Login mobile](capturas/mobile/login.png) |

### 8. Registro
Pantalla de creación de cuenta nueva.

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Registro desktop](capturas/desktop/registro.png) | ![Registro mobile](capturas/mobile/registro.png) |

### 9. Mi cuenta
Área de usuario autenticado (muestra estado de redirección a `/login` al no tener sesión activa en la captura).

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Cuenta desktop](capturas/desktop/cuenta.png) | ![Cuenta mobile](capturas/mobile/cuenta.png) |

### 10. Panel de administración
Panel de administración con métricas y gestión (muestra estado de redirección a `/login` al no tener sesión de admin en la captura).

| Desktop (1366×768) | Mobile (390×844) |
|---|---|
| ![Admin desktop](capturas/desktop/admin.png) | ![Admin mobile](capturas/mobile/admin.png) |

## Nota
Las capturas corresponden al despliegue de `main` en Vercel al 2026-12-15. Las funcionalidades integradas en `dev` y aún no liberadas a `main` (p. ej. gestión de usuarios/roles SAB-52, dashboard admin SAB-53, pulido visual SAB-54, auditoría RLS SAB-55, QA a11y SAB-56) no aparecen en estas imágenes. Las vistas `/cuenta` y `/admin` muestran la página de login/redirección al capturarse sin sesión activa.
