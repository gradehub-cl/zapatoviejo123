-- Secciones de BuscaCursos que pegan los estudiantes (Lucas, 2026-12-26).
-- Aplicar A MANO después de catalogo_uc_secciones.sql y profesores.sql. Reaplicable.
--
-- Cada persona pega lo que ve en BuscaCursos; la app lo lee en su equipo y manda
-- solo los datos de las secciones, nunca el texto pegado. Sirven a quien busca el
-- mismo ramo mientras no tengamos la oferta oficial de ese ramo:
--  · basta una persona para sugerir (regla de Lucas del 5-12), y la app dice que
--    viene de estudiantes; si dos copias difieren, gana la que más se repite;
--  · texto libre no se publica: el nombre sale de catalogo_uc, la sala pide dos
--    personas y un profe se muestra si ya está en BuscaCursos o lo pegaron dos;
--  · los profes que pidieron no aparecer salen como «Sin informar», igual que en
--    catalogo_uc_secciones_publicas.
-- Con FK a auth.users: al borrar la cuenta se va lo que pegó.
begin;
create table if not exists public.uc_secciones_pegadas (
 user_id uuid not null references auth.users(id) on delete cascade,
 periodo text not null check(periodo ~ '^20[0-9]{2}-[123]$'),
 nrc integer not null check(nrc between 1000 and 999999),
 sigla text not null check(sigla ~ '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$'),
 seccion integer not null check(seccion between 1 and 999),
 profesores text[] not null default '{}' check(cardinality(profesores)<=6),
 campus text check(campus in ('San Joaquín','Casa Central','Lo Contador','Oriente','Villarrica','Campus Externo')),
 vacantes_total integer check(vacantes_total between 0 and 9999),
 vacantes_disponibles integer check(vacantes_disponibles between 0 and 9999),
 horario jsonb not null check(jsonb_typeof(horario)='array'),
 salas jsonb not null default '[]',
 pegada_en timestamptz not null default now(),
 primary key(user_id,periodo,nrc)
);
create index if not exists uc_secciones_pegadas_sigla on public.uc_secciones_pegadas(periodo,sigla);
alter table public.uc_secciones_pegadas enable row level security;
-- Sin acceso directo, ni siquiera a lo propio: todo pasa por las dos funciones.
revoke all on public.uc_secciones_pegadas from public,anon,authenticated;

-- Horario en forma canónica, para que dos copias iguales comparen iguales.
-- `p_salas`: con la sala. null si trae algo que no es un horario.
create or replace function public.uc_seccion_horario(p jsonb,p_salas boolean)
returns jsonb language plpgsql immutable set search_path='' as $$
declare h jsonb; r jsonb:='[]'; dias text;
begin
 if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 40 then return null; end if;
 for h in select value from jsonb_array_elements(p) loop
  if jsonb_typeof(h) is distinct from 'object' or jsonb_typeof(h->'dias') is distinct from 'array'
   or coalesce(h->>'modulo','') !~ '^([1-9]|1[0-2])$' or coalesce(h->>'tipo','') !~ '^[A-Z]{2,4}$' then return null; end if;
  select string_agg(distinct d,'' order by d) into dias from jsonb_array_elements_text(h->'dias') d;
  if dias is null or dias !~ '^[DJLMSVW]{1,7}$' then return null; end if;
  r:=r||jsonb_build_array(jsonb_build_object('dias',dias,'modulo',(h->>'modulo')::integer,'tipo',h->>'tipo')
   ||case when p_salas then jsonb_build_object('sala',case when upper(coalesce(h->>'sala','')) ~ '^[A-Z0-9 _.()-]{0,30}$' then upper(coalesce(h->>'sala','')) else '' end) else '{}'::jsonb end);
 end loop;
 return (select jsonb_agg(x order by x->>'tipo',x->>'dias',(x->>'modulo')::integer,x->>'sala') from (select distinct value as x from jsonb_array_elements(r)) d);
end;$$;
revoke all on function public.uc_seccion_horario(jsonb,boolean) from public,anon,authenticated;

-- Guarda lo que pegó quien llama. Una fila rara se salta: no bota el resto.
create or replace function public.uc_secciones_pegar(p_periodo text,p_filas jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); n integer; previas integer;
begin
 if uid is null then raise exception 'Debes haber iniciado sesión'; end if;
 if p_periodo is null or p_periodo !~ '^20[0-9]{2}-[123]$'
  or left(p_periodo,4)::integer not between extract(year from now())::integer-1 and extract(year from now())::integer+1
  then raise exception 'período inválido'; end if;
 if jsonb_typeof(p_filas) is distinct from 'array' or jsonb_array_length(p_filas)>600 then raise exception 'filas inválidas'; end if;
 perform pg_advisory_xact_lock(hashtext('uc_secciones_pegar'),hashtext(uid::text));
 -- Lo que uno pegó en semestres viejos ya no le sirve a nadie.
 delete from public.uc_secciones_pegadas where user_id=uid and pegada_en<now()-interval '200 days';
 select count(*) into previas from public.uc_secciones_pegadas where user_id=uid and periodo=p_periodo;
 insert into public.uc_secciones_pegadas(user_id,periodo,nrc,sigla,seccion,profesores,campus,vacantes_total,vacantes_disponibles,horario,salas,pegada_en)
 select distinct on (f.nrc) uid,p_periodo,f.nrc,f.sigla,f.seccion,f.profesores,f.campus,
   f.total,case when f.total is null then f.libres else least(f.libres,f.total) end,f.horario,f.salas,now()
 from (
  select (e->>'nrc')::integer nrc,e->>'sigla' sigla,(e->>'seccion')::integer seccion,
   array(select left(btrim(x),60) from jsonb_array_elements_text(case when jsonb_typeof(e->'profesores')='array' then e->'profesores' else '[]' end) x
    where btrim(x) ~ '^[[:alpha:]''. -]{3,60}$' limit 6) profesores,
   (select c from unnest(array['San Joaquín','Casa Central','Lo Contador','Oriente','Villarrica','Campus Externo']) c where lower(c)=lower(e->>'campus')) campus,
   case when coalesce(e->>'vacantes_total','') ~ '^[0-9]{1,4}$' then (e->>'vacantes_total')::integer end total,
   case when coalesce(e->>'vacantes_disponibles','') ~ '^[0-9]{1,4}$' then (e->>'vacantes_disponibles')::integer end libres,
   public.uc_seccion_horario(e->'horario',false) horario,public.uc_seccion_horario(e->'horario',true) salas
  from jsonb_array_elements(p_filas) e
  where jsonb_typeof(e)='object' and coalesce(e->>'nrc','') ~ '^[1-9][0-9]{3,5}$' and coalesce(e->>'seccion','') ~ '^[1-9][0-9]{0,2}$'
   and coalesce(e->>'sigla','') ~ '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$'
 ) f join public.catalogo_uc c on c.sigla=f.sigla
 where f.horario is not null
 order by f.nrc limit greatest(0,case when previas>=2000 then 0 else 600 end)
 on conflict(user_id,periodo,nrc) do update set sigla=excluded.sigla,seccion=excluded.seccion,profesores=excluded.profesores,campus=excluded.campus,
  vacantes_total=excluded.vacantes_total,vacantes_disponibles=excluded.vacantes_disponibles,horario=excluded.horario,salas=excluded.salas,pegada_en=now();
 get diagnostics n=row_count;
 return n;
end;$$;
revoke all on function public.uc_secciones_pegar(text,jsonb) from public,anon,authenticated;
grant execute on function public.uc_secciones_pegar(text,jsonb) to authenticated;

-- Las secciones de un ramo según quienes las pegaron. Nada si ya tenemos la
-- oferta oficial de ese ramo. `personas`: cuántas copias coinciden.
create or replace function public.uc_secciones_de_estudiantes(p_periodo text,p_sigla text)
returns table(periodo text,nrc integer,sigla text,seccion integer,nombre text,profesores text[],campus text,
 vacantes_total integer,vacantes_disponibles integer,horario jsonb,vista_por_ultima_vez timestamptz,personas integer)
language sql stable security definer set search_path='' as $$
 with filas as (
  select p.* from public.uc_secciones_pegadas p where p.periodo=p_periodo and p.sigla=p_sigla and auth.uid() is not null
   and not exists(select 1 from public.catalogo_uc_secciones o where o.periodo=p_periodo and o.sigla=p_sigla and o.vigente)
 ), versiones as (
  select f.nrc,f.seccion,f.horario,count(*)::integer personas,max(f.pegada_en) ultima,
   row_number() over(partition by f.nrc order by count(*) desc,jsonb_array_length(f.horario) desc,max(f.pegada_en) desc) lugar
  from filas f group by f.nrc,f.seccion,f.horario
 ), buenas as (select * from versiones where lugar=1)
 select p_periodo,b.nrc,p_sigla,b.seccion,c.nombre,
  array(select case when exists(select 1 from public.profesor_ocultos o
    cross join lateral (select string_to_array(public.profesor_normalizar(x.prof),' ') as palabras) w
    cross join lateral generate_series(0,cardinality(w.palabras)-1) i
    where o.tenant='uc' and public.profesor_coinciden(o.nombre,array_to_string(w.palabras[i+1:cardinality(w.palabras)]||w.palabras[1:i],' '))) then 'Sin informar' else x.prof end
   from (select prof,count(*) veces from filas f cross join lateral unnest(f.profesores) prof where f.nrc=b.nrc group by prof) x
   where x.veces>=2 or exists(select 1 from public.catalogo_uc_secciones o where x.prof=any(o.profesores))
   order by x.veces desc,x.prof limit 6),
  (select f.campus from filas f where f.nrc=b.nrc and f.campus is not null group by f.campus order by count(*) desc,max(f.pegada_en) desc limit 1),
  u.vacantes_total,u.vacantes_disponibles,
  coalesce((select jsonb_agg(jsonb_build_object('dias',to_jsonb(string_to_array(h->>'dias',null)),'modulo',h->'modulo','tipo',h->'tipo','sala',h->'sala'))
    from jsonb_array_elements((select f.salas from filas f where f.nrc=b.nrc and f.horario=b.horario group by f.salas having count(*)>=2 order by count(*) desc limit 1)) h),
   (select jsonb_agg(jsonb_build_object('dias',to_jsonb(string_to_array(h->>'dias',null)),'modulo',h->'modulo','tipo',h->'tipo','sala','')) from jsonb_array_elements(b.horario) h)),
  coalesce(u.pegada_en,b.ultima),b.personas
 from buenas b join public.catalogo_uc c on c.sigla=p_sigla
 left join lateral (select f.vacantes_total,f.vacantes_disponibles,f.pegada_en from filas f where f.nrc=b.nrc and f.vacantes_disponibles is not null order by f.pegada_en desc limit 1) u on true
 order by b.seccion,b.nrc limit 300;
$$;
revoke all on function public.uc_secciones_de_estudiantes(text,text) from public,anon,authenticated;
grant execute on function public.uc_secciones_de_estudiantes(text,text) to authenticated;
commit;
