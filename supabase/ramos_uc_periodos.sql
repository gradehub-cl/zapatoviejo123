-- Aplicar A MANO. Reaplicable. En qué períodos apareció cada ramo UC en
-- BuscaCursos, para «Planifica tu carrera»: un ramo que solo sale en los
-- segundos semestres no se puede planificar para el primero.
--
-- Solo lee public.catalogo_uc_secciones (oferta de cursos, sin datos de
-- cuentas) y entrega siglas y períodos: ni secciones ni docentes, así que no
-- pasa por profesor_ocultos. Cuenta también las secciones que ya no están
-- vigentes: el ramo se ofreció igual. La TAV («-3») no cuenta.
--
-- `leidos` dice cuántas secciones hay de cada período: el cliente solo
-- concluye algo si leyó completo un primer y un segundo semestre.
begin;
create or replace function public.ramos_uc_periodos(p_siglas text[])
returns jsonb language sql stable security definer set search_path='' as $$
 with pedidas as (
  select distinct upper(btrim(x)) as sigla
  from unnest(p_siglas[1:200]) x where upper(btrim(x)) ~ '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$'
 ), vistas as (
  select s.sigla,s.periodo from public.catalogo_uc_secciones s
  join pedidas p on p.sigla=s.sigla
  where s.periodo ~ '-[12]$' group by s.sigla,s.periodo
 )
 select jsonb_build_object(
  'leidos',coalesce((select jsonb_object_agg(l.periodo,l.n) from (
    select periodo,count(*) as n from public.catalogo_uc_secciones where periodo ~ '-[12]$' group by periodo) l),'{}'::jsonb),
  'siglas',coalesce((select jsonb_object_agg(v.sigla,v.periodos) from (
    select sigla,jsonb_agg(periodo order by periodo) as periodos from vistas group by sigla) v),'{}'::jsonb));
$$;
revoke all on function public.ramos_uc_periodos(text[]) from public,anon,authenticated;
grant execute on function public.ramos_uc_periodos(text[]) to authenticated;
commit;
