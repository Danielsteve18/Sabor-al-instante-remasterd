-- 0010_testimonios_orden.sql
-- SAB-42: orden configurable de testimonios.
-- El estado publicado/oculto ya existe como `approved`; solo falta el orden.
-- Ya aplicada en Supabase (en su historial figura como `0008_testimonios_orden`): no volver a ejecutarla.

alter table public.testimonials
  add column if not exists sort_order integer not null default 0;

-- Los existentes conservan el orden de creación.
update public.testimonials set sort_order = id where sort_order = 0;

create index if not exists testimonials_sort_order_idx
  on public.testimonials (sort_order, id);

comment on column public.testimonials.sort_order is
  'Orden de aparición en el sitio (menor primero). Lo edita el admin.';
comment on column public.testimonials.approved is
  'true = publicado, false = oculto.';
