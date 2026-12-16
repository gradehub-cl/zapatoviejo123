-- ¿Esta cuenta ya vio su Wrapped? (Lucas, 2026-12-15)
--
-- La web no abre el Wrapped (es de la app) y mostraba «Tu Wrapped está en la
-- app» incluso a quien ya lo vio en el teléfono. Con esto la web pregunta una
-- vez por sesión y esconde esa tarjeta. Solo responde por la cuenta que llama
-- (auth.uid()) y solo sí/no: nada de pantallas, fechas ni plataforma.
--
-- Lee public.wrapped_vistas (supabase/wrapped_vistas.sql), que solo tiene fila
-- si la persona dejó prendidas las estadísticas de uso: sin fila, la web sigue
-- mostrando la invitación, como antes.
--
-- Aditivo y reaplicable. Si falta, la llamada falla en silencio.
begin;

create or replace function public.wrapped_visto(p_periodo text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
     and p_periodo ~ '^[0-9]{4}-[1-3]$'
     and exists (select 1 from public.wrapped_vistas w where w.user_id = auth.uid() and w.periodo = p_periodo);
$$;
revoke all on function public.wrapped_visto(text) from public, anon, authenticated;
grant execute on function public.wrapped_visto(text) to authenticated;

commit;
