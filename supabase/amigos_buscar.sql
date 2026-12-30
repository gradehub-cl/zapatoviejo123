-- Amigos: buscar mientras escribes, por nombre o username (Lucas, 2026-12-10).
--
-- APLÍCALO DESPUÉS de amigos.sql. Se puede correr dos veces. Sin pgcrypto.
-- Si no está aplicado, la app vuelve a buscar_usuario (solo exacto), así que el
-- orden con el merge no rompe nada.
--
-- QUÉ ES: en «Agregar amigo», a medida que escribes salen hasta 8 personas que
-- calzan, como en Instagram: «lu» → Lucas Pérez, Luis Raza, @lucas.r. Primero
-- el username exacto, después quien empieza así (username, nombre completo o
-- apellido) y al final quien lo contiene. A igual coincidencia, primero quien
-- tiene más amigos en común contigo.
--
-- PRIVACIDAD (cambia lo que decía amigos.sql: antes solo username exacto)
--   - Solo aparece quien ya eligió username, o sea quien entró a Amigos. Quien
--     nunca abrió Amigos no sale en ninguna búsqueda.
--   - Solo gente de tu misma universidad, igual que el resto de Amigos, y
--     nunca alguien con quien haya un bloqueo, en cualquier dirección.
--   - Devuelve lo mismo que buscar_usuario (username, nombre, apellido y
--     universidad) más cuántos amigos en común tienen. Nunca user_id, correo,
--     carrera, ramos ni horario.
--   - Contra listar a todos: al menos 2 letras, a lo más 8 resultados, y hasta
--     200 búsquedas cada 10 minutos por persona (escribir un nombre gasta unas
--     5; recorrer una universidad entera necesita miles).
--
-- ACCESO Y BORRADO (reabre la auditoría, AGENTS.md)
--   - amigos_busquedas guarda solo el contador de esa ventana: ni qué se buscó
--     ni a quién se encontró. RLS sin políticas ni permisos; solo la función.
--   - user_id → auth.users ON DELETE CASCADE: borrar la cuenta se lo lleva.
--
-- REAPLICARLO obliga a aplicar después amigos_visibilidad.sql, que redefine
-- funciones de este archivo.
begin;

create table if not exists public.amigos_busquedas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ventana timestamptz not null default now(),
  cuenta  integer not null default 0
);
alter table public.amigos_busquedas enable row level security;
revoke all on public.amigos_busquedas from public, anon, authenticated;

-- Minúsculas y sin tildes, para que «jose» encuentre a José y «perez» a Pérez.
create or replace function public.amigos_sin_tildes(p text)
returns text language sql immutable set search_path = '' as $$
  select translate(lower(coalesce(p, '')), 'áéíóúüñàèìòùâêîôûäëïö', 'aeiouunaeiouaeiouaeio')
$$;
revoke all on function public.amigos_sin_tildes(text) from public, anon, authenticated;

create or replace function public.buscar_amigos(p_texto text)
returns table(username text, nombre text, apellido text, universidad text, relacion text, en_comun integer)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid  uuid := public.amigos_exigir_sesion();
  mi_u text;
  t    text;   -- lo escrito: sin @, sin tildes, espacios simples
  e    text;   -- lo mismo, escapado para LIKE
  usos integer;
begin
  t := left(btrim(regexp_replace(public.amigos_sin_tildes(regexp_replace(btrim(coalesce(p_texto, '')), '^@+', '')), '\s+', ' ', 'g')), 40);
  if char_length(t) < 2 then return; end if;
  select p.universidad into mi_u from public.profiles p where p.id = uid;
  if mi_u is null then return; end if;

  insert into public.amigos_busquedas as b (user_id, ventana, cuenta) values (uid, now(), 1)
  on conflict (user_id) do update set
    ventana = case when b.ventana < now() - interval '10 minutes' then now() else b.ventana end,
    cuenta  = case when b.ventana < now() - interval '10 minutes' then 1 else b.cuenta + 1 end
  returning b.cuenta into usos;
  if usos > 200 then
    raise exception 'hiciste muchas búsquedas seguidas; espera unos minutos';
  end if;

  e := replace(replace(replace(t, '\', '\\'), '%', '\%'), '_', '\_');

  return query
  with mis_amigos as (
    select case when a.de = uid then a.para else a.de end as id
      from public.amistades a
     where (a.de = uid or a.para = uid) and a.estado = 'aceptada'
  ), cand as (
    select u.user_id, u.username, p.nombre, p.apellido, p.universidad,
           btrim(public.amigos_sin_tildes(p.nombre) || ' ' || public.amigos_sin_tildes(p.apellido)) as completo
      from public.usernames u
      join public.profiles p on p.id = u.user_id
     where p.universidad = mi_u
       and (u.user_id <> uid or u.username = t)
       and not exists (select 1 from public.amigos_bloqueos bl
                        where (bl.user_id = uid and bl.bloqueado = u.user_id)
                           or (bl.user_id = u.user_id and bl.bloqueado = uid))
  ), puntaje as (
    select c.*,
           case when c.username = t then 0
                when c.username like e || '%' then 1
                when c.completo like e || '%' then 2
                when (' ' || c.completo) like '% ' || e || '%' then 3
                when char_length(t) >= 3 and (c.username like '%' || e || '%' or c.completo like '%' || e || '%') then 4
           end as orden
      from cand c
  ), mejores as (
    select x.*,
           (select count(*) from public.amistades a2
              join mis_amigos m on m.id = case when a2.de = x.user_id then a2.para else a2.de end
             where (a2.de = x.user_id or a2.para = x.user_id) and a2.estado = 'aceptada')::integer as comun
      from puntaje x
     where x.orden is not null
  )
  select mj.username, mj.nombre, mj.apellido, mj.universidad,
         case when mj.user_id = uid then 'yo'
              when am.estado = 'aceptada' then 'amigos'
              when am.de = uid then 'enviada'
              when am.para = uid then 'recibida'
              else 'ninguna' end,
         mj.comun
    from mejores mj
    left join public.amistades am
      on least(am.de, am.para) = least(uid, mj.user_id) and greatest(am.de, am.para) = greatest(uid, mj.user_id)
   order by mj.orden, mj.comun desc, (am.estado = 'aceptada') desc nulls last, char_length(mj.username), mj.username
   limit 8;
end;
$$;

revoke all on function public.buscar_amigos(text) from public, anon;
grant execute on function public.buscar_amigos(text) to authenticated;

commit;
