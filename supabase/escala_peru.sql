-- Perú usa notas de 0 a 20 y varias funciones todavía dan por hecho 1 a 7.
-- Dos problemas distintos:
--   · Las que validan rechazaban un mínimo de 11 o una final de 14: aportes de
--     sílabos, propuestas de agentes y promedios entre amigos. Ahora usan
--     nota_en_escala (panel_escala_notas.sql), según la universidad.
--   · Las estadísticas que cuentan «aprueba con 4» habrían recibido solo los 1
--     a 7 de Perú, o sea reprobados. Perú queda fuera hasta que sepan de
--     escalas, igual que la USM en ramo_finales_escala_valida.
-- Para las universidades chilenas no cambia nada.
--
-- Orden: panel_escala_notas.sql antes que este. Cambia las funciones que ya
-- están en la base, sin reescribirlas desde el archivo. Si después se reaplica
-- uno de sus archivos de origen (catalog_consensus, universidades_reportes,
-- consenso_periodo, pauta_sugerida, pautas_sugeridas, agente_*, amigos_notas,
-- amigos_grupo_notas, curso_posicion, landing_en_vivo o ramo_dificultad), hay
-- que volver a aplicar este.
--
-- Reaplicable. Si una función no tiene la forma esperada, se detiene entera.
begin;

do $$
declare
  c record; r record; def text; nuevo text; vistas integer;
  cuenta constant text := '(select u.data->>''tenant'' from public.user_ramos u where u.user_id=%s)';
begin
  if to_regprocedure('public.nota_en_escala(text,numeric)') is null then
    raise exception 'escala_peru: aplica antes panel_escala_notas.sql';
  end if;
  for c in
    select x.funcion, x.viejo, replace(x.nuevo,'%cuenta%',format(cuenta,x.quien)) as nuevo
    from (values
      ('submit_catalog_report','(e.valor->>''min'')::numeric not between 1 and 7','not public.nota_en_escala(p_tenant,(e.valor->>''min'')::numeric)',''),
      ('submit_catalog_report','(e.valor->>''cap'')::numeric not between 1 and 7','not public.nota_en_escala(p_tenant,(e.valor->>''cap'')::numeric)',''),
      ('submit_catalog_report_periodo','(e.valor->>''min'')::numeric not between 1 and 7','not public.nota_en_escala(p_tenant,(e.valor->>''min'')::numeric)',''),
      ('submit_catalog_report_periodo','(e.valor->>''cap'')::numeric not between 1 and 7','not public.nota_en_escala(p_tenant,(e.valor->>''cap'')::numeric)',''),
      ('pauta_sugerida_datos','f.minimo between 1 and 7','public.nota_en_escala(p_tenant,f.minimo)',''),
      ('pauta_sugerida_datos','f.tope between 1 and 7','public.nota_en_escala(p_tenant,f.tope)',''),
      ('pautas_sugeridas_datos','f.minimo between 1 and 7','public.nota_en_escala(p_tenant,f.minimo)',''),
      ('pautas_sugeridas_datos','f.tope between 1 and 7','public.nota_en_escala(p_tenant,f.tope)',''),
      ('proponer_semestres_agente','(r.v->>''nota'')::numeric not between 1 and 7','not public.nota_en_escala(%cuenta%,(r.v->>''nota'')::numeric)','v_user'),
      ('proponer_datos_ramo_agente','(p_datos->>''notaFinal'')::numeric not between 1 and 7','not public.nota_en_escala(%cuenta%,(p_datos->>''notaFinal'')::numeric)','v_user'),
      ('proponer_programa_agente','(e.valor->>''minimo'')::numeric not between 1 and 7','not public.nota_en_escala(%cuenta%,(e.valor->>''minimo'')::numeric)','v_user'),
      ('publicar_mis_notas','(r ->> ''promedio'')::numeric between 1 and 7','public.nota_en_escala(%cuenta%,(r ->> ''promedio'')::numeric)','uid'),
      ('grupo_resumen_notas','(x ->> ''promedio'')::numeric between 1 and 7','public.nota_en_escala(%cuenta%,(x ->> ''promedio'')::numeric)','m.user_id'),
      ('curso_nota_set','if p_promedio < 1.0 or p_promedio > 7.0 then','if v_tenant like ''pe%'' or p_promedio < 1.0 or p_promedio > 7.0 then',''),
      ('landing_en_vivo_calcular','from public.user_ramos u'||chr(10),'from (select * from public.user_ramos where coalesce(data->>''tenant'','''') not like ''pe%'') u'||chr(10),''),
      ('ramo_finales_escala_valida','and p_tenant <> ''usm''','and p_tenant <> ''usm'' and p_tenant not like ''pe%''','')
    ) as x(funcion,viejo,nuevo,quien)
  loop
    vistas := 0;
    for r in
      select p.oid, p.prosrc from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='public' and p.proname=c.funcion
    loop
      -- consenso_periodo.sql deja submit_catalog_report como puente: valida la otra.
      if position(c.nuevo in r.prosrc) > 0
         or (c.funcion='submit_catalog_report' and position('submit_catalog_report_periodo' in r.prosrc) > 0) then
        vistas := vistas+1; continue;
      end if;
      if position(c.viejo in r.prosrc) = 0 then continue; end if;
      def := pg_get_functiondef(r.oid);
      nuevo := replace(def,c.viejo,c.nuevo);
      execute nuevo;
      vistas := vistas+1;
    end loop;
    -- Una función que todavía no existe no estorba; una que cambió de forma, sí.
    if vistas = 0 and exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
                              where n.nspname='public' and p.proname=c.funcion) then
      raise exception 'escala_peru: % no tiene la forma esperada; revisar a mano', c.funcion;
    end if;
  end loop;
end $$;

commit;
