-- Avisos que un agente conectado por MCP le deja a la persona en Inicio (#1444).
--
-- Aplícalo DESPUÉS de `agente_mcp.sql` (crea `agent_links`) y ANTES de mergear
-- el PR que agrega `dejar_aviso`. Es reaplicable.
--
-- Un aviso es texto corto («mañana tienes el control 2 de Cálculo»). No toca
-- notas, pautas ni el semestre: solo se muestra en Inicio hasta su fecha de
-- vencimiento o hasta que la persona lo descarta.
--
-- SIN SPAM. Un agente que se entusiasma puede llenar Inicio. Por eso:
--   * tope de 5 avisos nuevos por persona y por día (hora de Chile), sumando
--     todos sus agentes;
--   * como mucho 8 vivos a la vez;
--   * el mismo texto vivo no se repite: se devuelve el que ya estaba;
--   * vencen solos, como máximo en 14 días.
--
-- PRIVACIDAD. FK a auth.users ON DELETE CASCADE: borrar la cuenta borra sus
-- avisos. Si la persona desvincula al agente, sus avisos se borran con él
-- (agent_link_id ON DELETE CASCADE): desconectar tiene que limpiar Inicio.
-- RLS activo y sin políticas: nadie lee la tabla directo, solo por estas RPC.

create table if not exists public.agent_notices (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  agent_link_id  uuid references public.agent_links(id) on delete cascade,
  agente         text,
  texto          text not null check (length(texto) between 1 and 180),
  ramo           text,
  ramo_key       text,
  fuente         text,
  vence          date not null,
  status         text not null default 'activo' check (status in ('activo','descartado','retirado')),
  created_at     timestamptz not null default now(),
  resolved_at    timestamptz
);
create index if not exists agent_notices_user_activo
  on public.agent_notices(user_id, vence)
  where status = 'activo';
create index if not exists agent_notices_user_creado
  on public.agent_notices(user_id, created_at desc);

alter table public.agent_notices enable row level security;
revoke all on table public.agent_notices from public, anon, authenticated;

-- Hoy en Chile. Los vencimientos y el tope diario se cuentan en la hora de la
-- persona, no en UTC: a las 22:00 de Santiago ya es mañana en UTC.
create or replace function public.agente_hoy_chile()
returns date
language sql
stable
as $$ select (now() at time zone 'America/Santiago')::date $$;

create or replace function public.dejar_aviso_agente(
  p_token text,
  p_texto text,
  p_ramo text default null,
  p_ramo_key text default null,
  p_vence date default null,
  p_fuente text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_link record;
  v_texto text;
  v_vence date;
  v_hoy date := public.agente_hoy_chile();
  v_existente uuid;
  v_hoy_cuenta integer;
  v_vivos integer;
  v_id uuid;
begin
  select id, user_id, agente into v_link
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_link.user_id is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  -- Una sola línea, sin caracteres de control ni espacios repetidos.
  v_texto := btrim(regexp_replace(regexp_replace(coalesce(p_texto,''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
  if length(v_texto) not between 3 and 180 then
    raise exception 'Aviso inválido: escribe entre 3 y 180 caracteres.';
  end if;
  if p_ramo is not null and length(btrim(p_ramo)) not between 1 and 160 then
    raise exception 'Aviso inválido: el ramo no es válido.';
  end if;
  if p_fuente is not null and length(btrim(p_fuente)) > 200 then
    raise exception 'Aviso inválido: la fuente es demasiado larga.';
  end if;

  v_vence := coalesce(p_vence, v_hoy + 2);
  if v_vence < v_hoy or v_vence > v_hoy + 14 then
    raise exception 'Aviso inválido: vence tiene que ser entre hoy y 14 días más.';
  end if;

  -- Limpieza oportunista: lo vencido hace más de 30 días ya no le sirve a nadie.
  delete from public.agent_notices
   where user_id = v_link.user_id and vence < v_hoy - 30;

  select id into v_existente
    from public.agent_notices
   where user_id = v_link.user_id and status = 'activo' and vence >= v_hoy
     and lower(texto) = lower(v_texto)
   limit 1;
  if v_existente is not null then
    return jsonb_build_object('id', v_existente, 'nuevo', false);
  end if;

  select count(*) into v_hoy_cuenta
    from public.agent_notices
   where user_id = v_link.user_id
     and (created_at at time zone 'America/Santiago')::date = v_hoy;
  if v_hoy_cuenta >= 5 then
    raise exception 'Ya hay 5 avisos nuevos hoy para esta persona. Espera a mañana o retira uno que ya no sirva.';
  end if;

  select count(*) into v_vivos
    from public.agent_notices
   where user_id = v_link.user_id and status = 'activo' and vence >= v_hoy;
  if v_vivos >= 8 then
    raise exception 'Esta persona ya tiene 8 avisos vivos. Retira uno con retirar_aviso antes de dejar otro.';
  end if;

  insert into public.agent_notices(user_id, agent_link_id, agente, texto, ramo, ramo_key, fuente, vence)
  values (v_link.user_id, v_link.id, left(coalesce(v_link.agente,'Agente'),60), v_texto,
          nullif(btrim(p_ramo),''), nullif(btrim(p_ramo_key),''), nullif(btrim(p_fuente),''), v_vence)
  returning id into v_id;

  update public.agent_links set last_used_at = now() where id = v_link.id;
  return jsonb_build_object('id', v_id, 'nuevo', true, 'quedanHoy', 4 - v_hoy_cuenta);
end;
$$;

-- Lo que el agente ve de sus avisos: los vivos de la persona, de cualquier
-- agente suyo, para no repetir lo que otro ya avisó.
create or replace function public.listar_avisos_agente(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_hoy date := public.agente_hoy_chile();
begin
  select user_id into v_user
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  return jsonb_build_object(
    'avisos', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', id, 'texto', texto, 'ramo', ramo, 'vence', vence,
               'agente', agente, 'creado', created_at) order by created_at desc)
        from public.agent_notices
       where user_id = v_user and status = 'activo' and vence >= v_hoy
    ), '[]'::jsonb),
    'nuevosHoy', (
      select count(*) from public.agent_notices
       where user_id = v_user and (created_at at time zone 'America/Santiago')::date = v_hoy
    )
  );
end;
$$;

create or replace function public.retirar_aviso_agente(p_token text, p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
begin
  select user_id into v_user
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  update public.agent_notices
     set status = 'retirado', resolved_at = now()
   where id = p_id and user_id = v_user and status = 'activo';
  if not found then raise exception 'No encontré ese aviso vivo: puede que ya haya vencido o que la persona lo haya descartado.'; end if;
  return true;
end;
$$;

-- Lo que la app pinta en Inicio: solo los avisos vivos de la cuenta con sesión.
create or replace function public.listar_avisos_inicio()
returns table(id uuid, texto text, ramo text, ramo_key text, agente text, vence date, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select id, texto, ramo, ramo_key, agente, vence, created_at
    from public.agent_notices
   where user_id = auth.uid() and status = 'activo' and vence >= public.agente_hoy_chile()
   order by vence asc, created_at desc
   limit 8;
$$;

create or replace function public.descartar_aviso_agente(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'No hay sesión activa'; end if;
  update public.agent_notices
     set status = 'descartado', resolved_at = now()
   where id = p_id and user_id = auth.uid() and status = 'activo';
end;
$$;

revoke all on function public.dejar_aviso_agente(text, text, text, text, date, text) from public, authenticated;
revoke all on function public.listar_avisos_agente(text) from public, authenticated;
revoke all on function public.retirar_aviso_agente(text, uuid) from public, authenticated;
revoke all on function public.listar_avisos_inicio() from public, anon;
revoke all on function public.descartar_aviso_agente(uuid) from public, anon;
grant execute on function public.dejar_aviso_agente(text, text, text, text, date, text) to anon, authenticated;
grant execute on function public.listar_avisos_agente(text) to anon, authenticated;
grant execute on function public.retirar_aviso_agente(text, uuid) to anon, authenticated;
grant execute on function public.listar_avisos_inicio() to authenticated;
grant execute on function public.descartar_aviso_agente(uuid) to authenticated;
