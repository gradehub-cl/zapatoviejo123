-- Informar y calificar al profe de un ramo recién archivado.
--
-- Al cerrar el semestre la persona archiva sus ramos y recién ahí sabe cómo le
-- fue. Del ramo archivado puede opinar, pero de su profe no: profesor_contexto
-- solo busca en los ramos en curso y responde «no sincronizados».
--
-- Qué cambia: si el ramo ya no está en curso, se busca en el semestre archivado
-- de ese período, con la misma función y las mismas reglas con que se opina del
-- ramo (ramo_calificacion_contexto). El período tiene que seguir siendo el
-- vigente: 2026-2 se cierra solo el 1 de marzo, igual que hoy. Un ramo en curso
-- sigue exactamente por el camino de siempre.
--
-- No toca tablas ni datos. Las funciones se reescriben desde su definición
-- actual (pg_get_functiondef), como en opiniones_verano.sql. Si una no tiene la
-- forma esperada se detiene todo y no cambia nada. Reaplicable. Va DESPUÉS de
-- opiniones_verano.sql, calificaciones_etiquetas.sql y denuncias_bloqueos.sql;
-- reaplicar alguno de esos o profesores.sql obliga a volver a aplicar este.
-- La app funciona igual que hoy mientras no esté aplicado.

begin;

do $$ begin
  if to_regprocedure('public.opiniones_periodo_vigente(text)') is null then
    raise exception 'opiniones_profe_archivado: falta aplicar opiniones_verano.sql';
  end if;
end $$;

create or replace function public.profesor_contexto_periodo(p_ramo_id text, p_seccion integer, p_periodo text)
returns table(tenant text, ramo_clave text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if public.opiniones_periodo_vigente(p_periodo) and not exists (
      select 1 from public.user_ramos u
      cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'ramos')='array'
        then u.data->'ramos' else '[]'::jsonb end) r
      where u.user_id=auth.uid() and r->>'id'=p_ramo_id) then
    return query select c.tenant, c.ramo_clave from public.ramo_calificacion_contexto(p_ramo_id,p_seccion,p_periodo) c;
  else
    return query select c.tenant, c.ramo_clave from public.profesor_contexto(p_ramo_id,p_seccion) c;
  end if;
end;
$$;
revoke all on function public.profesor_contexto_periodo(text,integer,text) from public,anon,authenticated;

do $$
declare
  f text;
  p regprocedure;
  def text;
  nuevo text;
  antes constant text := 'public\.profesor_contexto\(p_ramo_id, ?p_seccion\)';
  despues constant text := 'public.profesor_contexto_periodo(p_ramo_id,p_seccion,p_periodo)';
begin
  foreach f in array array[
    'public.profesor_docente_estado(text,integer,text)',
    'public.profesor_docente_informar(text,integer,text,text)',
    'public.profesor_calificacion_estado(text,integer,text)',
    'public.profesor_calificar(text,integer,text,integer,text[],text,text[])',
    'public.profesor_calificacion_borrar(text,integer,text)',
    'public.profesor_etiquetas_sugeridas(text,integer,text)',
    'public.denunciar_opinion_profesor(text,integer,text,text,text)']
  loop
    p := to_regprocedure(f);
    if p is null then raise exception 'opiniones_profe_archivado: falta %', f; end if;
    def := pg_get_functiondef(p);
    continue when strpos(def, despues) > 0;
    nuevo := regexp_replace(def, antes, despues, 'g');
    if (length(nuevo) - length(replace(nuevo, despues, ''))) / length(despues) <> 1 then
      raise exception 'opiniones_profe_archivado: % no tiene la forma esperada; revisar a mano', f;
    end if;
    execute nuevo;
  end loop;
end $$;

commit;
