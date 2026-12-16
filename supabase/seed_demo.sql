-- =============================================================
-- seed_demo.sql  — Datos de demostración para Sabor al Instante
-- Ejecutar una vez en Supabase SQL Editor (modo anónimo, service_role)
-- Idempotente: usa INSERT ... ON CONFLICT DO NOTHING donde aplica.
-- =============================================================

-- ── 1. OFERTA DEL DÍA ─────────────────────────────────────────
-- La RLS solo muestra ofertas donde offer_date = TODAY (Bogotá).
-- Usamos CURRENT_DATE para que el seed siempre quede vigente.
INSERT INTO daily_offers (dish_id, offer_date, offer_price, note, active)
SELECT
  d.id,
  (now() AT TIME ZONE 'America/Bogota')::date,
  d.price * 0.85,   -- 15 % de descuento
  'Oferta especial del día — precio exclusivo para hoy',
  true
FROM dishes d
WHERE d.name = 'Paella de Mariscos'
  AND d.available = true
ON CONFLICT (dish_id, offer_date) DO UPDATE
  SET offer_price = EXCLUDED.offer_price,
      note        = EXCLUDED.note,
      active      = true;

-- Segunda oferta del día
INSERT INTO daily_offers (dish_id, offer_date, offer_price, note, active)
SELECT
  d.id,
  (now() AT TIME ZONE 'America/Bogota')::date,
  d.price * 0.80,
  'Combo del mediodía — incluye bebida',
  true
FROM dishes d
WHERE d.name = 'Chicken Parmesan'
  AND d.available = true
ON CONFLICT (dish_id, offer_date) DO UPDATE
  SET offer_price = EXCLUDED.offer_price,
      note        = EXCLUDED.note,
      active      = true;


-- ── 2. POSTS DE BLOG ──────────────────────────────────────────
INSERT INTO posts (title, slug, excerpt, content, published, published_at)
VALUES
(
  'Nuestra cocina: donde el sabor no tiene atajos',
  'nuestra-cocina-donde-el-sabor-no-tiene-atajos',
  'Conoce el proceso detrás de cada plato: ingredientes frescos, técnicas de temporada y el equipo que hace posible cada servicio.',
  '<p>En Sabor al Instante creemos que cocinar bien es cuestión de respeto: respeto por el ingrediente, por el tiempo y por quien va a comer. Cada mañana nuestro equipo selecciona los productos frescos del mercado local antes de que abran las puertas del restaurante.</p>
<p>No usamos bases industriales ni saborizantes artificiales. Los fondos se hacen en casa desde cero, las salsas se reducen a fuego lento y las guarniciones se preparan en el momento del pedido. Eso es lo que hace que cada plato tarde un poco más, y que valga la pena esperar.</p>
<p>Si alguna vez has visitado nuestra cocina abierta, habrás notado el orden y el silencio que reina cuando el servicio está en marcha. Ese silencio es concentración, no frialdad. Es el sonido de alguien que ama lo que hace.</p>',
  true,
  now() - interval '5 days'
),
(
  'Temporada de mariscos: qué esperar en el menú de diciembre',
  'temporada-mariscos-menu-diciembre',
  'Diciembre trae los mejores mariscos del Pacífico. Te contamos qué platos especiales incorporamos este mes y por qué vale la pena visitarnos.',
  '<p>El Pacífico colombiano llega a nuestra mesa con todo su sabor en diciembre. Es el mes en que la Paella de Mariscos alcanza su mejor punto: camarones frescos, calamares del día y almejas vivas que llegan directamente de Buenaventura tres veces por semana.</p>
<p>Este mes también incorporamos la <strong>Sopa de mariscos del Pacífico</strong> como plato destacado de la semana. Una receta que combina el coco, el ají dulce y el limón Tahití en un caldo que reconforta y sorprende al mismo tiempo.</p>
<p>Si vienes en grupo, pregunta por nuestro menú de degustación de temporada: cuatro tiempos diseñados alrededor de la proteína del mar, con maridaje opcional.</p>',
  true,
  now() - interval '2 days'
),
(
  'Cómo hacer una reserva perfecta para tu celebración',
  'como-hacer-reserva-perfecta-celebracion',
  'Consejos prácticos para reservar con tiempo, elegir el mejor horario y personalizar tu experiencia en Sabor al Instante.',
  '<p>Una celebración bien planeada empieza con una reserva bien hecha. En Sabor al Instante puedes reservar directamente desde nuestra web en menos de dos minutos, y aquí te damos los consejos para sacarle el máximo provecho.</p>
<h2>Elige el horario con cuidado</h2>
<p>Los viernes y sábados entre las 7:00 y 8:30 pm son los más solicitados. Si quieres garantizar la mejor mesa, te recomendamos reservar con al menos 48 horas de anticipación. Para grupos de más de ocho personas, llámanos directamente.</p>
<h2>Cuéntanos la ocasión</h2>
<p>En el campo de notas de la reserva puedes indicarnos si es un cumpleaños, aniversario u ocasión especial. Nuestro equipo preparará una sorpresa pequeña pero significativa para hacer el momento más memorable.</p>
<h2>Cancelaciones</h2>
<p>Entendemos que los planes cambian. Puedes cancelar tu reserva hasta dos horas antes sin ningún costo desde tu perfil en la web.</p>',
  true,
  now() - interval '7 days'
)
ON CONFLICT (slug) DO UPDATE
  SET title        = EXCLUDED.title,
      excerpt      = EXCLUDED.excerpt,
      content      = EXCLUDED.content,
      published    = EXCLUDED.published,
      published_at = EXCLUDED.published_at;


-- ── 3. TESTIMONIOS ────────────────────────────────────────────
-- testimonials no tiene unique constraint; usamos NOT EXISTS para idempotencia.
INSERT INTO testimonials (author_name, content, rating, approved)
SELECT v.author_name, v.content, v.rating, v.approved
FROM (VALUES
  (
    'Mariana Ospina',
    'La Paella de Mariscos es sencillamente la mejor que he probado en Bogotá. Los ingredientes frescos se notan en cada bocado y el servicio es impecable. Volveré pronto.',
    5,
    true
  ),
  (
    'Carlos Restrepo',
    'Vine con mi familia a celebrar el cumpleaños de mi mamá y fue una noche perfecta. El equipo fue muy atento con los detalles que pedimos en la reserva. El Tiramisú de postre, una obra maestra.',
    5,
    true
  ),
  (
    'Valentina Cruz',
    'El ambiente es acogedor y la carta está muy bien pensada. Probé el Thai Curry y me sorprendió la profundidad de sabor. Definitivamente un restaurante que se sale de lo ordinario.',
    4,
    true
  ),
  (
    'Andrés Moreno',
    'Reservar por la web fue súper fácil. Llegamos, la mesa estaba lista y el servicio fue rápido sin sentirse apresurado. El Chocolate Lava Cake cerró la noche de forma perfecta.',
    5,
    true
  )
) AS v(author_name, content, rating, approved)
WHERE NOT EXISTS (
  SELECT 1 FROM testimonials t WHERE t.author_name = v.author_name AND t.content = v.content
);
