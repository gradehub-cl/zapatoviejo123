-- Lo que dicen del profe las opiniones externas, en su ficha (Lucas,
-- 2026-12-19): estrellas y etiquetas de «Calificar profesor». Aplicar A MANO
-- después de ramo_calificaciones_externas.sql, opiniones_todas_universidades.sql
-- y profesor_etiquetas_publicas.sql; luego recargar
-- ramo_calificaciones_externas_facebook.sql. Reaplicable.
--
-- 1. Columnas nuevas en ramo_calificaciones_externas: `estrellas` (1-5) y
--    `profe_etiquetas` (lista cerrada de profesor_etiquetas_validas()). Solo
--    tienen valor si la opinión nombra al profe.
-- 2. ramo_resumen_publico suma esas filas al objeto `estrellas` de cada profe
--    (total, promedio y etiquetas). El promedio de estrellas pasa a ser
--    ponderado igual que la facilidad: app 1, externa 0,5, ×0,8 por semestre
--    de antigüedad (calificacion_peso). Los conteos siguen siendo personas.
--
-- Como profesor_etiquetas_publicas.sql, parte de lo que HAY en producción
-- (pg_get_functiondef) y cambia solo el pedazo de las estrellas; si no
-- encuentra la forma esperada, se detiene todo. Reaplicar después
-- ramo_calificaciones.sql o ramo_calificaciones_externas.sql lo deshace: hay
-- que reaplicar opiniones_todas_universidades.sql, profesor_etiquetas_publicas.sql
-- y este, en ese orden.
begin;

alter table public.ramo_calificaciones_externas add column if not exists estrellas smallint;
alter table public.ramo_calificaciones_externas add column if not exists profe_etiquetas text[] not null default '{}'::text[];
alter table public.ramo_calificaciones_externas drop constraint if exists ramo_calificaciones_externas_estrellas_check;
alter table public.ramo_calificaciones_externas add constraint ramo_calificaciones_externas_estrellas_check
 check (estrellas is null or (estrellas between 1 and 5 and docente is not null));
alter table public.ramo_calificaciones_externas drop constraint if exists ramo_calificaciones_externas_profe_etiquetas_check;
alter table public.ramo_calificaciones_externas add constraint ramo_calificaciones_externas_profe_etiquetas_check
 check (array_position(profe_etiquetas,null) is null and cardinality(profe_etiquetas)<=3
  and profe_etiquetas <@ public.profesor_etiquetas_validas()
  and (cardinality(profe_etiquetas)=0 or docente is not null));

do $$
declare
  p regprocedure := to_regprocedure('public.ramo_resumen_publico(text,text)');
  def text;
  nuevo text;
begin
  if p is null then raise exception 'externas_profe: falta ramo_resumen_publico'; end if;
  def := pg_get_functiondef(p);
  if def like '%externa_w%' then return; end if;
  if def not like '%profesor_etiquetas_resumen%' then
    raise exception 'externas_profe: aplica antes profesor_etiquetas_publicas.sql';
  end if;
  -- Las calificaciones de cuentas llevan su semestre; se les suman las externas
  -- del mismo profe en el mismo ramo.
  nuevo := regexp_replace(def,
    'from \(select distinct on \(k\.user_id\) k\.estrellas, k\.etiquetas, k\.otros(\s+from public\.profesor_calificaciones k.*?order by k\.user_id, k\.actualizada desc)\) u',
    'from ((select distinct on (k.user_id) k.estrellas, k.etiquetas, k.otros, k.periodo as periodo_w, false as externa_w\1)
     union all (select e.estrellas, e.profe_etiquetas, ''{}''::text[], e.periodo, true from public.ramo_calificaciones_externas e
      where e.tenant=p_tenant and e.ramo_clave=clave and e.estrellas is not null and public.profesor_coinciden(e.docente,d.nombre))) u');
  nuevo := replace(nuevo, '''promedio'',round(avg(u.estrellas),1)',
    '''promedio'',round(sum(u.estrellas*public.calificacion_peso(u.periodo_w,u.externa_w))/nullif(sum(public.calificacion_peso(u.periodo_w,u.externa_w)),0),1)');
  if nuevo = def or nuevo not like '%false as externa_w%' or nuevo not like '%calificacion_peso(u.periodo_w%' then
    raise exception 'externas_profe: ramo_resumen_publico no tiene la forma esperada; revisar a mano';
  end if;
  execute nuevo;
end $$;

commit;
