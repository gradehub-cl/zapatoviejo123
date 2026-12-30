-- Amigos: elegir si apareces en búsquedas y si se ve tu apellido (2026-12-24).
--
-- APLÍCALO DESPUÉS de amigos.sql, amigos_grupos.sql y amigos_buscar.sql, en el
-- orden que quieras respecto al merge: mientras no esté, amigos_estado no trae
-- las dos claves nuevas y la app no muestra los interruptores. Reaplicable. Sin
-- pgcrypto. REAPLICAR alguno de esos tres después obliga a aplicar este de
-- nuevo: traen la versión anterior de las funciones de abajo.
--
-- PRIVACIDAD
--   - Nadie cambia lo que comparte sin elegirlo: las dos columnas parten en
--     false, o sea todo queda como estaba.
--   - oculta_busqueda: buscar_amigos no la sugiere por nombre ni por parte del
--     username. La siguen encontrando con su username exacto o su link, y
--     quien ya es su amigo o tiene una solicitud con ella.
--   - oculta_apellido: el apellido lo ven solo sus amigos aceptados. Ni la
--     búsqueda, ni las solicitudes, ni los grupos lo devuelven, y buscar por
--     ese apellido tampoco la encuentra.
--   - No cambia nada fuera de Amigos: administradores, profesores a los que
--     aceptó y centros siguen con sus propias reglas.
--
-- ACCESO Y BORRADO: son dos columnas de amigos_ajustes, que ya tiene RLS sin
-- políticas ni permisos y user_id → auth.users ON DELETE CASCADE.
begin;

alter table public.amigos_ajustes add column if not exists oculta_busqueda boolean not null default false;
alter table public.amigos_ajustes add column if not exists oculta_apellido boolean not null default false;

-- ¿Puede p_yo ver el apellido de p_otro? Cada persona siempre ve el suyo.
create or replace function public.amigos_ve_apellido(p_yo uuid, p_otro uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_yo = p_otro
      or not coalesce((select oculta_apellido from public.amigos_ajustes where user_id = p_otro), false)
      or public.amigos_son_amigos(p_yo, p_otro)
$$;
revoke all on function public.amigos_ve_apellido(uuid, uuid) from public, anon, authenticated;

-- Cambia lo que venga; null deja ese ajuste como está.
create or replace function public.amigos_visibilidad(p_busqueda boolean default null, p_apellido boolean default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion(); a public.amigos_ajustes%rowtype;
begin
  insert into public.amigos_ajustes as j (user_id, oculta_busqueda, oculta_apellido)
  values (uid, not coalesce(p_busqueda, true), not coalesce(p_apellido, true))
  on conflict (user_id) do update set
    oculta_busqueda = coalesce(not p_busqueda, j.oculta_busqueda),
    oculta_apellido = coalesce(not p_apellido, j.oculta_apellido),
    updated_at = now()
  returning * into a;
  return jsonb_build_object('aparece_busqueda', not a.oculta_busqueda, 'muestra_apellido', not a.oculta_apellido);
end;
$$;
revoke all on function public.amigos_visibilidad(boolean, boolean) from public, anon;
grant execute on function public.amigos_visibilidad(boolean, boolean) to authenticated;

-- ─── Las mismas funciones de antes, con las dos reglas ──────────────────────
create or replace function public.amigos_estado()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
begin
  return jsonb_build_object(
    'username', (select username from public.usernames where user_id = uid),
    'cambiado_at', (select cambiado_at from public.usernames where user_id = uid),
    'comparte_horario', coalesce((select comparte_horario from public.amigos_ajustes where user_id = uid), true),
    'aparece_busqueda', not coalesce((select oculta_busqueda from public.amigos_ajustes where user_id = uid), false),
    'muestra_apellido', not coalesce((select oculta_apellido from public.amigos_ajustes where user_id = uid), false),
    'recibidas', (select count(*) from public.amistades where para = uid and estado = 'pendiente' and public.amigos_misma_u(uid, de)));
end;
$$;

create or replace function public.buscar_usuario(p_username text)
returns table(username text, nombre text, apellido text, universidad text, relacion text)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion(); otro uuid := public.amigos_resolver(p_username, uid);
begin
  if otro is null then return; end if;
  return query
  select u.username, p.nombre, case when public.amigos_ve_apellido(uid, otro) then p.apellido end, p.universidad,
         case when otro = uid then 'yo'
              when a.estado = 'aceptada' then 'amigos'
              when a.de = uid then 'enviada'
              when a.para = uid then 'recibida'
              else 'ninguna' end
    from public.usernames u
    left join public.profiles p on p.id = u.user_id
    left join public.amistades a on least(a.de, a.para) = least(uid, otro) and greatest(a.de, a.para) = greatest(uid, otro)
   where u.user_id = otro;
end;
$$;

create or replace function public.mis_amistades()
returns table(id uuid, username text, nombre text, apellido text, universidad text, carrera text, estado text, desde timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
begin
  return query
  select a.id, u.username, p.nombre, case when public.amigos_ve_apellido(uid, u.user_id) then p.apellido end, p.universidad,
         -- La carrera, solo entre amigos: una solicitud pendiente no la revela.
         case when a.estado = 'aceptada' then p.carrera end,
         case when a.estado = 'aceptada' then 'amigos' when a.de = uid then 'enviada' else 'recibida' end,
         coalesce(a.aceptada_at, a.created_at)
    from public.amistades a
    join public.usernames u on u.user_id = case when a.de = uid then a.para else a.de end
    left join public.profiles p on p.id = u.user_id
   where (a.de = uid or a.para = uid) and public.amigos_misma_u(uid, u.user_id)
   order by (a.estado = 'aceptada'), lower(coalesce(p.nombre, u.username));
end;
$$;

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
    -- El apellido oculto tampoco sirve para encontrar: si calzara, buscarlo lo
    -- revelaría igual.
    select u.user_id, u.username, p.nombre, v.apellido, p.universidad,
           btrim(public.amigos_sin_tildes(p.nombre) || ' ' || public.amigos_sin_tildes(v.apellido)) as completo
      from public.usernames u
      join public.profiles p on p.id = u.user_id
      left join public.amigos_ajustes aj on aj.user_id = u.user_id
      cross join lateral (select case when not coalesce(aj.oculta_apellido, false) or public.amigos_ve_apellido(uid, u.user_id)
                                      then p.apellido end as apellido) v
     where p.universidad = mi_u
       and (u.user_id <> uid or u.username = t)
       -- Quien no aparece en búsquedas sale solo con su username exacto, o si ya
       -- hay una amistad o una solicitud entre los dos.
       and (not coalesce(aj.oculta_busqueda, false) or u.username = t
            or exists (select 1 from public.amistades s
                        where least(s.de, s.para) = least(uid, u.user_id) and greatest(s.de, s.para) = greatest(uid, u.user_id)))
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

create or replace function public.grupo_detalle(p_grupo uuid)
returns table(username text, nombre text, apellido text, estado text, yo boolean, creador boolean, ramos jsonb)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
begin
  if not public.amigos_es_miembro(p_grupo, uid) then raise exception 'no estás en ese grupo'; end if;
  return query
  select u.username, p.nombre, case when public.amigos_ve_apellido(uid, m.user_id) then p.apellido end, m.estado, m.user_id = uid,
         (select g.creador from public.amigos_grupos g where g.id = p_grupo) is not distinct from m.user_id,
         case when m.user_id <> uid and m.estado = 'miembro'
                   and coalesce((select s.comparte_horario from public.amigos_ajustes s where s.user_id = m.user_id), true)
              then public.amigos_ramos_publicos(d.data) end
    from public.amigos_grupo_miembros m
    join public.usernames u on u.user_id = m.user_id
    left join public.profiles p on p.id = m.user_id
    left join public.user_ramos d on d.user_id = m.user_id
   where m.grupo_id = p_grupo
     and (m.user_id = uid or (not public.amigos_hay_bloqueo(uid, m.user_id) and public.amigos_misma_u(uid, m.user_id)))
   order by (m.user_id <> uid), (m.estado <> 'miembro'), lower(coalesce(p.nombre, u.username));
end;
$$;

commit;
