-- Ramos y profes en TODAS las universidades (Lucas, 2026-12-16: «para todas
-- ya debería funcionar el buscador de profes y ramos»).
--
-- Las opiniones de ramos y profes guardaban la lista de las siete
-- universidades con catálogo en checks de tabla y en cuatro funciones. Este
-- archivo cambia esa lista por `opiniones_tenant_valido(tenant)`: las siete de
-- siempre más `universidades_basicas()` (universidades_chile.sql). Es un
-- superconjunto: ninguna fila existente queda fuera. «otra» queda fuera porque
-- junta cuentas de universidades distintas.
--
-- Igual que universidades_udp_unab.sql, parte de lo que HAY en producción:
--   1. Los checks de tenant de las cinco tablas de opiniones se vuelven a crear
--      con el mismo nombre.
--   2. Las cuatro funciones se reescriben desde su definición actual
--      (pg_get_functiondef), cambiando solo la lista. Si una no tiene el
--      patrón esperado, se detiene todo: mejor un error que una función a medias.
-- Al final baja los pisos (Lucas 16-12): opiniones y estrellas desde 1, notas
-- finales desde 5; desde 17-12 notas finales desde 3 y etiquetas desde 1.
--
-- Reaplicable: lo que ya usa opiniones_tenant_valido se salta. Reaplicar después
-- profesores.sql o profesor_buscar.sql vuelve a la lista de siete: en ese caso
-- hay que reaplicar este archivo. ramo_calificaciones.sql,
-- calificaciones_etiquetas.sql y ramo_calificaciones_externas.sql se detienen
-- solos si este ya está aplicado. Va DESPUÉS de
-- universidades_chile.sql y de ramo_calificaciones_externas.sql, y ANTES de
-- mergear la PR que abre Ramos y profes a todas las universidades.

begin;

create or replace function public.opiniones_tenant_valido(p_tenant text)
returns boolean language sql immutable set search_path='' as $$
 -- «otra» junta cuentas de universidades distintas: sus ramos no se mezclan.
 select p_tenant is not null and p_tenant not in ('otra','peotra') and (p_tenant = any (array['uc','fen','uai','uandes','udd','udp','unab'])
  or p_tenant = any (public.universidades_basicas()));
$$;
revoke all on function public.opiniones_tenant_valido(text) from public,anon;
grant execute on function public.opiniones_tenant_valido(text) to authenticated;

do $$
declare
  r record;
  f text;
  p regprocedure;
  def text;
  nuevo text;
  lista constant text := '\(''uc'',''fen'',''uai'',''uandes'',''udd'',''udp'',''unab''\)';
  operando constant text := '([a-z_][a-z_0-9.]*(->>''[a-z]+'')?)';
begin
  -- 1) Checks de tenant de las tablas de opiniones.
  for r in
    select c.conrelid::regclass as tabla, c.conname, pg_get_constraintdef(c.oid) as def
    from pg_constraint c
    where c.contype = 'c'
      and c.conrelid in ('public.ramo_calificaciones'::regclass, 'public.ramo_calificaciones_externas'::regclass,
        'public.profesor_aportes'::regclass, 'public.profesor_calificaciones'::regclass, 'public.profesor_ocultos'::regclass)
      and pg_get_constraintdef(c.oid) like '%(tenant %'
      and pg_get_constraintdef(c.oid) like '%''unab''::text%'
  loop
    execute format('alter table %s drop constraint %I, add constraint %I check (public.opiniones_tenant_valido(tenant))',
      r.tabla, r.conname, r.conname);
  end loop;

  -- 2) Funciones con la lista escrita.
  foreach f in array array['public.ramo_resumen_publico(text,text)','public.profesor_buscar_ramos(text,text)',
    'public.ramo_calificacion_contexto(text,integer,text)','public.profesor_contexto(text,integer)'] loop
    p := to_regprocedure(f);
    if p is null then raise exception 'opiniones_todas_universidades: falta %', f; end if;
    def := pg_get_functiondef(p);
    continue when def like '%opiniones_tenant_valido%';
    nuevo := regexp_replace(def, operando || ' not in ' || lista, 'not public.opiniones_tenant_valido(\1)', 'g');
    nuevo := regexp_replace(nuevo, operando || ' in ' || lista, 'public.opiniones_tenant_valido(\1)', 'g');
    if nuevo = def or nuevo like '%''udp'',''unab''%' then
      raise exception 'opiniones_todas_universidades: % no tiene la forma esperada; revisar a mano', f;
    end if;
    execute nuevo;
  end loop;

  -- Lo de antes sigue igual y lo nuevo entra; si no, no se confirma nada.
  if not public.opiniones_tenant_valido('uc') or not public.opiniones_tenant_valido('usach')
     or public.opiniones_tenant_valido('nada') or public.opiniones_tenant_valido('otra') or public.opiniones_tenant_valido(null) then
    raise exception 'opiniones_todas_universidades: opiniones_tenant_valido no quedó como se esperaba';
  end if;
end $$;

commit;

-- ─── Pisos (Lucas, 2026-12-16) ───────────────────────────────────────────────
-- Opiniones y estrellas desde 1 persona (antes 2 y 3); notas finales desde 3
-- (antes 10, y 5 el 16-12; Lucas 17-12: «desde 3 se muestre el promedio»). Lucas eligió esto sabiendo que con 1 se ve la respuesta de una
-- persona y que con pocas notas sube el riesgo de deducir la de otro; la
-- protección «contra la resta» de ramo_dificultad sigue, ahora con piso 3.
-- La cuenta de nombres para el consenso de un docente (3 cuentas) no cambia.
begin;

create or replace function public.ramo_piso_publicacion()
returns integer language sql immutable set search_path = '' as $$ select 1; $$;
create or replace function public.ramo_finales_piso()
returns integer language sql immutable set search_path = '' as $$ select 3; $$;
revoke all on function public.ramo_piso_publicacion() from public,anon,authenticated;
revoke all on function public.ramo_finales_piso() from public,anon,authenticated;

-- Las estrellas de cada profe en ramo_resumen_publico tenían su propio 3.
do $$
declare
  p regprocedure := to_regprocedure('public.ramo_resumen_publico(text,text)');
  def text;
  nuevo text;
begin
  def := pg_get_functiondef(p);
  if def not like '%having count(*)>=public.ramo_piso_publicacion()) as estrellas%' then
    nuevo := replace(def, 'having count(*)>=3) as estrellas', 'having count(*)>=public.ramo_piso_publicacion()) as estrellas');
    if nuevo = def then
      raise exception 'opiniones_todas_universidades: las estrellas de ramo_resumen_publico no tienen la forma esperada';
    end if;
    execute nuevo;
  end if;
end $$;

-- Las etiquetas del resumen (lista cerrada) pedían 2 cuentas aunque el resumen
-- ya saliera con 1 (Lucas 17-12: «desde una reseña ya se muestre todo»). Las
-- escritas a mano siguen pidiendo 3: son texto libre sin revisar.
do $$
declare
  p regprocedure := to_regprocedure('public.ramo_resumen_bloque(jsonb)');
  def text;
  nuevo text;
begin
  def := pg_get_functiondef(p);
  if def not like '%group by e having count(distinct f.u)>=public.ramo_piso_publicacion() order by n desc,e limit 6%' then
    nuevo := replace(def, 'group by e having count(distinct f.u)>=2 order by n desc,e limit 6',
                          'group by e having count(distinct f.u)>=public.ramo_piso_publicacion() order by n desc,e limit 6');
    if nuevo = def then
      raise exception 'opiniones_todas_universidades: las etiquetas de ramo_resumen_bloque no tienen la forma esperada';
    end if;
    execute nuevo;
  end if;
end $$;

commit;
