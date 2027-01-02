-- Ramos que ya armaron los estudiantes de una universidad sin malla completa
-- (Lucas, 2-1-2027: que cualquier universidad chilena funcione solo por
-- consenso). La app los muestra en el buscador para que dos personas no
-- escriban el mismo ramo con nombres distintos y sus ponderaciones se junten.
--
-- Qué entrega: solo el nombre del ramo, en su forma más repetida, los más
-- reportados primero. Sale de catalog_reports (ponderaciones que la gente ya
-- comparte); nunca user_id, notas, carrera, sección, evaluaciones ni conteos.
--
-- A quién: una cuenta de estudiante de ESA universidad, o una que todavía no
-- termina su registro (el buscador se usa justo ahí, antes de que la nube sepa
-- dónde estudia). Solo universidades_basicas(), sin «otra», que junta
-- instituciones distintas. Cuenta como un ramo en los topes de
-- programas_proteccion.sql, y una cuenta marcada por las trampas no recibe nada.
--
-- Aplicar DESPUÉS de universidades_chile.sql, consenso_periodo.sql y
-- programas_proteccion.sql. Reaplicable; no toca tablas ni datos. La app
-- funciona igual sin esto: el buscador simplemente no los muestra.
begin;

create or replace function public.ramos_de_universidad(p_tenant text)
returns table(ramo text)
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  suyo text; listo boolean; tipo text;
begin
  if uid is null or p_tenant is null or p_tenant = 'otra'
     or not (p_tenant = any (public.universidades_basicas())) then return; end if;
  select u.data->>'tenant', coalesce(u.data->>'onboardingDone', '') = 'true', u.data->>'tipoCuenta'
    into suyo, listo, tipo from public.user_ramos u where u.user_id = uid;
  if tipo = 'profesor' or (coalesce(listo, false) and suyo is distinct from p_tenant) then return; end if;
  if not public.programas_permitir(p_tenant, 'lista de ramos', 'ramo') then return; end if;

  return query
  with reportes as (
    select cr.user_id, btrim(regexp_replace(cr.ramo, '\s+', ' ', 'g')) as nombre,
           coalesce(nullif(cr.ramo_sigla, ''), cr.ramo_norm) as clave, cr.updated_at
      from public.catalog_reports cr
     where cr.tenant = p_tenant
  ), totales as (
    select r.clave, count(distinct r.user_id)::int as n from reportes r group by r.clave
  ), nombres as (
    select distinct on (x.clave) x.clave, x.nombre
      from (select r.clave, r.nombre, count(distinct r.user_id) as veces, max(r.updated_at) as ultima
              from reportes r where char_length(r.nombre) between 2 and 120
             group by r.clave, r.nombre) x
     order by x.clave, x.veces desc, x.ultima desc, x.nombre
  )
  select n.nombre from nombres n join totales t on t.clave = n.clave
   order by t.n desc, n.nombre
   limit 1500;
end;
$$;
revoke all on function public.ramos_de_universidad(text) from public, anon;
grant execute on function public.ramos_de_universidad(text) to authenticated;

commit;
