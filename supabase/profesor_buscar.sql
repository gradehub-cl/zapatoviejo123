-- Buscar ramos por profe (Lucas, 2026-12-14): «Buscar ramos y profes» de la
-- app. Devuelve los ramos donde un docente ya tiene consenso público en alguna
-- sección (profesor_docente_publico: tres cuentas que coinciden, sin ocultos).
-- No devuelve opiniones ni conteos: esos los da ramo_resumen_publico con su
-- piso de cinco cuentas. Aplicar después de profesores.sql. Reaplicable.
begin;

create or replace function public.profesor_buscar_ramos(p_tenant text,p_q text)
returns table(ramo_clave text,docente text,periodo text)
language plpgsql stable security definer set search_path = '' as $$
declare q text:=public.profesor_normalizar(left(coalesce(p_q,''),80));
begin
 if auth.uid() is null then raise exception 'sin sesión'; end if;
 if p_tenant is null or p_tenant not in ('uc','fen','uai','uandes','udd','udp','unab')
    or char_length(q)<3 then return; end if;
 return query
 with secciones as materialized (
  -- Solo secciones donde alguien escribió un nombre que calza con la búsqueda;
  -- las más recientes primero y con tope, para que un apellido común no
  -- recorra toda la tabla.
  select distinct a.ramo_clave,a.seccion,a.periodo from public.profesor_aportes a
  where a.tenant=p_tenant and strpos(public.profesor_normalizar(a.nombre),q)>0
  order by a.periodo desc,a.ramo_clave,a.seccion limit 80
 ),
 publicos as (
  select s.ramo_clave,s.periodo,public.profesor_docente_publico(p_tenant,s.ramo_clave,s.seccion,s.periodo) as docente
  from secciones s
 )
 select distinct on (p.ramo_clave,public.profesor_normalizar(p.docente)) p.ramo_clave,p.docente,p.periodo
 from publicos p
 where p.docente is not null and strpos(public.profesor_normalizar(p.docente),q)>0
 order by p.ramo_clave,public.profesor_normalizar(p.docente),p.periodo desc
 limit 20;
end;
$$;

revoke all on function public.profesor_buscar_ramos(text,text) from public,anon,authenticated;
grant execute on function public.profesor_buscar_ramos(text,text) to authenticated;

commit;
