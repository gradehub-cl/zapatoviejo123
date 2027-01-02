-- El panel de alumnos del profesor compara notas en la escala de la
-- universidad de cada alumno, no en 1 a 7 fijo.
--
-- Las comparaciones del panel descartaban toda nota fuera de 1 a 7. Con un
-- alumno USM (0 a 100, aprueba con 55) eso borraba casi todas sus notas y las
-- de su curso: sin promedio de GradeHub por evaluación, sin percentiles y sin
-- «Alumnos que partieron igual», que además rechazaba cualquier rango sobre 7.
--
--   1. `nota_en_escala(tenant, nota)`: la escala de GH_REGLAS_NOTA_POR_TENANT
--      en el servidor. 1 a 7 salvo las universidades de la lista.
--      tests/panel-escala-notas-sql.test.js la compara con el motor.
--   2. Las cuatro funciones del panel se reescriben desde su definición
--      actual (pg_get_functiondef), cambiando solo el filtro de escala, como
--      universidades_udp_unab.sql. Si una no tiene la forma esperada, se
--      detiene todo: mejor un error que una función a medias.
--
-- Reaplicable: lo que ya usa nota_en_escala se salta. Los archivos de origen
-- (profesor_alumnos.sql, panel_percentiles.sql, panel_grupos_parecidos.sql)
-- ya traen el cambio, así que reaplicarlos después no lo deshace. En una base
-- nueva va DESPUÉS de profesor_alumnos.sql y ANTES de panel_percentiles.sql.
-- Para alumnos de 1 a 7 no cambia ningún resultado.

begin;

create or replace function public.nota_en_escala(p_tenant text,p_nota numeric)
returns boolean language sql immutable set search_path='' as $$
 select p_nota between coalesce(min(e.minimo),1) and coalesce(min(e.maximo),7)
 from (values('usm',0,100),('pepucp',0,20),('peulima',0,20),('peup',0,20),('peutp',0,20),('peupc',0,20)) e(tenant,minimo,maximo) where e.tenant=p_tenant;
$$;
revoke all on function public.nota_en_escala(text,numeric) from public,anon,authenticated;

do $$
declare r record;def text;nuevo text;
begin
 for r in
  select p.oid,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.prosrc not like '%nota_en_escala%'
   and p.proname in ('comparacion_ramo_profesor','notas_comparables_panel','percentiles_alumno','grupos_parecidos_profesor')
 loop
  def:=pg_get_functiondef(r.oid);
  nuevo:=case r.proname
   when 'comparacion_ramo_profesor' then replace(def,
    'and (n->>''valor'')::numeric between 1 and 7',
    'and public.nota_en_escala(v_tenant, (n->>''valor'')::numeric)')
   when 'notas_comparables_panel' then replace(def,
    'then (n->>''valor'')::numeric between 1 and 7 else false end',
    'then public.nota_en_escala(p_tenant,(n->>''valor'')::numeric) else false end')
   when 'percentiles_alumno' then replace(def,
    'if v<1 or v>7 then continue;end if;',
    'if not public.nota_en_escala(t,v) then continue;end if;')
   when 'grupos_parecidos_profesor' then replace(replace(def,
    'p_min<1 or p_max>7 or ',''),
    'select data into datos from public.user_ramos where user_id=pa.alumno_id;t=datos->>''tenant'';',
    'select data into datos from public.user_ramos where user_id=pa.alumno_id;t=datos->>''tenant'';'||chr(10)
    ||' if not public.nota_en_escala(t,p_min) or not public.nota_en_escala(t,p_max) then raise exception ''rango inválido'';end if;')
  end;
  if nuevo=def or nuevo not like '%nota_en_escala%' or nuevo ~ 'between 1 and 7|v>7|p_max>7' then
   raise exception 'panel_escala_notas: % no tiene la forma esperada; revisar a mano',r.proname;
  end if;
  execute nuevo;
 end loop;
end $$;

commit;
