-- Opiniones de ramos que no vienen de una cuenta de GradeHub (Lucas,
-- 2026-12-16): por ahora, las del grupo público de Facebook «Estudiantes UC».
-- Lucas pidió que cuenten «como si fueran estudiantes que calificaron», sin
-- marcarlas distinto en la app, que el piso para mostrar un ramo baje a dos
-- opiniones, y que internamente pesen más las reseñas recientes y las de la
-- app. Aplicar A MANO después de ramo_calificaciones.sql,
-- calificaciones_etiquetas.sql y profesor_buscar.sql. Reaplicable.
--
-- 1. Tabla aparte, sin user_id: no son cuentas, así que nunca se mezclan con
--    ramo_calificaciones (ni con su borrado de cuenta ni con «tu opinión»).
--    Cada fila es una opinión. Sin nombres ni datos de quien opinó.
-- 2. Piso de publicación: de 5 a 2 opiniones (contando las dos fuentes).
-- 3. Pesos: la facilidad y «X de cada 10 lo recomiendan» son promedios
--    ponderados. Una opinión de la app pesa 1 y una externa 0,5; cada semestre
--    de antigüedad multiplica por 0,8 (mínimo 0,25). Los conteos (total,
--    distribuciones, asistencia, etiquetas) siguen siendo conteos reales.
-- 4. ramo_resumen_publico suma las externas al ramo y, si nombraron al profe,
--    a ese profe; profesor_buscar_ramos también las encuentra.
begin;

-- Freno: con opiniones_todas_universidades.sql ya aplicado, este archivo
-- devolvería funciones viejas sin avisar (pisos, universidades, opiniones
-- externas). Un cambio nuevo va en un archivo nuevo, no reaplicando este.
do $$ begin
 if to_regprocedure('public.opiniones_tenant_valido(text)') is not null then
  raise exception '%.sql: la base ya tiene una versión posterior; no se cambió nada', 'ramo_calificaciones_externas';
 end if;
end $$;

create table if not exists public.ramo_calificaciones_externas (
 id bigint generated always as identity primary key,
 fuente text not null check (fuente in ('facebook')),
 -- Para borrar o recargar una tanda completa.
 lote text not null check (char_length(lote) between 1 and 80),
 tenant text not null check (tenant in ('uc','fen','uai','uandes','udd','udp','unab')),
 ramo_clave text not null check (char_length(ramo_clave) between 1 and 200),
 -- El profe que nombró la opinión (nombre y apellido), o null si hablaba del ramo.
 docente text check (docente is null or char_length(docente) between 3 and 120),
 -- Semestre aproximado: el último cerrado a la fecha de la opinión.
 periodo text not null check (periodo ~ '^20[0-9]{2}-[12]$'),
 facilidad smallint check (facilidad between 1 and 5),
 asistencia boolean,
 -- Igual que ramo_calificaciones: 1 = No, 2 = Más o menos, 3 = Sí.
 recomienda_nivel smallint check (recomienda_nivel between 1 and 3),
 etiquetas text[] not null default '{}'::text[]
  check (array_position(etiquetas,null) is null and cardinality(etiquetas)<=3
   and etiquetas <@ array['mucha_lectura','controles_semanales','trabajo_grupo','buen_material',
    'interesante','exigente_justo','proyectos_presentaciones','retroalimentacion_util']::text[]),
 creada timestamptz not null default now(),
 check (facilidad is not null or recomienda_nivel is not null or asistencia is not null or cardinality(etiquetas)>0)
);
create index if not exists ramo_calificaciones_externas_ramo on public.ramo_calificaciones_externas(tenant,ramo_clave);
-- Sin políticas: nadie la lee ni la escribe desde el cliente. Solo la leen las
-- funciones security definer de abajo; se carga a mano con SQL.
alter table public.ramo_calificaciones_externas enable row level security;
revoke all on table public.ramo_calificaciones_externas from public,anon,authenticated;

-- Piso: dos opiniones (Lucas, 2026-12-16). Antes eran cinco cuentas.
create or replace function public.ramo_piso_publicacion()
returns integer language sql immutable set search_path = '' as $$ select 2; $$;

-- Peso de una opinión en los promedios. Interna.
create or replace function public.calificacion_peso(p_periodo text,p_externa boolean)
returns numeric language sql stable set search_path = '' as $$
 select (case when coalesce(p_externa,false) then 0.5 else 1.0 end)
  *case when p_periodo ~ '^20[0-9]{2}-[12]$' then greatest(0.25,power(0.8::numeric,greatest(0,
    (split_part(a.actual,'-',1)::int*2+split_part(a.actual,'-',2)::int)
   -(split_part(p_periodo,'-',1)::int*2+split_part(p_periodo,'-',2)::int)))) else 0.25 end
 from (select public.profesor_periodo_actual() as actual) a;
$$;

-- Resumen de un grupo de opiniones. Igual que en calificaciones_etiquetas.sql,
-- con promedios ponderados y etiquetas desde dos opiniones (las escritas a
-- mano siguen pidiendo tres cuentas: son texto libre).
create or replace function public.ramo_resumen_bloque(p_filas jsonb)
returns jsonb language sql stable set search_path = '' as $$
 with f as materialized (
  select x->>'user_id' as u,(x->>'carga')::int as carga,(x->>'facilidad')::int as facilidad,
   (x->>'asistencia')::boolean as asistencia,
   (x->>'recomienda')::boolean as recomienda,
   coalesce((x->>'recomienda_nivel')::int,case (x->>'recomienda')::boolean when true then 3 when false then 1 end) as nivel,
   case when jsonb_typeof(x->'etiquetas')='array' then x->'etiquetas' else '[]'::jsonb end as etiquetas,
   case when jsonb_typeof(x->'otros')='array' then x->'otros' else '[]'::jsonb end as otros,
   public.calificacion_peso(x->>'periodo',coalesce((x->>'externa')::boolean,false)) as w
  from jsonb_array_elements(case when jsonb_typeof(p_filas)='array' then p_filas else '[]'::jsonb end) x
 )
 select case when (select count(distinct u) from f)<public.ramo_piso_publicacion() then null else jsonb_build_object(
  'total',(select count(*) from f),
  'carga',(select jsonb_agg(jsonb_build_object('opcion',g,'n',(select count(*) from f where carga=g)) order by g) from generate_series(1,4) g),
  'facilidad',(select round(sum(w*facilidad)/nullif(sum(w),0),1) from f where facilidad is not null),
  'facilidad_distribucion',(select jsonb_agg(jsonb_build_object('opcion',g,'n',(select count(*) from f where facilidad=g)) order by g) from generate_series(1,5) g),
  'asistencia',jsonb_build_object('si',(select count(*) from f where asistencia),'no',(select count(*) from f where asistencia=false)),
  'recomiendan_de_10',(select round(sum(w*case when nivel=3 then 10 else 0 end)/nullif(sum(w),0))::integer from f where nivel is not null),
  'mas_o_menos_de_10',(select round(sum(w*case when nivel=2 then 10 else 0 end)/nullif(sum(w),0))::integer from f where nivel is not null),
  'etiquetas',(select coalesce(jsonb_agg(jsonb_build_object('id',e,'n',n) order by n desc,e),'[]'::jsonb)
   from (select e,count(distinct f.u) as n from f,jsonb_array_elements_text(f.etiquetas) e
         group by e having count(distinct f.u)>=2 order by n desc,e limit 6) t),
  'escritas',(select coalesce(jsonb_agg(jsonb_build_object('texto',texto,'n',n) order by n desc,normal),'[]'::jsonb)
   from (select public.profesor_normalizar(t) as normal,mode() within group (order by t) as texto,count(distinct f.u) as n
         from f,jsonb_array_elements_text(f.otros) t group by 1 having count(distinct f.u)>=3 order by n desc,1 limit 3) t)
 ) end;
$$;

-- Igual que en ramo_calificaciones.sql, más las opiniones externas.
create or replace function public.ramo_resumen_publico(p_tenant text,p_ramo_clave text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare resultado jsonb; clave text:=public.profesor_normalizar(p_ramo_clave); piso integer:=public.ramo_piso_publicacion();
begin
 if auth.uid() is null then raise exception 'sin sesión'; end if;
 if p_tenant is null or p_tenant not in ('uc','fen','uai','uandes','udd','udp','unab') or char_length(clave) not between 1 and 200 then
  return jsonb_build_object('disponible',false); end if;
 with contextos as materialized (
  select a.seccion,a.periodo,public.ramo_docente_interno(p_tenant,clave,a.seccion,a.periodo) as docente
  from (select distinct k.seccion,k.periodo from public.ramo_calificaciones k where k.tenant=p_tenant and k.ramo_clave=clave
        union select distinct a.seccion,a.periodo from public.profesor_aportes a where a.tenant=p_tenant and a.ramo_clave=clave) a
 ),
 -- Una sola opinión por cuenta: su respuesta más reciente.
 ultimas as materialized (
  select distinct on (k.user_id) k.*,
   case when a.nombre is null or public.profesor_coinciden(a.nombre,c.docente) then c.docente end as docente,
   exists(select 1 from public.profesor_ocultos o where o.tenant=k.tenant and (
    public.profesor_coinciden(o.nombre,c.docente) or public.profesor_coinciden(o.nombre,a.nombre))) as oculto
  from public.ramo_calificaciones k left join contextos c on c.seccion=k.seccion and c.periodo=k.periodo
  left join public.profesor_aportes a on a.user_id=k.user_id and a.tenant=k.tenant and a.ramo_clave=k.ramo_clave and a.seccion=k.seccion and a.periodo=k.periodo
  where k.tenant=p_tenant and k.ramo_clave=clave
   and not exists(select 1 from public.user_ramos u where u.user_id=k.user_id and u.data->>'tipoCuenta'='profesor')
  order by k.user_id,k.periodo desc,k.actualizada desc
 ),
 externas as materialized (
  select e.*,exists(select 1 from public.profesor_ocultos o where o.tenant=e.tenant and public.profesor_coinciden(o.nombre,e.docente)) as oculto
  from public.ramo_calificaciones_externas e where e.tenant=p_tenant and e.ramo_clave=clave
 ),
 -- Todas las opiniones en la forma que lee ramo_resumen_bloque. Una externa
 -- lleva un id propio en «user_id» para contar como una persona.
 filas as materialized (
  select to_jsonb(u)||jsonb_build_object('externa',false) as j,u.docente,u.oculto from ultimas u
  union all
  select jsonb_build_object('user_id','externa:'||e.id,'periodo',e.periodo,'facilidad',e.facilidad,'asistencia',e.asistencia,
   'recomienda_nivel',e.recomienda_nivel,'etiquetas',to_jsonb(e.etiquetas),'externa',true),e.docente,e.oculto from externas e
 ),
 permiso as (select count(*) filter(where not oculto)>=piso as ok from filas),
 datos as materialized(select f.* from filas f where (select ok from permiso)),
 docentes_app as (
  select min(c.docente) as nombre,public.profesor_normalizar(c.docente) as normal from contextos c
  where c.docente is not null and not exists(select 1 from public.profesor_ocultos o where o.tenant=p_tenant and public.profesor_coinciden(o.nombre,c.docente))
  group by public.profesor_normalizar(c.docente)
 ),
 -- Profes que solo nombran las opiniones externas (si ya están por la app, no
 -- se repiten).
 docentes as (
  select nombre,normal from docentes_app
  union all
  select min(e.docente),public.profesor_normalizar(e.docente) from externas e
  where e.docente is not null and not e.oculto
   and not exists(select 1 from docentes_app d where public.profesor_coinciden(d.nombre,e.docente))
  group by public.profesor_normalizar(e.docente)
 ),
 resumen_docentes as (
  select d.nombre,
   (select jsonb_build_object('total',count(*),'promedio',round(avg(u.estrellas),1))
    from (select distinct on (k.user_id) k.estrellas
      from public.profesor_calificaciones k join public.profesor_aportes a on a.user_id=k.user_id and a.tenant=k.tenant and a.ramo_clave=k.ramo_clave and a.seccion=k.seccion and a.periodo=k.periodo
      where k.tenant=p_tenant and k.ramo_clave=clave and public.profesor_coinciden(a.nombre,d.nombre)
      order by k.user_id, k.actualizada desc) u
    having count(*)>=3) as estrellas,
   public.ramo_resumen_bloque((select jsonb_agg(x.j) from datos x
    where not x.oculto and public.profesor_coinciden(x.docente,d.nombre))) as opiniones
  from docentes d
 )
 select case when not (select ok from permiso) then jsonb_build_object('disponible',false)
 else jsonb_build_object('disponible',true,'piso',piso)
  ||coalesce(public.ramo_resumen_bloque((select jsonb_agg(x.j) from datos x)),'{}'::jsonb)
  ||jsonb_build_object('docentes',(select coalesce(jsonb_agg(jsonb_build_object('nombre',nombre,'estrellas',estrellas,'opiniones',opiniones) order by nombre),'[]'::jsonb) from resumen_docentes)) end into resultado;
 return resultado;
end;
$$;

-- Buscar ramos por profe: también los que solo nombran las opiniones externas.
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
  select distinct a.ramo_clave,a.seccion,a.periodo from public.profesor_aportes a
  where a.tenant=p_tenant and strpos(public.profesor_normalizar(a.nombre),q)>0
  order by a.periodo desc,a.ramo_clave,a.seccion limit 80
 ),
 publicos as (
  select s.ramo_clave,s.periodo,public.profesor_docente_publico(p_tenant,s.ramo_clave,s.seccion,s.periodo) as docente
  from secciones s
  union all
  select e.ramo_clave,e.periodo,e.docente from public.ramo_calificaciones_externas e
  where e.tenant=p_tenant and e.docente is not null and strpos(public.profesor_normalizar(e.docente),q)>0
   and not exists(select 1 from public.profesor_ocultos o where o.tenant=e.tenant and public.profesor_coinciden(o.nombre,e.docente))
 )
 select distinct on (p.ramo_clave,public.profesor_normalizar(p.docente)) p.ramo_clave,p.docente,p.periodo
 from publicos p
 where p.docente is not null and strpos(public.profesor_normalizar(p.docente),q)>0
 order by p.ramo_clave,public.profesor_normalizar(p.docente),p.periodo desc
 limit 20;
end;
$$;

revoke all on function public.ramo_piso_publicacion() from public,anon,authenticated;
revoke all on function public.calificacion_peso(text,boolean) from public,anon,authenticated;
revoke all on function public.ramo_resumen_bloque(jsonb) from public,anon,authenticated;
revoke all on function public.ramo_resumen_publico(text,text) from public,anon,authenticated;
revoke all on function public.profesor_buscar_ramos(text,text) from public,anon,authenticated;
grant execute on function public.ramo_resumen_publico(text,text) to authenticated;
grant execute on function public.profesor_buscar_ramos(text,text) to authenticated;

-- Borrar una tanda completa (A MANO):
-- delete from public.ramo_calificaciones_externas where lote='fb-estudiantes-uc-2026-12';
commit;
