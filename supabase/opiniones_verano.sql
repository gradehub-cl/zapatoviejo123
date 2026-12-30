-- Opinar del ramo e informar o calificar al profe también en TAV / verano.
--
-- Las tablas de opiniones y sus funciones solo aceptaban los semestres
-- «2026-1» y «2026-2». Un ramo de verano es de «2027-v» (el mismo código que
-- ya usan los reportes de ponderaciones y las notas finales), así que la app
-- no tenía cómo guardar su opinión ni su profesor.
--
-- Qué cambia:
--   1. Los checks de período de ramo_calificaciones, profesor_aportes y
--      profesor_calificaciones aceptan además «AAAA-v». Es un superconjunto:
--      ninguna fila existente queda fuera ni se modifica.
--   2. En verano se puede informar y calificar en «AAAA-v», entre el 1 de
--      diciembre y el último día de febrero, y solo desde una cuenta que lo
--      tiene marcado. El semestre vigente sigue aceptándose igual que antes.
--   3. Un ramo archivado como «TAV 2027» o «Verano 2027» se puede opinar.
--   4. El verano se ordena antes del primer semestre de su año. Como texto,
--      «2027-v» quedaba después de «2027-2» y ganaba como «la más reciente».
--
-- Lo de verano se guarda con su propio período. En el resumen del ramo cuenta
-- igual que cualquier otro semestre, como ya pasa con las notas finales.
--
-- Igual que opiniones_todas_universidades.sql, las funciones se reescriben
-- desde su definición actual (pg_get_functiondef). Si una no tiene la forma
-- esperada se detiene todo y no cambia nada. Reaplicable. Va DESPUÉS de
-- ramo_dificultad.sql, opiniones_todas_universidades.sql y
-- profesor_etiquetas_publicas.sql, y ANTES de publicar la app que lo usa.
-- Reaplicar profesores.sql lo deshace en parte: después hay que volver a
-- aplicar opiniones_todas_universidades.sql y este archivo.

begin;

do $$ begin
  if to_regprocedure('public.opiniones_tenant_valido(text)') is null
     or to_regprocedure('public.ramo_finales_periodo(text)') is null
     or to_regprocedure('public.ramo_finales_orden(text)') is null then
    raise exception 'opiniones_verano: falta aplicar ramo_dificultad.sql u opiniones_todas_universidades.sql';
  end if;
end $$;

create or replace function public.opiniones_periodo_valido(p_periodo text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_periodo ~ '^20[0-9]{2}-[12v]$', false);
$$;

-- El verano en curso, o null fuera de temporada. En diciembre ya es el del año
-- que viene, igual que finDeVerano() en la app.
create or replace function public.opiniones_verano_actual()
returns text language sql stable set search_path = '' as $$
  select case when extract(month from d) = 12 then (extract(year from d)::int+1)::text||'-v'
    when extract(month from d) <= 2 then extract(year from d)::int::text||'-v' end
  from (select current_timestamp at time zone 'America/Santiago' as d) fecha;
$$;

-- ¿Esta cuenta puede informar o calificar un ramo en curso con este período?
-- El semestre vigente, siempre. El verano, solo si la cuenta lo tiene marcado
-- o sus ramos ya son de ese período.
create or replace function public.opiniones_periodo_vigente(p_periodo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(p_periodo = public.profesor_periodo_actual(), false)
    or (coalesce(p_periodo = public.opiniones_verano_actual(), false) and exists (
      select 1 from public.user_ramos u where u.user_id = auth.uid()
        and (u.data->'verano'->>'hasta' = left(p_periodo,4)||'-03-01' or u.data->>'periodoRamos' = p_periodo)));
$$;

revoke all on function public.opiniones_periodo_valido(text) from public,anon,authenticated;
revoke all on function public.opiniones_verano_actual() from public,anon,authenticated;
revoke all on function public.opiniones_periodo_vigente(text) from public,anon,authenticated;

-- Peso de una opinión: medio semestre entre el verano y sus vecinos. Los pesos
-- de los semestres no cambian.
create or replace function public.calificacion_peso(p_periodo text,p_externa boolean)
returns numeric language sql stable set search_path = '' as $$
 select (case when coalesce(p_externa,false) then 0.5 else 1.0 end)
  *case when public.opiniones_periodo_valido(p_periodo) then greatest(0.25,power(0.8::numeric,greatest(0,
    (split_part(a.actual,'-',1)::int*2+split_part(a.actual,'-',2)::int)
   -(split_part(p_periodo,'-',1)::int*2+case split_part(p_periodo,'-',2) when 'v' then 0.5 else split_part(p_periodo,'-',2)::numeric end)))) else 0.25 end
 from (select public.profesor_periodo_actual() as actual) a;
$$;
revoke all on function public.calificacion_peso(text,boolean) from public,anon,authenticated;

do $$
declare
  r record;
  c record;
  p regprocedure;
  def text;
  nuevo text;
begin
  -- 1) Checks de período.
  for r in
    select k.conrelid::regclass as tabla, k.conname
    from pg_constraint k
    where k.contype = 'c'
      and k.conrelid in ('public.ramo_calificaciones'::regclass,
        'public.profesor_aportes'::regclass, 'public.profesor_calificaciones'::regclass)
      and pg_get_constraintdef(k.oid) like '%(periodo ~ %'
      and pg_get_constraintdef(k.oid) not like '%[12v]%'
  loop
    execute format('alter table %s drop constraint %I, add constraint %I check (periodo ~ ''^20[0-9]{2}-[12v]$'')',
      r.tabla, r.conname, r.conname);
  end loop;

  -- 2) Funciones: cada fila es un cambio exacto y cuántas veces aparece.
  for c in
    select * from (values
      ('public.profesor_docente_informar(text,integer,text,text)', 1,
       'p_periodo is distinct from public.profesor_periodo_actual()',
       'not public.opiniones_periodo_vigente(p_periodo)'),
      ('public.profesor_calificar(text,integer,text,integer,text[],text,text[])', 1,
       'p_periodo is distinct from public.profesor_periodo_actual()',
       'not public.opiniones_periodo_vigente(p_periodo)'),
      ('public.profesor_calificacion_estado(text,integer,text)', 2,
       'p_periodo=public.profesor_periodo_actual()',
       'public.opiniones_periodo_vigente(p_periodo)'),
      ('public.ramo_calificacion_contexto(text,integer,text)', 1,
       'where p_periodo=public.profesor_periodo_actual()',
       'where public.opiniones_periodo_vigente(p_periodo)'),
      ('public.ramo_calificacion_contexto(text,integer,text)', 1,
       'p_periodo !~ ''^20[0-9]{2}-[12]$''',
       'not public.opiniones_periodo_valido(p_periodo)'),
      ('public.ramo_calificacion_contexto(text,integer,text)', 1,
       'p_periodo>public.profesor_periodo_actual()',
       '(public.ramo_finales_orden(p_periodo)>public.ramo_finales_orden(public.profesor_periodo_actual()) and p_periodo is distinct from public.opiniones_verano_actual())'),
      ('public.ramo_calificacion_contexto(text,integer,text)', 1,
       'where h->>''label''=p_periodo',
       'where public.ramo_finales_periodo(h->>''label'')=p_periodo'),
      ('public.ramo_resumen_publico(text,text)', 1,
       'order by k.user_id,k.periodo desc,k.actualizada desc',
       'order by k.user_id,public.ramo_finales_orden(k.periodo) desc,k.actualizada desc'),
      ('public.ramo_etiquetas_sugeridas(text,integer,text)', 1,
       'order by k.user_id,k.periodo desc,k.actualizada desc',
       'order by k.user_id,public.ramo_finales_orden(k.periodo) desc,k.actualizada desc'),
      ('public.profesor_buscar_ramos(text,text)', 1,
       'order by p.ramo_clave,public.profesor_normalizar(p.docente),p.periodo desc',
       'order by p.ramo_clave,public.profesor_normalizar(p.docente),public.ramo_finales_orden(p.periodo) desc')
    ) t(funcion, veces, antes, despues)
  loop
    p := to_regprocedure(c.funcion);
    if p is null then raise exception 'opiniones_verano: falta %', c.funcion; end if;
    def := pg_get_functiondef(p);
    continue when strpos(def, c.antes) = 0 and strpos(def, c.despues) > 0;
    nuevo := replace(def, c.antes, c.despues);
    if (length(def) - length(replace(def, c.antes, ''))) / length(c.antes) <> c.veces then
      raise exception 'opiniones_verano: % no tiene la forma esperada; revisar a mano', c.funcion;
    end if;
    execute nuevo;
  end loop;
end $$;

commit;
