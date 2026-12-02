-- 0007_daily_offers_vigencia.sql · SAB-28 · Ofertas visibles solo en su día
-- El público ve solo ofertas activas de HOY (hora de Colombia); el admin ve todas.
-- Se eliminan políticas sobrantes del repo anterior: una de lectura con "true"
-- dejaba ver ofertas vencidas e inactivas (las políticas SELECT se combinan con OR).
drop policy if exists ofertas_lectura_publica on public.daily_offers;
drop policy if exists ofertas_admin_total on public.daily_offers;

drop policy if exists daily_offers_select on public.daily_offers;
create policy daily_offers_select on public.daily_offers
  for select
                                using (
                                (active and offer_date = (now() at time zone 'America/Bogota')::date)
                                or public.is_admin()
                                );
