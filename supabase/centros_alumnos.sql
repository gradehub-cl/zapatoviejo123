-- CUENTA DE CENTRO DE ALUMNOS (fase 1). Pedido de Lucas del 2026-12-13.
-- Diseño: https://claude.ai/artifact/KjRXxUjCfshKKnZuGDqK6w
--
-- Un centro de alumnos (CA) postula como un profesor particular y el equipo lo
-- aprueba uno a uno. La cuenta es del CENTRO, no de una persona: sus miembros
-- entran con su propia cuenta de GradeHub y la presidencia puede traspasar el
-- mando a otra cuenta, que tiene que aceptarlo. Esta fase no publica nada:
-- solo postulación, revisión, miembros y traspaso.
--
-- Aditivo y reaplicable. No toca user_ramos ni gradehub_v1. Toda tabla con
-- user_id lleva FK a auth.users ON DELETE CASCADE y RLS. El navegador nunca
-- escribe estado, roles ni revisión: todo pasa por funciones.
--
-- Revisar a mano (SQL Editor):
--   select * from admin.centros_pendientes();
--   select admin.revisar_centro('<centro_id>', 'aprobado');  -- o rechazado, suspendido

begin;

create table if not exists public.centros (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null check (char_length(btrim(nombre)) between 3 and 80),
  tenant           text not null check (tenant ~ '^[a-z]{2,12}$'),
  carreras         text[] not null,
  correo_contacto  text check (correo_contacto is null or (correo_contacto ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' and char_length(correo_contacto) <= 120)),
  instagram        text check (instagram is null or instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente', 'aprobado', 'rechazado', 'suspendido')),
  solicitado_por   uuid references auth.users(id) on delete set null,
  solicitado_at    timestamptz not null default now(),
  revisado_at      timestamptz,
  created_at       timestamptz not null default now(),
  constraint centros_revision_coherente check (
    (estado = 'pendiente' and revisado_at is null)
    or (estado <> 'pendiente' and revisado_at is not null)
  )
);
-- Las carreras son claves de data.js (p. ej. 'ING-PC') o, si la carrera aún no
-- tiene malla, 'NOMBRE-' y su nombre. El tope es 60 porque un centro de
-- Ingeniería representa también a quienes ya eligieron su major (2026-12-22).
create or replace function public.centro_carreras_validas(p text[])
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and cardinality(p) between 1 and 60 and not exists (
    select 1 from unnest(p) c where c !~ '^[A-Za-z0-9_-]{2,80}$');
$$;
alter table public.centros drop constraint if exists centros_carreras_validas;
alter table public.centros drop constraint if exists centros_carreras_check; -- tope antiguo de 12
alter table public.centros add constraint centros_carreras_validas
  check (public.centro_carreras_validas(carreras));

alter table public.centros enable row level security;
revoke all on public.centros from public, anon, authenticated;

create table if not exists public.centro_miembros (
  centro_id   uuid not null references public.centros(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  rol         text not null check (rol in ('presidencia', 'directiva')),
  desde       timestamptz not null default now(),
  primary key (centro_id, user_id)
);
-- Una sola presidencia por centro.
create unique index if not exists centro_miembros_una_presidencia
  on public.centro_miembros (centro_id) where rol = 'presidencia';
create index if not exists centro_miembros_user on public.centro_miembros (user_id);
alter table public.centro_miembros enable row level security;
revoke all on public.centro_miembros from public, anon, authenticated;

-- Invitación a la directiva: un código de un solo uso que la presidencia
-- comparte por fuera (WhatsApp). Sin correo ni búsqueda de personas.
create table if not exists public.centro_invitaciones (
  codigo      text primary key check (codigo ~ '^[A-Z0-9]{10}$'),
  centro_id   uuid not null references public.centros(id) on delete cascade,
  creada_por  uuid not null references auth.users(id) on delete cascade,
  expira_at   timestamptz not null default now() + interval '7 days',
  usada_por   uuid references auth.users(id) on delete set null,
  usada_at    timestamptz
);
alter table public.centro_invitaciones enable row level security;
revoke all on public.centro_invitaciones from public, anon, authenticated;

-- Traspaso de la presidencia: queda pendiente hasta que la otra cuenta acepta.
create table if not exists public.centro_traspasos (
  id              uuid primary key default gen_random_uuid(),
  centro_id       uuid not null references public.centros(id) on delete cascade,
  de_user         uuid not null references auth.users(id) on delete cascade,
  a_user          uuid not null references auth.users(id) on delete cascade,
  sacar_directiva boolean not null default false,
  estado          text not null default 'pendiente' check (estado in ('pendiente', 'aceptado', 'cancelado')),
  created_at      timestamptz not null default now(),
  resuelto_at     timestamptz
);
create unique index if not exists centro_traspasos_uno_pendiente
  on public.centro_traspasos (centro_id) where estado = 'pendiente';
alter table public.centro_traspasos enable row level security;
revoke all on public.centro_traspasos from public, anon, authenticated;

-- ── Funciones para la app (corren como quien llama; validan con auth.uid()) ──

create or replace function public.centro_rol(p_centro uuid)
returns text language sql stable security definer set search_path = public as $$
  select rol from public.centro_miembros where centro_id = p_centro and user_id = auth.uid();
$$;
revoke all on function public.centro_rol(uuid) from public, anon;
grant execute on function public.centro_rol(uuid) to authenticated;

-- Postular: crea el centro pendiente y deja a quien postula como presidencia.
create or replace function public.postular_centro(p_nombre text, p_tenant text, p_carreras text[],
  p_correo text, p_instagram text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); nuevo uuid;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  -- Una postulación abierta por persona, para frenar el spam.
  if exists (select 1 from public.centros c join public.centro_miembros m on m.centro_id = c.id
             where m.user_id = yo and c.estado = 'pendiente') then
    raise exception 'ya tienes una postulación en revisión';
  end if;
  insert into public.centros (nombre, tenant, carreras, correo_contacto, instagram, solicitado_por)
  values (btrim(p_nombre), p_tenant, p_carreras, nullif(btrim(p_correo), ''),
          nullif(ltrim(btrim(p_instagram), '@'), ''), yo)
  returning id into nuevo;
  insert into public.centro_miembros (centro_id, user_id, rol) values (nuevo, yo, 'presidencia');
  return jsonb_build_object('id', nuevo, 'estado', 'pendiente');
end; $$;
revoke all on function public.postular_centro(text, text, text[], text, text) from public, anon;
grant execute on function public.postular_centro(text, text, text[], text, text) to authenticated;

-- Los centros de quien llama, con su rol y lo que tiene pendiente.
create or replace function public.mis_centros()
returns table (id uuid, nombre text, tenant text, carreras text[], estado text, rol text,
  miembros integer, traspaso_para_mi uuid)
language sql stable security definer set search_path = public as $$
  select c.id, c.nombre, c.tenant, c.carreras, c.estado, m.rol,
         (select count(*)::integer from public.centro_miembros x where x.centro_id = c.id),
         (select t.id from public.centro_traspasos t
           where t.centro_id = c.id and t.estado = 'pendiente' and t.a_user = auth.uid())
    from public.centros c join public.centro_miembros m on m.centro_id = c.id
   where m.user_id = auth.uid()
  union all
  -- Quien recibe un traspaso pero aún no es miembro también lo ve.
  select c.id, c.nombre, c.tenant, c.carreras, c.estado, null,
         (select count(*)::integer from public.centro_miembros x where x.centro_id = c.id), t.id
    from public.centro_traspasos t join public.centros c on c.id = t.centro_id
   where t.a_user = auth.uid() and t.estado = 'pendiente'
     and not exists (select 1 from public.centro_miembros m where m.centro_id = c.id and m.user_id = auth.uid());
$$;
revoke all on function public.mis_centros() from public, anon;
grant execute on function public.mis_centros() to authenticated;

-- Directiva visible solo para sus miembros: nombre público de GradeHub, no correo.
-- El nombre que se muestra es el @ de Amigos, si eligió uno; nunca el correo.
drop function if exists public.centro_directiva(uuid);
create or replace function public.centro_directiva(p_centro uuid)
returns table (user_id uuid, rol text, desde timestamptz, es_yo boolean, username text)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  return query select m.user_id, m.rol, m.desde, m.user_id = auth.uid(),
      (select u.username from public.usernames u where u.user_id = m.user_id)
    from public.centro_miembros m where m.centro_id = p_centro order by m.rol desc, m.desde;
end; $$;
revoke all on function public.centro_directiva(uuid) from public, anon;
grant execute on function public.centro_directiva(uuid) to authenticated;

create or replace function public.centro_invitar(p_centro uuid)
returns text language plpgsql security definer set search_path = public as $$
declare cod text; c public.centros%rowtype;
begin
  if public.centro_rol(p_centro) is distinct from 'presidencia' then raise exception 'solo la presidencia invita'; end if;
  select * into c from public.centros where id = p_centro;
  if c.estado <> 'aprobado' then raise exception 'el centro todavía no está aprobado'; end if;
  if (select count(*) from public.centro_miembros where centro_id = p_centro) >= 15 then
    raise exception 'la directiva tiene el máximo de 15 personas';
  end if;
  cod := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.centro_invitaciones (codigo, centro_id, creada_por) values (cod, p_centro, auth.uid());
  return cod;
end; $$;
revoke all on function public.centro_invitar(uuid) from public, anon;
grant execute on function public.centro_invitar(uuid) to authenticated;

create or replace function public.centro_unirme(p_codigo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare i public.centro_invitaciones%rowtype;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select * into i from public.centro_invitaciones where codigo = upper(btrim(p_codigo)) for update;
  if not found or i.usada_at is not null or i.expira_at < now() then
    raise exception 'la invitación no existe o ya venció';
  end if;
  -- Revisión de seguridad 2026-12-14: el tope de 15 y el estado se revisan al
  -- canjear, no solo al crear (varias invitaciones abiertas pasaban el tope, y
  -- una de un centro suspendido seguía sirviendo).
  if (select estado from public.centros where id = i.centro_id) <> 'aprobado' then
    raise exception 'la invitación no existe o ya venció';
  end if;
  if not exists (select 1 from public.centro_miembros where centro_id = i.centro_id and user_id = auth.uid())
     and (select count(*) from public.centro_miembros where centro_id = i.centro_id) >= 15 then
    raise exception 'la directiva tiene el máximo de 15 personas';
  end if;
  insert into public.centro_miembros (centro_id, user_id, rol) values (i.centro_id, auth.uid(), 'directiva')
  on conflict (centro_id, user_id) do nothing;
  update public.centro_invitaciones set usada_por = auth.uid(), usada_at = now() where codigo = i.codigo;
  return jsonb_build_object('centro', i.centro_id);
end; $$;
revoke all on function public.centro_unirme(text) from public, anon;
grant execute on function public.centro_unirme(text) to authenticated;

-- Salir o sacar a alguien. La presidencia no sale: traspasa.
create or replace function public.centro_quitar_miembro(p_centro uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare mi_rol text := public.centro_rol(p_centro);
begin
  if p_user = auth.uid() then
    if mi_rol = 'presidencia' then raise exception 'traspasa el mando antes de salir'; end if;
  elsif mi_rol is distinct from 'presidencia' then
    raise exception 'solo la presidencia saca a alguien';
  end if;
  delete from public.centro_miembros where centro_id = p_centro and user_id = p_user and rol <> 'presidencia';
  -- Revisión 14-12: un traspaso pendiente hacia quien sale ya no vale. Antes,
  -- la persona sacada todavía podía aceptarlo y quedarse con la presidencia.
  update public.centro_traspasos set estado = 'cancelado', resuelto_at = now()
   where centro_id = p_centro and a_user = p_user and estado = 'pendiente'
     and not exists (select 1 from public.centro_miembros where centro_id = p_centro and user_id = p_user);
end; $$;
revoke all on function public.centro_quitar_miembro(uuid, uuid) from public, anon;
grant execute on function public.centro_quitar_miembro(uuid, uuid) to authenticated;

-- Traspasar el mando a un miembro de la directiva (lo elige de la lista).
create or replace function public.centro_traspasar(p_centro uuid, p_a uuid, p_sacar_directiva boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare nuevo uuid;
begin
  if public.centro_rol(p_centro) is distinct from 'presidencia' then raise exception 'solo la presidencia traspasa'; end if;
  if p_a = auth.uid() then raise exception 'elige a otra persona'; end if;
  if not exists (select 1 from public.centro_miembros where centro_id = p_centro and user_id = p_a) then
    raise exception 'primero invítala a la directiva';
  end if;
  update public.centro_traspasos set estado = 'cancelado', resuelto_at = now()
   where centro_id = p_centro and estado = 'pendiente';
  insert into public.centro_traspasos (centro_id, de_user, a_user, sacar_directiva)
  values (p_centro, auth.uid(), p_a, coalesce(p_sacar_directiva, false)) returning id into nuevo;
  return nuevo;
end; $$;
revoke all on function public.centro_traspasar(uuid, uuid, boolean) from public, anon;
grant execute on function public.centro_traspasar(uuid, uuid, boolean) to authenticated;

create or replace function public.centro_aceptar_traspaso(p_traspaso uuid, p_acepto boolean)
returns text language plpgsql security definer set search_path = public as $$
declare t public.centro_traspasos%rowtype;
begin
  select * into t from public.centro_traspasos where id = p_traspaso for update;
  if not found or t.estado <> 'pendiente' or t.a_user is distinct from auth.uid() then
    raise exception 'no hay un traspaso pendiente para ti';
  end if;
  if not p_acepto then
    update public.centro_traspasos set estado = 'cancelado', resuelto_at = now() where id = t.id;
    return 'rechazado';
  end if;
  -- Primero baja la presidencia anterior (índice único), después sube la nueva.
  if t.sacar_directiva then
    delete from public.centro_miembros where centro_id = t.centro_id and user_id <> t.a_user;
  else
    update public.centro_miembros set rol = 'directiva' where centro_id = t.centro_id and rol = 'presidencia';
  end if;
  insert into public.centro_miembros (centro_id, user_id, rol) values (t.centro_id, t.a_user, 'presidencia')
  on conflict (centro_id, user_id) do update set rol = 'presidencia', desde = now();
  update public.centro_traspasos set estado = 'aceptado', resuelto_at = now() where id = t.id;
  return 'aceptado';
end; $$;
revoke all on function public.centro_aceptar_traspaso(uuid, boolean) from public, anon;
grant execute on function public.centro_aceptar_traspaso(uuid, boolean) to authenticated;

-- ── Admin (SQL Editor; sin grants al navegador) ──
create or replace function admin.centros_pendientes()
returns table (id uuid, nombre text, tenant text, carreras text[], correo_contacto text,
  instagram text, postulo text, solicitado_at timestamptz)
language sql stable set search_path = public, admin as $$
  select c.id, c.nombre, c.tenant, c.carreras, c.correo_contacto, c.instagram, u.email, c.solicitado_at
    from public.centros c left join auth.users u on u.id = c.solicitado_por
   where c.estado = 'pendiente' order by c.solicitado_at;
$$;
revoke all on function admin.centros_pendientes() from public, anon, authenticated;

create or replace function admin.revisar_centro(p_centro uuid, p_decision text)
returns text language plpgsql set search_path = public, admin as $$
declare actual text;
begin
  if p_decision not in ('aprobado', 'rechazado', 'suspendido') then
    raise exception 'la decisión tiene que ser aprobado, rechazado o suspendido';
  end if;
  select estado into actual from public.centros where id = p_centro for update;
  if actual is null then raise exception 'no existe el centro %', p_centro; end if;
  if actual = p_decision then return 'sin cambios: ya estaba ' || actual; end if;
  if p_decision = 'suspendido' and actual <> 'aprobado' then
    raise exception 'solo se suspende un centro aprobado (está %)', actual;
  end if;
  update public.centros set estado = p_decision, revisado_at = now() where id = p_centro;
  return actual || ' → ' || p_decision;
end; $$;
revoke all on function admin.revisar_centro(uuid, text) from public, anon, authenticated;

-- ═══ FASE 2 (2026-12-13): AVISOS A TU CARRERA + REVISIÓN DESDE LA APP ═══════
-- Un centro aprobado publica hasta 2 avisos cada 7 días. Los avisos se
-- entregan por universidad y el CELULAR decide si son de su carrera y año,
-- igual que los anuncios de profes: el servidor nunca sabe quién los vio.
-- «Alcance» es un contador sin identidad; cada dispositivo suma una vez.

create table if not exists public.centro_avisos (
  id          uuid primary key default gen_random_uuid(),
  centro_id   uuid not null references public.centros(id) on delete cascade,
  autor_id    uuid references auth.users(id) on delete set null,
  carrera     text check (carrera is null or carrera ~ '^[A-Za-z0-9_-]{2,80}$'),
  anio        smallint check (anio is null or anio between 1 and 7),
  titulo      text not null check (char_length(btrim(titulo)) between 3 and 80),
  cuerpo      text not null check (char_length(btrim(cuerpo)) between 10 and 500),
  link        text check (link is null or (link ~ '^https://[^[:space:]/@]+[.][^[:space:]@]+$' and char_length(link) <= 200)),
  desde       timestamptz not null default now(),
  hasta       timestamptz not null,
  retirado_at timestamptz,
  retirado_por_admin boolean not null default false,
  vistas      integer not null default 0,
  silencios   integer not null default 0,
  created_at  timestamptz not null default now(),
  constraint centro_avisos_vigencia check (hasta > desde and hasta <= desde + interval '15 days')
);
create index if not exists centro_avisos_centro on public.centro_avisos (centro_id, created_at desc);
alter table public.centro_avisos enable row level security;
revoke all on public.centro_avisos from public, anon, authenticated;

create or replace function public.centro_publicar_aviso(p_centro uuid, p_titulo text, p_cuerpo text,
  p_link text, p_carrera text, p_anio integer, p_dias integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare c public.centros%rowtype; nuevo uuid; recientes integer;
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  select * into c from public.centros where id = p_centro for update;
  if c.estado <> 'aprobado' then raise exception 'el centro todavía no está aprobado'; end if;
  if p_carrera is not null and not (p_carrera = any(c.carreras)) then raise exception 'esa carrera no es de tu centro'; end if;
  -- Los retirados también cuentan: borrar y volver a publicar no salta el tope.
  select count(*) into recientes from public.centro_avisos
   where centro_id = p_centro and created_at > now() - interval '7 days';
  if recientes >= 2 then raise exception 'tope semanal: ya publicaron 2 avisos en los últimos 7 días'; end if;
  insert into public.centro_avisos (centro_id, autor_id, carrera, anio, titulo, cuerpo, link, hasta)
  values (p_centro, auth.uid(), p_carrera, p_anio, btrim(p_titulo), btrim(p_cuerpo), nullif(btrim(p_link), ''),
          now() + make_interval(days => least(greatest(coalesce(p_dias, 7), 1), 14)))
  returning id into nuevo;
  return nuevo;
end; $$;
revoke all on function public.centro_publicar_aviso(uuid, text, text, text, text, integer, integer) from public, anon;
grant execute on function public.centro_publicar_aviso(uuid, text, text, text, text, integer, integer) to authenticated;

create or replace function public.centro_retirar_aviso(p_aviso uuid)
returns void language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select centro_id into cid from public.centro_avisos where id = p_aviso;
  if cid is null or public.centro_rol(cid) is null then raise exception 'no eres parte de este centro'; end if;
  update public.centro_avisos set retirado_at = coalesce(retirado_at, now()) where id = p_aviso;
end; $$;
revoke all on function public.centro_retirar_aviso(uuid) from public, anon;
grant execute on function public.centro_retirar_aviso(uuid) to authenticated;

-- Lo que ve la directiva: sus avisos con cuántos los vieron (nunca quiénes).
create or replace function public.centro_mis_avisos(p_centro uuid)
returns table (id uuid, titulo text, cuerpo text, carrera text, anio smallint, link text,
  desde timestamptz, hasta timestamptz, retirado boolean, vistas integer, silencios integer, publicados_semana integer)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  return query select a.id, a.titulo, a.cuerpo, a.carrera, a.anio, a.link, a.desde, a.hasta,
      a.retirado_at is not null, a.vistas, a.silencios,
      (select count(*)::integer from public.centro_avisos x where x.centro_id = p_centro and x.created_at > now() - interval '7 days')
    from public.centro_avisos a where a.centro_id = p_centro order by a.created_at desc limit 30;
end; $$;
revoke all on function public.centro_mis_avisos(uuid) from public, anon;
grant execute on function public.centro_mis_avisos(uuid) to authenticated;

-- Lo que recibe un estudiante: los avisos vigentes de su universidad. El
-- celular filtra por carrera y año; el servidor no recibe ni la una ni el otro.
create or replace function public.avisos_centros(p_tenant text)
returns table (id uuid, centro_id uuid, centro text, carreras text[], carrera text, anio smallint,
  titulo text, cuerpo text, link text, desde timestamptz, hasta timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, c.id, c.nombre, c.carreras, a.carrera, a.anio, a.titulo, a.cuerpo, a.link, a.desde, a.hasta
    from public.centro_avisos a join public.centros c on c.id = a.centro_id
   where c.tenant = p_tenant and c.estado = 'aprobado' and a.retirado_at is null
     and now() between a.desde and a.hasta
   order by a.desde desc limit 40;
$$;
revoke all on function public.avisos_centros(text) from public, anon;
grant execute on function public.avisos_centros(text) to authenticated;

-- Contadores sin identidad: el dispositivo recuerda que ya contó.
create or replace function public.centro_aviso_contar(p_aviso uuid, p_tipo text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if p_tipo = 'vista' then
    update public.centro_avisos set vistas = vistas + 1 where id = p_aviso and retirado_at is null and now() between desde and hasta;
  elsif p_tipo = 'silencio' then
    update public.centro_avisos set silencios = silencios + 1 where id = p_aviso;
  end if;
end; $$;
revoke all on function public.centro_aviso_contar(uuid, text) from public, anon;
grant execute on function public.centro_aviso_contar(uuid, text) to authenticated;

-- ── Revisión desde la pestaña Administración (exige admin con segundo factor) ──
create or replace function public.admin_centros()
returns table (id uuid, nombre text, tenant text, carreras text[], correo_contacto text, instagram text,
  estado text, postulo text, solicitado_at timestamptz, miembros integer, avisos_semana integer)
language plpgsql stable security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  return query select c.id, c.nombre, c.tenant, c.carreras, c.correo_contacto, c.instagram, c.estado,
      u.email::text, c.solicitado_at,
      (select count(*)::integer from public.centro_miembros m where m.centro_id = c.id),
      (select count(*)::integer from public.centro_avisos a where a.centro_id = c.id and a.created_at > now() - interval '7 days')
    from public.centros c left join auth.users u on u.id = c.solicitado_por
   order by (c.estado = 'pendiente') desc, c.solicitado_at desc limit 200;
end; $$;
revoke all on function public.admin_centros() from public, anon;
grant execute on function public.admin_centros() to authenticated;

create or replace function public.admin_revisar_centro(p_centro uuid, p_estado text)
returns text language plpgsql security definer set search_path = public, admin as $$
declare r text;
begin
  perform admin.exigir_administrador();
  r := admin.revisar_centro(p_centro, p_estado);
  insert into admin.acciones (admin_id, accion, objetivo, detalle)
  values (auth.uid(), 'revisar_centro', p_centro, jsonb_build_object('estado', p_estado, 'resultado', r));
  return r;
end; $$;
revoke all on function public.admin_revisar_centro(uuid, text) from public, anon;
grant execute on function public.admin_revisar_centro(uuid, text) to authenticated;

create or replace function public.admin_retirar_aviso_centro(p_aviso uuid)
returns void language plpgsql security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  update public.centro_avisos set retirado_at = coalesce(retirado_at, now()), retirado_por_admin = true where id = p_aviso;
  insert into admin.acciones (admin_id, accion, objetivo, detalle)
  values (auth.uid(), 'retirar_aviso_centro', p_aviso, null);
end; $$;
revoke all on function public.admin_retirar_aviso_centro(uuid) from public, anon;
grant execute on function public.admin_retirar_aviso_centro(uuid) to authenticated;

-- ── Fase 3: choques de evaluaciones y ramos críticos ──
-- Solo agregados, nunca personas. La base son las cuentas de estudiante de
-- la(s) carrera(s) del centro en su universidad; bajo 30 no se muestra nada y
-- tampoco se dice cuántas faltan. Cada choque mostrado junta al menos 5
-- personas y cada ramo crítico al menos 30.
-- La fecha y el promedio salen de lo que cada estudiante ya ve en su app
-- (sus fechas y `curso_notas`); acá no se recalcula ninguna nota.

-- Lo pesado se calcula a lo más cada 6 horas por centro y carrera: leer los
-- datos de toda una carrera no es gratis y la base anda justa de memoria.
create table if not exists public.centro_estadisticas (
  centro_id uuid not null references public.centros(id) on delete cascade,
  carrera text not null default '',
  tipo text not null check (tipo in ('choques', 'criticos')),
  datos jsonb not null,
  calculado_at timestamptz not null default now(),
  primary key (centro_id, carrera, tipo)
);
alter table public.centro_estadisticas enable row level security;
revoke all on public.centro_estadisticas from public, anon, authenticated;

create or replace function public.centro_validar(p_centro uuid, p_carrera text)
returns text
language plpgsql stable security definer set search_path = public as $$
declare c public.centros%rowtype;
begin
  select * into c from public.centros where id = p_centro;
  if c.id is null or c.estado <> 'aprobado' then raise exception 'el centro no está aprobado'; end if;
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  if p_carrera is not null and not (p_carrera = any (c.carreras)) then raise exception 'esa carrera no es del centro'; end if;
  return c.tenant;
end; $$;
revoke all on function public.centro_validar(uuid, text) from public, anon, authenticated;

-- La misma carrera con otro plan: 'UDD-DERECHO-2027' y 'UDD-DERECHO' son una
-- sola para un centro. Sin esto, un centro que postuló antes del cambio de
-- plan dejaba afuera a los novatos (2026-12-22). Igual que familiaCarreraCentro
-- en src/marketplace/centros.js.
create or replace function public.centro_familia_carrera(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(p, '(-(19|20)[0-9]{2}){1,2}$', '');
$$;
revoke all on function public.centro_familia_carrera(text) from public, anon, authenticated;

-- Clave de una carrera declarada sin malla: 'NOMBRE-' y el nombre sin tildes.
create or replace function public.centro_clave_nombre(p text)
returns text language sql immutable set search_path = '' as $$
  select left('NOMBRE-' || btrim(regexp_replace(translate(upper(p), 'ÁÉÍÓÚÜÑáéíóúüñ', 'AEIOUUNAEIOUUN'), '[^A-Z0-9]+', '-', 'g'), '-'), 80);
$$;
revoke all on function public.centro_clave_nombre(text) from public, anon, authenticated;

-- Interna: valida al miembro y entrega la base. Nadie la llama desde afuera.
drop function if exists public.centro_base(uuid, text);
create or replace function public.centro_base(p_centro uuid, p_carrera text)
returns table (user_id uuid, data jsonb)
language plpgsql stable security definer set search_path = public as $$
declare c public.centros%rowtype; v_claves text[];
begin
  perform public.centro_validar(p_centro, p_carrera);
  select * into c from public.centros where id = p_centro;
  select array_agg(distinct public.centro_familia_carrera(k)) into v_claves
    from unnest(case when p_carrera is null then c.carreras else array[p_carrera] end) k;
  -- Solo cuentas de 14 días o más con correo confirmado (revisión de seguridad
  -- 2026-12-14): si no, quien maneja un centro completa el mínimo de 30 con
  -- cuentas falsas de notas conocidas y despeja a la única persona real.
  return query
    select u.user_id, u.data from public.user_ramos u
      join auth.users au on au.id = u.user_id
     where u.data->>'tenant' = c.tenant
       and case when coalesce(u.data->>'carrera', '') <> ''
             then public.centro_familia_carrera(u.data->>'carrera') = any (v_claves)
             else public.centro_clave_nombre(u.data->>'carreraNombre') = any (v_claves) end
       and coalesce(u.data->>'tipoCuenta', '') <> 'profesor'
       and au.created_at <= now() - interval '14 days'
       and au.email_confirmed_at is not null;
end; $$;
revoke all on function public.centro_base(uuid, text) from public, anon, authenticated;

-- Choques: días de los próximos 60 en que 5 o más personas de la carrera
-- tienen 2 o más evaluaciones de ramos distintos, con los pares de ramos que
-- más chocan; y semanas en que 5 o más tienen 3 o más evaluaciones.
-- `p_generacion` (año de ingreso) lo mira para una sola generación, con el
-- mismo mínimo de 30. `generaciones` dice cuáles llegan a 30: la app solo
-- ofrece esas. Las personas van de a 5 hacia abajo, para que restar una
-- generación del total no deje a nadie solo (2026-12-22).
drop function if exists public.centro_choques(uuid, text);
create or replace function public.centro_choques(p_centro uuid, p_carrera text default null, p_generacion integer default null)
returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_base integer; v jsonb; v_generaciones jsonb;
  v_clave text := coalesce(p_carrera, '') || coalesce('|' || p_generacion, '');
begin
  if p_generacion is not null and p_generacion not between 2000 and 2100 then raise exception 'generación inválida'; end if;
  perform public.centro_validar(p_centro, p_carrera);
  select datos into v from public.centro_estadisticas
   where centro_id = p_centro and carrera = v_clave and tipo = 'choques'
     and calculado_at > now() - interval '6 hours';
  if v is not null then return v; end if;
  create temp table if not exists centro_base_tmp (user_id uuid, data jsonb) on commit drop;
  truncate centro_base_tmp;
  insert into centro_base_tmp select * from public.centro_base(p_centro, p_carrera);
  select coalesce(jsonb_agg(g order by g desc), '[]'::jsonb) into v_generaciones from (
    select data->>'generacion' as t, (data->>'generacion')::integer as g from centro_base_tmp
     where case when data->>'generacion' ~ '^20[0-9]{2}$' then true else false end
     group by 1, 2 having count(*) >= 30) x;
  if p_generacion is not null then
    delete from centro_base_tmp where (data->>'generacion') is distinct from p_generacion::text;
  end if;
  select count(*) into v_base from centro_base_tmp;
  if v_base < 30 then
    v := jsonb_build_object('suficiente', false, 'minimo', 30, 'generaciones', v_generaciones);
    insert into public.centro_estadisticas (centro_id, carrera, tipo, datos) values (p_centro, v_clave, 'choques', v)
      on conflict (centro_id, carrera, tipo) do update set datos = excluded.datos, calculado_at = now();
    return v;
  end if;

  with ramos as (
    select b.user_id, r,
      upper(coalesce(nullif(r->>'sigla', ''), nullif(r->'origen'->>'ramoKey', ''), nullif(r->>'nombre', ''))) as ramo
    from centro_base_tmp b
    cross join lateral jsonb_array_elements(case when jsonb_typeof(b.data->'ramos') = 'array' then b.data->'ramos' else '[]'::jsonb end) r
  ),
  crudo as (
    select x.user_id, x.ramo, x.r->>'nombre' as nombre, c->>'fecha' as fecha
      from ramos x cross join lateral jsonb_array_elements(case when jsonb_typeof(x.r->'categorias') = 'array' then x.r->'categorias' else '[]'::jsonb end) c
    union all
    select x.user_id, x.ramo, x.r->>'nombre', n->>'fecha'
      from ramos x cross join lateral jsonb_array_elements(case when jsonb_typeof(x.r->'categorias') = 'array' then x.r->'categorias' else '[]'::jsonb end) c
      cross join lateral jsonb_array_elements(case when jsonb_typeof(c->'notas') = 'array' then c->'notas' else '[]'::jsonb end) n
  ),
  -- Una fecha imposible (2027-02-31) con `::date` botaba la cuenta de todo el
  -- centro: make_date sobre el día 1 más los días no falla nunca.
  fechas as (
    select user_id, ramo, nombre, case when fecha ~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      then make_date(left(fecha, 4)::integer, substr(fecha, 6, 2)::integer, 1) + (right(fecha, 2)::integer - 1) end as dia
      from crudo
     where ramo is not null
  ),
  evals as (
    select distinct user_id, ramo, nombre, dia from fechas
     where dia between (now() at time zone 'America/Santiago')::date and (now() at time zone 'America/Santiago')::date + 60
  ),
  nombres as (select ramo, mode() within group (order by nombre) as nombre from evals group by ramo),
  por_dia as (
    select user_id, dia, array_agg(distinct ramo order by ramo) as rs from evals group by user_id, dia
    having count(distinct ramo) >= 2
  ),
  dias as (
    select dia, count(*)::integer as personas from por_dia group by dia having count(*) >= 5
  ),
  pares as (
    select p.dia, a.ramo as a, b.ramo as b, count(*)::integer as personas,
      row_number() over (partition by p.dia order by count(*) desc, a.ramo, b.ramo) as k
      from por_dia p
      cross join lateral unnest(p.rs) a(ramo)
      cross join lateral unnest(p.rs) b(ramo)
     where a.ramo < b.ramo
     group by p.dia, a.ramo, b.ramo
    having count(*) >= 5
  ),
  semanas as (
    select date_trunc('week', dia)::date as semana, user_id from evals
     group by 1, 2 having count(distinct (ramo, dia)) >= 3
  )
  select jsonb_build_object(
    'suficiente', true,
    'generaciones', v_generaciones,
    'base', (v_base / 10) * 10,
    'dias', coalesce((
      select jsonb_agg(jsonb_build_object('fecha', d.dia, 'personas', (d.personas / 5) * 5,
        'pares', coalesce((select jsonb_agg(jsonb_build_object('a', q.a, 'b', q.b,
            'nombre_a', na.nombre, 'nombre_b', nb.nombre, 'personas', (q.personas / 5) * 5) order by q.k)
          from pares q left join nombres na on na.ramo = q.a left join nombres nb on nb.ramo = q.b
          where q.dia = d.dia and q.k <= 2), '[]'::jsonb)) order by d.dia)
      from (select * from dias order by dia limit 12) d), '[]'::jsonb),
    'semanas', coalesce((
      select jsonb_agg(jsonb_build_object('semana', s.semana, 'personas', (s.personas / 5) * 5) order by s.semana)
      from (select semana, count(*)::integer as personas from semanas group by semana having count(*) >= 5 order by semana limit 9) s), '[]'::jsonb)
  ) into v;
  insert into public.centro_estadisticas (centro_id, carrera, tipo, datos) values (p_centro, v_clave, 'choques', v)
    on conflict (centro_id, carrera, tipo) do update set datos = excluded.datos, calculado_at = now();
  return v;
end; $$;
revoke all on function public.centro_choques(uuid, text, integer) from public, anon;
grant execute on function public.centro_choques(uuid, text, integer) to authenticated;

-- Ramos críticos: los ramos de la carrera (30 o más personas con promedio en
-- los últimos 150 días) donde a más gente le está costando. Porcentajes
-- redondeados a 5 y personas a la decena, para que nadie despeje a nadie.
create or replace function public.centro_ramos_criticos(p_centro uuid, p_carrera text default null)
returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_base integer; v_tenant text; v jsonb;
begin
  v_tenant := public.centro_validar(p_centro, p_carrera);
  select datos into v from public.centro_estadisticas
   where centro_id = p_centro and carrera = coalesce(p_carrera, '') and tipo = 'criticos'
     and calculado_at > now() - interval '6 hours';
  if v is not null then return v; end if;
  create temp table if not exists centro_base_tmp (user_id uuid, data jsonb) on commit drop;
  truncate centro_base_tmp;
  insert into centro_base_tmp select * from public.centro_base(p_centro, p_carrera);
  select count(*) into v_base from centro_base_tmp;
  if v_base < 30 then
    v := jsonb_build_object('suficiente', false, 'minimo', 30);
    insert into public.centro_estadisticas (centro_id, carrera, tipo, datos) values (p_centro, coalesce(p_carrera, ''), 'criticos', v)
      on conflict (centro_id, carrera, tipo) do update set datos = excluded.datos, calculado_at = now();
    return v;
  end if;

  with notas as (
    select cn.ramo_sigla as sigla, cn.promedio
      from public.curso_notas cn join centro_base_tmp b on b.user_id = cn.user_id
     where cn.tenant = v_tenant and cn.updated_at > now() - interval '150 days'
  ),
  agg as (
    select sigla, count(*)::integer as personas,
      round(avg(promedio), 1) as promedio,
      (round(20.0 * count(*) filter (where round(promedio, 1) < 4.0) / count(*)) * 5)::integer as bajo,
      (round(20.0 * count(*) filter (where round(promedio, 1) between 4.0 and 4.4) / count(*)) * 5)::integer as borde
      from notas group by sigla having count(*) >= 30
  ),
  nombres as (
    select upper(coalesce(nullif(r->>'sigla', ''), nullif(r->'origen'->>'ramoKey', ''))) as sigla,
      mode() within group (order by r->>'nombre') as nombre
      from centro_base_tmp b
      cross join lateral jsonb_array_elements(case when jsonb_typeof(b.data->'ramos') = 'array' then b.data->'ramos' else '[]'::jsonb end) r
     group by 1
  )
  select jsonb_build_object('suficiente', true, 'base', (v_base / 10) * 10,
    'ramos', coalesce(jsonb_agg(jsonb_build_object('sigla', a.sigla, 'nombre', n.nombre,
        'personas', (a.personas / 10) * 10, 'promedio', a.promedio, 'bajo', a.bajo, 'borde', a.borde)
      order by a.bajo desc, a.borde desc, a.sigla), '[]'::jsonb))
    into v
    from (select * from agg order by bajo desc, borde desc, sigla limit 8) a
    left join nombres n on n.sigla = a.sigla;
  insert into public.centro_estadisticas (centro_id, carrera, tipo, datos) values (p_centro, coalesce(p_carrera, ''), 'criticos', v)
    on conflict (centro_id, carrera, tipo) do update set datos = excluded.datos, calculado_at = now();
  return v;
end; $$;
revoke all on function public.centro_ramos_criticos(uuid, text) from public, anon;
grant execute on function public.centro_ramos_criticos(uuid, text) to authenticated;

-- ── Fase 4: ayudantías del CA y QR de bienvenida ──

-- Ayudantías: el centro la publica para un ramo; le aparece en Inicio solo a
-- quien tiene ese ramo. Como los avisos, el servidor entrega por universidad y
-- el celular decide con sus propios ramos. «Me apunto» es un contador sin nombre.
create table if not exists public.centro_ayudantias (
  id          uuid primary key default gen_random_uuid(),
  centro_id   uuid not null references public.centros(id) on delete cascade,
  autor_id    uuid references auth.users(id) on delete set null,
  sigla       text not null check (sigla ~ '^[A-Z0-9]{2,12}$'),
  ramo        text not null check (char_length(ramo) between 2 and 80),
  carrera     text,
  inicio      timestamptz not null,
  lugar       text not null check (char_length(lugar) between 2 and 80),
  detalle     text check (detalle is null or char_length(detalle) <= 300),
  link        text check (link is null or link ~ '^https://[^\s/@]+\.[^\s@]+$'),
  interesados integer not null default 0,
  retirado_at timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists centro_ayudantias_centro on public.centro_ayudantias (centro_id, inicio desc);
alter table public.centro_ayudantias enable row level security;
revoke all on public.centro_ayudantias from public, anon, authenticated;

create or replace function public.centro_publicar_ayudantia(p_centro uuid, p_sigla text, p_ramo text,
  p_inicio timestamptz, p_lugar text, p_detalle text, p_link text, p_carrera text)
returns uuid language plpgsql security definer set search_path = public as $$
declare c public.centros%rowtype; recientes integer; nuevo uuid;
begin
  select * into c from public.centros where id = p_centro;
  if c.id is null or c.estado <> 'aprobado' then raise exception 'el centro no está aprobado'; end if;
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  if p_carrera is not null and not (p_carrera = any (c.carreras)) then raise exception 'esa carrera no es del centro'; end if;
  if p_inicio < now() or p_inicio > now() + interval '45 days' then raise exception 'la fecha tiene que ser en los próximos 45 días'; end if;
  -- Más que los avisos, pero con techo: una ayudantía por día en promedio.
  select count(*) into recientes from public.centro_ayudantias where centro_id = p_centro and created_at > now() - interval '7 days';
  if recientes >= 7 then raise exception 'ya publicaron 7 ayudantías esta semana'; end if;
  insert into public.centro_ayudantias (centro_id, autor_id, sigla, ramo, carrera, inicio, lugar, detalle, link)
  values (p_centro, auth.uid(), upper(trim(p_sigla)), trim(p_ramo), p_carrera, p_inicio, trim(p_lugar),
          nullif(trim(coalesce(p_detalle, '')), ''), nullif(trim(coalesce(p_link, '')), ''))
  returning id into nuevo;
  return nuevo;
end; $$;
revoke all on function public.centro_publicar_ayudantia(uuid, text, text, timestamptz, text, text, text, text) from public, anon;
grant execute on function public.centro_publicar_ayudantia(uuid, text, text, timestamptz, text, text, text, text) to authenticated;

create or replace function public.centro_retirar_ayudantia(p_ayudantia uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_centro uuid;
begin
  select centro_id into v_centro from public.centro_ayudantias where id = p_ayudantia;
  if v_centro is null or public.centro_rol(v_centro) is null then raise exception 'no eres parte de este centro'; end if;
  update public.centro_ayudantias set retirado_at = now() where id = p_ayudantia and retirado_at is null;
end; $$;
revoke all on function public.centro_retirar_ayudantia(uuid) from public, anon;
grant execute on function public.centro_retirar_ayudantia(uuid) to authenticated;

create or replace function public.centro_mis_ayudantias(p_centro uuid)
returns table (id uuid, sigla text, ramo text, carrera text, inicio timestamptz, lugar text, detalle text,
  link text, interesados integer, retirado boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  return query select a.id, a.sigla, a.ramo, a.carrera, a.inicio, a.lugar, a.detalle, a.link, a.interesados,
      a.retirado_at is not null
    from public.centro_ayudantias a
   where a.centro_id = p_centro and a.inicio > now() - interval '14 days'
   order by a.inicio limit 30;
end; $$;
revoke all on function public.centro_mis_ayudantias(uuid) from public, anon;
grant execute on function public.centro_mis_ayudantias(uuid) to authenticated;

create or replace function public.ayudantias_centros(p_tenant text)
returns table (id uuid, centro_id uuid, centro text, carreras text[], carrera text, sigla text, ramo text,
  inicio timestamptz, lugar text, detalle text, link text)
language sql stable security definer set search_path = public as $$
  select a.id, c.id, c.nombre, c.carreras, a.carrera, a.sigla, a.ramo, a.inicio, a.lugar, a.detalle, a.link
    from public.centro_ayudantias a join public.centros c on c.id = a.centro_id
   where c.tenant = p_tenant and c.estado = 'aprobado' and a.retirado_at is null
     and a.inicio between now() - interval '2 hours' and now() + interval '21 days'
   order by a.inicio limit 60;
$$;
revoke all on function public.ayudantias_centros(text) from public, anon;
grant execute on function public.ayudantias_centros(text) to authenticated;

-- +1 o -1: quien se arrepiente se baja. El dispositivo recuerda su estado.
create or replace function public.centro_ayudantia_interes(p_ayudantia uuid, p_voy boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  update public.centro_ayudantias
     set interesados = greatest(0, interesados + case when p_voy then 1 else -1 end)
   where id = p_ayudantia and retirado_at is null;
end; $$;
revoke all on function public.centro_ayudantia_interes(uuid, boolean) from public, anon;
grant execute on function public.centro_ayudantia_interes(uuid, boolean) to authenticated;

-- QR de bienvenida: un link por centro que deja la universidad (y la carrera,
-- si el centro tiene una sola) ya elegidas en el onboarding. Solo cuenta
-- cuántos se crearon la cuenta con él.
alter table public.centros add column if not exists codigo_bienvenida text unique
  check (codigo_bienvenida is null or codigo_bienvenida ~ '^[A-Z0-9]{8}$');
alter table public.centros add column if not exists bienvenidas integer not null default 0;

create or replace function public.centro_codigo_bienvenida(p_centro uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.centros%rowtype; v text;
begin
  select * into c from public.centros where id = p_centro;
  if c.id is null or c.estado <> 'aprobado' then raise exception 'el centro no está aprobado'; end if;
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  v := c.codigo_bienvenida;
  if v is null then
    loop
      v := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      begin
        update public.centros set codigo_bienvenida = v where id = p_centro;
        exit;
      exception when unique_violation then null;
      end;
    end loop;
  end if;
  return jsonb_build_object('codigo', v, 'bienvenidas', c.bienvenidas);
end; $$;
revoke all on function public.centro_codigo_bienvenida(uuid) from public, anon;
grant execute on function public.centro_codigo_bienvenida(uuid) to authenticated;

-- Lo que el onboarding necesita: universidad, carreras y nombre. Es lo mismo
-- que el centro muestra en su propia página; nada de sus miembros.
create or replace function public.centro_bienvenida(p_codigo text)
returns table (centro text, tenant text, carreras text[])
language sql stable security definer set search_path = public as $$
  select c.nombre, c.tenant, c.carreras from public.centros c
   where c.codigo_bienvenida = upper(trim(p_codigo)) and c.estado = 'aprobado';
$$;
revoke all on function public.centro_bienvenida(text) from public, anon;
grant execute on function public.centro_bienvenida(text) to authenticated;

create or replace function public.centro_bienvenida_contar(p_codigo text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  -- Solo cuentas recién creadas: así un link viejo no infla el número.
  if not exists (select 1 from auth.users where id = auth.uid() and created_at > now() - interval '2 days') then return; end if;
  update public.centros set bienvenidas = bienvenidas + 1
   where codigo_bienvenida = upper(trim(p_codigo)) and estado = 'aprobado';
end; $$;
revoke all on function public.centro_bienvenida_contar(text) from public, anon;
grant execute on function public.centro_bienvenida_contar(text) to authenticated;

-- ── Fase 5: verificado por el CA y encuestas ──

-- Verificado por el CA: la directiva revisa el programa que GradeHub tiene de
-- un ramo de su carrera. «Coincide» pone un sello en la ficha de ese ramo;
-- «tiene un error» le llega a Administración con la nota. El programa sigue
-- mandando: el sello no cambia ninguna ponderación.
create table if not exists public.centro_verificaciones (
  centro_id   uuid not null references public.centros(id) on delete cascade,
  ramo_key    text not null check (char_length(ramo_key) between 2 and 120),
  ramo        text not null check (char_length(ramo) between 2 and 120),
  sigla       text check (sigla is null or sigla ~ '^[A-Z0-9-]{2,16}$'),
  estado      text not null check (estado in ('coincide', 'difiere')),
  nota        text check (nota is null or char_length(nota) <= 500),
  autor_id    uuid references auth.users(id) on delete set null,
  revisado_at timestamptz not null default now(),
  primary key (centro_id, ramo_key)
);
alter table public.centro_verificaciones enable row level security;
revoke all on public.centro_verificaciones from public, anon, authenticated;

create or replace function public.centro_verificar_programa(p_centro uuid, p_ramo_key text, p_ramo text,
  p_sigla text, p_estado text, p_nota text)
returns void language plpgsql security definer set search_path = public as $$
declare c public.centros%rowtype;
begin
  select * into c from public.centros where id = p_centro;
  if c.id is null or c.estado <> 'aprobado' then raise exception 'el centro no está aprobado'; end if;
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  if p_estado not in ('coincide', 'difiere') then raise exception 'estado inválido'; end if;
  if p_estado = 'difiere' and char_length(trim(coalesce(p_nota, ''))) < 5 then raise exception 'cuenta qué no coincide'; end if;
  insert into public.centro_verificaciones (centro_id, ramo_key, ramo, sigla, estado, nota, autor_id, revisado_at)
  values (p_centro, trim(p_ramo_key), trim(p_ramo), nullif(upper(trim(coalesce(p_sigla, ''))), ''), p_estado,
          nullif(trim(coalesce(p_nota, '')), ''), auth.uid(), now())
  on conflict (centro_id, ramo_key) do update
    set ramo = excluded.ramo, sigla = excluded.sigla, estado = excluded.estado, nota = excluded.nota,
        autor_id = excluded.autor_id, revisado_at = now();
end; $$;
revoke all on function public.centro_verificar_programa(uuid, text, text, text, text, text) from public, anon;
grant execute on function public.centro_verificar_programa(uuid, text, text, text, text, text) to authenticated;

create or replace function public.centro_mis_verificaciones(p_centro uuid)
returns table (ramo_key text, ramo text, sigla text, estado text, nota text, revisado_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  return query select v.ramo_key, v.ramo, v.sigla, v.estado, v.nota, v.revisado_at
    from public.centro_verificaciones v where v.centro_id = p_centro order by v.revisado_at desc limit 200;
end; $$;
revoke all on function public.centro_mis_verificaciones(uuid) from public, anon;
grant execute on function public.centro_mis_verificaciones(uuid) to authenticated;

-- Lo que ve un estudiante: los sellos vigentes (180 días) de su universidad.
create or replace function public.verificaciones_centros(p_tenant text)
returns table (ramo_key text, centro text, revisado_at timestamptz)
language sql stable security definer set search_path = public as $$
  select distinct on (v.ramo_key) v.ramo_key, c.nombre, v.revisado_at
    from public.centro_verificaciones v join public.centros c on c.id = v.centro_id
   where c.tenant = p_tenant and c.estado = 'aprobado' and v.estado = 'coincide'
     and v.revisado_at > now() - interval '180 days'
   order by v.ramo_key, v.revisado_at desc;
$$;
revoke all on function public.verificaciones_centros(text) from public, anon;
grant execute on function public.verificaciones_centros(text) to authenticated;

create or replace function public.admin_programas_con_error()
returns table (centro text, tenant text, ramo text, sigla text, nota text, revisado_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform admin.exigir_administrador();
  return query select c.nombre, c.tenant, v.ramo, v.sigla, v.nota, v.revisado_at
    from public.centro_verificaciones v join public.centros c on c.id = v.centro_id
   where v.estado = 'difiere' and v.revisado_at > now() - interval '90 days'
   order by v.revisado_at desc limit 50;
end; $$;
revoke all on function public.admin_programas_con_error() from public, anon;
grant execute on function public.admin_programas_con_error() to authenticated;

-- Encuestas: una pregunta de 2 a 4 opciones a la carrera. El voto se cuenta en
-- la encuesta y, aparte, se anota SOLO que esa cuenta ya votó (para que vote
-- una vez). Nunca se guarda qué eligió quién. Los resultados se ven desde 10
-- votos y SOLO cuando la encuesta cerró (revisión de seguridad 2026-12-14): si
-- se vieran en vivo, mirar antes y después de que alguien vota dice qué votó.
create table if not exists public.centro_encuestas (
  id          uuid primary key default gen_random_uuid(),
  centro_id   uuid not null references public.centros(id) on delete cascade,
  autor_id    uuid references auth.users(id) on delete set null,
  pregunta    text not null check (char_length(pregunta) between 5 and 140),
  opciones    text[] not null check (array_length(opciones, 1) between 2 and 4),
  votos       integer[] not null,
  total       integer not null default 0,
  carrera     text,
  anio        smallint check (anio is null or anio between 1 and 7),
  desde       timestamptz not null default now(),
  hasta       timestamptz not null,
  retirado_at timestamptz,
  created_at  timestamptz not null default now(),
  check (array_length(votos, 1) = array_length(opciones, 1)),
  check (hasta > desde and hasta <= desde + interval '15 days')
);
create index if not exists centro_encuestas_centro on public.centro_encuestas (centro_id, created_at desc);
alter table public.centro_encuestas enable row level security;
revoke all on public.centro_encuestas from public, anon, authenticated;

create table if not exists public.centro_encuesta_votos (
  encuesta_id uuid not null references public.centro_encuestas(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  primary key (encuesta_id, user_id)
);
alter table public.centro_encuesta_votos enable row level security;
revoke all on public.centro_encuesta_votos from public, anon, authenticated;

create or replace function public.centro_crear_encuesta(p_centro uuid, p_pregunta text, p_opciones text[],
  p_carrera text, p_anio smallint, p_dias integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare c public.centros%rowtype; recientes integer; nuevo uuid; ops text[]; d integer;
begin
  select * into c from public.centros where id = p_centro;
  if c.id is null or c.estado <> 'aprobado' then raise exception 'el centro no está aprobado'; end if;
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  if p_carrera is not null and not (p_carrera = any (c.carreras)) then raise exception 'esa carrera no es del centro'; end if;
  select array_agg(trim(o)) into ops from unnest(p_opciones) o where char_length(trim(o)) between 1 and 60;
  if ops is null or array_length(ops, 1) not between 2 and 4 then raise exception 'pon entre 2 y 4 opciones'; end if;
  select count(*) into recientes from public.centro_encuestas where centro_id = p_centro and created_at > now() - interval '7 days';
  if recientes >= 2 then raise exception 'ya hicieron 2 encuestas esta semana'; end if;
  d := least(greatest(coalesce(p_dias, 3), 1), 14);
  insert into public.centro_encuestas (centro_id, autor_id, pregunta, opciones, votos, carrera, anio, hasta)
  values (p_centro, auth.uid(), trim(p_pregunta), ops, array_fill(0, array[array_length(ops, 1)]), p_carrera, p_anio,
          now() + make_interval(days => d))
  returning id into nuevo;
  return nuevo;
end; $$;
revoke all on function public.centro_crear_encuesta(uuid, text, text[], text, smallint, integer) from public, anon;
grant execute on function public.centro_crear_encuesta(uuid, text, text[], text, smallint, integer) to authenticated;

create or replace function public.centro_retirar_encuesta(p_encuesta uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_centro uuid;
begin
  select centro_id into v_centro from public.centro_encuestas where id = p_encuesta;
  if v_centro is null or public.centro_rol(v_centro) is null then raise exception 'no eres parte de este centro'; end if;
  update public.centro_encuestas set retirado_at = now() where id = p_encuesta and retirado_at is null;
end; $$;
revoke all on function public.centro_retirar_encuesta(uuid) from public, anon;
grant execute on function public.centro_retirar_encuesta(uuid) to authenticated;

create or replace function public.centro_mis_encuestas(p_centro uuid)
returns table (id uuid, pregunta text, opciones text[], votos integer[], total integer, carrera text, anio smallint,
  desde timestamptz, hasta timestamptz, retirado boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.centro_rol(p_centro) is null then raise exception 'no eres parte de este centro'; end if;
  return query select e.id, e.pregunta, e.opciones,
      case when e.total >= 10 and (e.retirado_at is not null or e.hasta <= now()) then e.votos end,
      e.total, e.carrera, e.anio, e.desde, e.hasta, e.retirado_at is not null
    from public.centro_encuestas e where e.centro_id = p_centro order by e.created_at desc limit 20;
end; $$;
revoke all on function public.centro_mis_encuestas(uuid) from public, anon;
grant execute on function public.centro_mis_encuestas(uuid) to authenticated;

-- Lo que recibe un estudiante: las vigentes de su universidad, sin resultados.
-- El celular filtra por carrera y año.
create or replace function public.encuestas_centros(p_tenant text)
returns table (id uuid, centro_id uuid, centro text, carreras text[], carrera text, anio smallint,
  pregunta text, opciones text[], hasta timestamptz)
language sql stable security definer set search_path = public as $$
  select e.id, c.id, c.nombre, c.carreras, e.carrera, e.anio, e.pregunta, e.opciones, e.hasta
    from public.centro_encuestas e join public.centros c on c.id = e.centro_id
   where c.tenant = p_tenant and c.estado = 'aprobado' and e.retirado_at is null
     and now() between e.desde and e.hasta
   order by e.desde desc limit 20;
$$;
revoke all on function public.encuestas_centros(text) from public, anon;
grant execute on function public.encuestas_centros(text) to authenticated;

-- Votar ya no devuelve resultados: la encuesta sigue abierta y verlos en vivo
-- dejaría despejar votos ajenos (ver arriba). Solo vota gente de la misma
-- universidad del centro, para que cuentas de otro lado no inflen una opción.
create or replace function public.centro_votar_encuesta(p_encuesta uuid, p_opcion integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); e public.centro_encuestas%rowtype; ya boolean := false;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  select * into e from public.centro_encuestas where id = p_encuesta;
  if e.id is null or e.retirado_at is not null or now() not between e.desde and e.hasta then raise exception 'la encuesta ya cerró'; end if;
  if p_opcion is null or p_opcion < 1 or p_opcion > array_length(e.opciones, 1) then raise exception 'opción inválida'; end if;
  if not exists (select 1 from public.user_ramos u join public.centros c on c.id = e.centro_id
                  where u.user_id = yo and u.data->>'tenant' = c.tenant) then
    raise exception 'esta encuesta es para otra universidad';
  end if;
  begin
    insert into public.centro_encuesta_votos (encuesta_id, user_id) values (p_encuesta, yo);
  exception when unique_violation then ya := true;
  end;
  if not ya then
    update public.centro_encuestas set votos[p_opcion] = votos[p_opcion] + 1, total = total + 1
     where id = p_encuesta returning * into e;
  end if;
  return jsonb_build_object('ya_habia_votado', ya, 'total', null, 'votos', null);
end; $$;
revoke all on function public.centro_votar_encuesta(uuid, integer) from public, anon;
grant execute on function public.centro_votar_encuesta(uuid, integer) to authenticated;

commit;
