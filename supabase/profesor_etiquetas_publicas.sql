-- Lo que dicen del profe en su ficha (Lucas, 2026-12-18: «facilidad claramente
-- no es un adjetivo para un profesor; ahí hay que poner otra cosa que salga de
-- la encuesta del profesor»).
--
-- La encuesta del profe («Calificar profesor») tiene dos preguntas: las
-- estrellas («¿Cómo era como profe?») y hasta tres etiquetas de una lista
-- cerrada (Motiva, Paciente, Exigente…). ramo_resumen_publico ya publicaba las
-- estrellas de cada profe; desde acá, junto a ellas, también cuántas personas
-- marcaron cada etiqueta de la lista y las escritas a mano (`otros`) que
-- escriben igual tres cuentas o más (sin contar tildes, mayúsculas ni espacios),
-- como en el resumen del ramo: son texto libre, así que no bajan de 3.
--
-- Mismo piso y mismas personas que las estrellas: una calificación por cuenta
-- (la más reciente), profes ocultos fuera, desde ramo_piso_publicacion().
-- No toca tablas ni datos: solo agrega la clave `etiquetas` al objeto
-- `estrellas` de cada docente. La app 1.0 la ignora.
--
-- Igual que opiniones_todas_universidades.sql, parte de lo que HAY en
-- producción (pg_get_functiondef) y cambia solo ese pedazo; si no encuentra la
-- forma esperada, se detiene todo. Reaplicable. Reaplicar después
-- ramo_calificaciones.sql o ramo_calificaciones_externas.sql lo deshace: en ese
-- caso hay que reaplicar opiniones_todas_universidades.sql y luego este.

begin;

create or replace function public.profesor_etiquetas_resumen(p_listas jsonb)
returns jsonb language sql stable set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',t.e,'n',t.n) order by t.n desc,t.e),'[]'::jsonb)
 from (
  select e,count(*)::integer as n
  from jsonb_array_elements(case when jsonb_typeof(p_listas)='array' then p_listas else '[]'::jsonb end) l,
   jsonb_array_elements_text(case when jsonb_typeof(l)='array' then l else '[]'::jsonb end) e
  where e = any (public.profesor_etiquetas_validas())
  group by e having count(*)>=public.ramo_piso_publicacion()
  order by n desc,e limit 6
 ) t;
$$;
revoke all on function public.profesor_etiquetas_resumen(jsonb) from public,anon,authenticated;

create or replace function public.profesor_escritas_resumen(p_listas jsonb)
returns jsonb language sql stable set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object('texto',t.texto,'n',t.n) order by t.n desc,t.k),'[]'::jsonb)
 from (
  select public.profesor_normalizar(x.e) as k,mode() within group (order by x.e) as texto,count(distinct x.i)::integer as n
  from (select l.i,e from jsonb_array_elements(case when jsonb_typeof(p_listas)='array' then p_listas else '[]'::jsonb end) with ordinality l(v,i),
         jsonb_array_elements_text(case when jsonb_typeof(l.v)='array' then l.v else '[]'::jsonb end) e) x
  where char_length(public.profesor_normalizar(x.e))>0
  group by public.profesor_normalizar(x.e) having count(distinct x.i)>=3
  order by n desc,k limit 6
 ) t;
$$;
revoke all on function public.profesor_escritas_resumen(jsonb) from public,anon,authenticated;

do $$
declare
  p regprocedure := to_regprocedure('public.ramo_resumen_publico(text,text)');
  def text;
  nuevo text;
begin
  if p is null then raise exception 'profesor_etiquetas_publicas: falta ramo_resumen_publico'; end if;
  def := pg_get_functiondef(p);
  if def like '%profesor_etiquetas_resumen%' then return; end if;
  -- Cada fila de una persona trae también sus etiquetas…
  nuevo := regexp_replace(def,
    'select distinct on \(k\.user_id\) k\.estrellas(\s+from public\.profesor_calificaciones k)',
    'select distinct on (k.user_id) k.estrellas, k.etiquetas, k.otros\1');
  -- …y el objeto de estrellas las cuenta.
  nuevo := regexp_replace(nuevo,
    'jsonb_build_object\(''total'',count\(\*\),''promedio'',round\(avg\(u\.estrellas\),1\)\)',
    'jsonb_build_object(''total'',count(*),''promedio'',round(avg(u.estrellas),1),''etiquetas'',public.profesor_etiquetas_resumen(jsonb_agg(to_jsonb(u.etiquetas))),''escritas'',public.profesor_escritas_resumen(jsonb_agg(to_jsonb(u.otros))))');
  if nuevo = def or nuevo not like '%k.estrellas, k.etiquetas, k.otros%' or nuevo not like '%profesor_etiquetas_resumen(jsonb_agg%' then
    raise exception 'profesor_etiquetas_publicas: ramo_resumen_publico no tiene la forma esperada; revisar a mano';
  end if;
  execute nuevo;
end $$;

commit;
