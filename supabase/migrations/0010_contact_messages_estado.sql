-- 0010_contact_messages_estado.sql · SAB-39 · Estado nuevo/atendido y acceso del admin
alter table public.contact_messages add column if not exists status text not null default 'nuevo';
alter table public.contact_messages add column if not exists attended_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'contact_messages_status_check'
      and conrelid = 'public.contact_messages'::regclass
  ) then
alter table public.contact_messages
    add constraint contact_messages_status_check check (status in ('nuevo', 'atendido'));
end if;
end $$;

-- El listado ordena por fecha descendente: el índice lo hace rápido.
create index if not exists contact_messages_created_at_idx
    on public.contact_messages (created_at desc, id desc);

-- Solo el admin lee y cambia el estado.
drop policy if exists contact_messages_admin_select on public.contact_messages;
create policy contact_messages_admin_select on public.contact_messages
  for select to authenticated using (public.is_admin());

drop policy if exists contact_messages_admin_update on public.contact_messages;
create policy contact_messages_admin_update on public.contact_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
