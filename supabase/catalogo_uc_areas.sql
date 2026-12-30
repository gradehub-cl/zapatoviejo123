-- Aplicar A MANO después de catalogo_uc_secciones.sql. Reaplicable.
-- Área de Formación General de cada curso UC, tal como sale en BuscaCursos, para
-- mostrar en el armador los OFG que calzan con un horario. Datos públicos de
-- cursos, no cuentas: sin FK a auth.users y sin nombres de docentes.
begin;
create table if not exists public.catalogo_uc_areas (
 periodo text not null check(periodo ~ '^20[0-9]{2}-[123]$'),
 area text not null check(length(area) between 2 and 80 and area=btrim(area)),
 sigla text not null check(sigla ~ '^[A-Z][A-Z0-9_]{2,11}$'),
 primary key(periodo,area,sigla)
);
alter table public.catalogo_uc_areas enable row level security;
revoke all on public.catalogo_uc_areas from public,anon,authenticated;
grant select,insert,delete on public.catalogo_uc_areas to service_role;
drop policy if exists catalogo_uc_areas_servicio on public.catalogo_uc_areas;
create policy catalogo_uc_areas_servicio on public.catalogo_uc_areas for all to service_role using(true) with check(true);

-- Reemplaza las áreas de un período con [{sigla,area}]. Solo el secreto o quien
-- corre SQL. Una lista vacía o con mucho menos que lo que había no borra nada.
create or replace function public.catalogo_uc_areas_cargar(p_periodo text,p_filas jsonb)
returns integer language plpgsql security invoker set search_path='' as $$
declare antes integer; ahora integer;
begin
 perform pg_advisory_xact_lock(hashtext('catalogo_uc_areas'),hashtext(p_periodo));
 select count(distinct (btrim(f->>'area'),f->>'sigla')) into ahora from jsonb_array_elements(p_filas) f
  where coalesce(btrim(f->>'area'),'')<>'' and f->>'sigla' is not null;
 select count(*) into antes from public.catalogo_uc_areas where periodo=p_periodo;
 if ahora is null or ahora<1 or ahora<antes*0.5 then raise exception 'áreas incompletas: % de %, no se cambia nada',coalesce(ahora,0),antes;end if;
 delete from public.catalogo_uc_areas where periodo=p_periodo;
 insert into public.catalogo_uc_areas(periodo,area,sigla)
 select distinct p_periodo,btrim(f->>'area'),f->>'sigla' from jsonb_array_elements(p_filas) f
  where coalesce(btrim(f->>'area'),'')<>'' and f->>'sigla' is not null;
 return ahora;
end;$$;
revoke all on function public.catalogo_uc_areas_cargar(text,jsonb) from public,anon,authenticated;
grant execute on function public.catalogo_uc_areas_cargar(text,jsonb) to service_role;

-- Las áreas con algún curso vigente en el período.
create or replace function public.catalogo_uc_areas_publicas(p_periodo text)
returns table(area text) language sql stable security definer set search_path='' as $$
 select distinct a.area from public.catalogo_uc_areas a where a.periodo=p_periodo
  and exists(select 1 from public.catalogo_uc_secciones s where s.periodo=a.periodo and s.sigla=a.sigla and s.vigente)
 order by a.area limit 60;
$$;
revoke all on function public.catalogo_uc_areas_publicas(text) from public,anon,authenticated;
grant execute on function public.catalogo_uc_areas_publicas(text) to anon,authenticated;

-- Las secciones de un área, siempre a través de la RPC que tapa a los docentes
-- que pidieron no aparecer: así hay un solo filtro que mantener.
create or replace function public.catalogo_uc_secciones_area(p_periodo text,p_area text)
returns setof public.catalogo_uc_secciones language sql stable security definer set search_path='' as $$
 select s.* from public.catalogo_uc_areas a
  cross join lateral public.catalogo_uc_secciones_publicas(a.periodo,a.sigla,0) s
 where a.periodo=p_periodo and a.area=p_area order by s.sigla,s.seccion,s.nrc limit 1000;
$$;
revoke all on function public.catalogo_uc_secciones_area(text,text) from public,anon,authenticated;
grant execute on function public.catalogo_uc_secciones_area(text,text) to anon,authenticated;
commit;
