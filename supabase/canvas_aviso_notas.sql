-- Aviso de notas nuevas de Canvas (Lucas, 2026-12-15: «de qué le sirve a alguien
-- un aviso de Canvas 60 min tarde»). Va DESPUÉS de canvas_conexion.sql y de
-- amigos_avisos_webhook.sql. Reaplicable.
--
-- CÓMO FUNCIONA
--   1. Quien prende «Notas nuevas de Canvas» en la app manda su token de Canvas
--      a gradehub.cl/canvas-conexion con uso 'aviso' (queda cifrado en
--      canvas_conexiones, igual que para el agente, con la llave que vive solo
--      en Cloudflare) y registra el token de avisos de su iPhone.
--   2. pg_cron llama cada 20 segundos a gradehub.cl/canvas-revisar con un
--      secreto. Esa función toma un lote de conexiones que no se revisan hace 4
--      minutos, descifra cada token en Cloudflare, lee en Canvas las últimas
--      notas publicadas y devuelve qué tareas son nuevas y el texto del aviso.
--   3. El aviso entra a avisos_salientes y avisos-push lo manda a Apple.
--
-- PRIVACIDAD (privacidad.html)
--   - Opcional y separado del agente: prender el aviso no le da Canvas al
--     agente, ni al revés.
--   - Se guardan solo los ids de las tareas ya avisadas (nunca la nota, el
--     puntaje ni el nombre). El aviso dice el ramo y la evaluación, no la nota.
--   - La base sola no puede leer el token: la llave está en Cloudflare.
--
-- ACCESO Y BORRADO (reabre la auditoría, AGENTS.md)
--   - canvas_conexiones y canvas_dispositivos: RLS sin políticas y sin permisos;
--     todo pasa por RPC. Las de servidor exigen el secreto de Vault
--     'canvas_revisar_secreto'. user_id → auth.users ON DELETE CASCADE.
--   - Apagar el aviso borra los ids vistos y los tokens de avisos; si el agente
--     tampoco usa Canvas, borra la conexión entera.
begin;

alter table public.canvas_conexiones add column if not exists agente boolean not null default true;
alter table public.canvas_conexiones add column if not exists aviso boolean not null default false;
alter table public.canvas_conexiones add column if not exists aviso_base boolean not null default false;
alter table public.canvas_conexiones add column if not exists aviso_vistos integer[] not null default '{}'
  check (cardinality(aviso_vistos) <= 400);
alter table public.canvas_conexiones add column if not exists aviso_revisado timestamptz;
create index if not exists canvas_conexiones_aviso_idx on public.canvas_conexiones (aviso_revisado nulls first) where aviso;

create table if not exists public.canvas_dispositivos (
  token          text primary key check (token ~ '^[0-9a-f]{64,200}$'),
  user_id        uuid not null references auth.users(id) on delete cascade,
  actualizado_at timestamptz not null default now()
);
create index if not exists canvas_dispositivos_user_idx on public.canvas_dispositivos (user_id);
alter table public.canvas_dispositivos enable row level security;
revoke all on public.canvas_dispositivos from public, anon, authenticated;

-- ─── Lo que llama la app (con sesión) ───────────────────────────────────────

-- Después de guardar la conexión (canvas-conexion.js): para qué sirve. Una
-- conexión nueva hecha solo para el aviso no le da Canvas al agente.
create or replace function public.canvas_conexion_uso(p_uso text, p_tenia boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_uso = 'aviso' then
    update public.canvas_conexiones set aviso = true, aviso_base = false, aviso_vistos = '{}', aviso_revisado = null,
      agente = case when coalesce(p_tenia, false) then agente else false end
      where user_id = auth.uid();
  elsif p_uso = 'agente' then
    update public.canvas_conexiones set agente = true where user_id = auth.uid();
  else raise exception 'uso inválido'; end if;
  return jsonb_build_object('ok', found);
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

create or replace function public.canvas_aviso_estado()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v record;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select aviso, vence into v from public.canvas_conexiones where user_id = auth.uid() and vence > now();
  return jsonb_build_object('activo', coalesce(v.aviso, false), 'vence', case when v.aviso then v.vence end);
end $$;

create or replace function public.canvas_aviso_apagar()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from public.canvas_dispositivos where user_id = auth.uid();
  delete from public.canvas_conexiones where user_id = auth.uid() and not agente;
  update public.canvas_conexiones set aviso = false, aviso_base = false, aviso_vistos = '{}', aviso_revisado = null
    where user_id = auth.uid();
  return jsonb_build_object('activo', false);
end $$;

-- Un token de avisos es de un iPhone: si otra cuenta lo tenía, pasa a esta.
create or replace function public.canvas_aviso_dispositivo(p_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t text := lower(btrim(coalesce(p_token, '')));
begin
  if uid is null then raise exception 'sin sesión'; end if;
  if t !~ '^[0-9a-f]{64,200}$' then raise exception 'token inválido'; end if;
  insert into public.canvas_dispositivos(token, user_id) values (t, uid)
  on conflict (token) do update set user_id = excluded.user_id, actualizado_at = now();
  delete from public.canvas_dispositivos where user_id = uid and token in (
    select token from public.canvas_dispositivos where user_id = uid order by actualizado_at desc offset 3);
  return true;
end $$;

-- El agente deja de leer Canvas, pero el aviso sigue si estaba prendido.
create or replace function public.borrar_canvas_conexion()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from public.canvas_conexiones where user_id = auth.uid() and not aviso;
  update public.canvas_conexiones set agente = false where user_id = auth.uid();
  return jsonb_build_object('conectado', false, 'vence', null);
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- Igual que en canvas_conexion.sql, más para qué sirve la conexión: Ajustes ›
-- Agentes muestra Canvas conectado solo si es para el agente.
create or replace function public.canvas_conexion_mia(p_prueba text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_fila jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from public.canvas_conexiones where user_id=auth.uid() and vence<=now();
  update public.canvas_conexiones set ultimo_uso=now() where user_id=auth.uid()
    returning jsonb_build_object('user_id',user_id,'llave_version',llave_version,'agente',agente,'aviso',aviso) ||
      case when length(p_prueba)=44 and verificador=encode(sha256(convert_to(p_prueba,'UTF8')),'hex')
        then jsonb_build_object('host',host,'token_cifrado',token_cifrado,'iv',iv,'vence',vence)
        else '{}'::jsonb end into v_fila;
  return v_fila;
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- El agente solo lee una conexión que es para él.
create or replace function public.canvas_conexion_agente(p_token text,p_prueba text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid; v_fila jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then return null; end if;
  select user_id into v_user from public.agent_links where token=p_token and expires_at>now();
  if v_user is null then return null; end if;
  delete from public.canvas_conexiones where user_id=v_user and vence<=now();
  update public.canvas_conexiones set ultimo_uso=now() where user_id=v_user and agente
    returning jsonb_build_object('user_id',user_id,'llave_version',llave_version) ||
      case when length(p_prueba)=44 and verificador=encode(sha256(convert_to(p_prueba,'UTF8')),'hex')
        then jsonb_build_object('host',host,'token_cifrado',token_cifrado,'iv',iv,'vence',vence)
        else '{}'::jsonb end into v_fila;
  return v_fila;
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- ─── Lo que llama gradehub.cl/canvas-revisar (sin sesión, con secreto) ─────

create or replace function public.canvas_revisar_autorizado(p_secreto text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'canvas_revisar_secreto' limit 1;
  return s is not null and length(s) >= 32 and p_secreto is not null
    and encode(sha256(convert_to(p_secreto, 'UTF8')), 'hex') = encode(sha256(convert_to(s, 'UTF8')), 'hex');
end $$;

-- Toma hasta p_limite conexiones con aviso que no se revisan hace 4 minutos (30 en vacaciones) y
-- las marca, para que dos llamadas seguidas no revisen a la misma persona.
create or replace function public.canvas_aviso_lote(p_secreto text, p_limite integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v jsonb;
begin
  if not public.canvas_revisar_autorizado(p_secreto) then raise exception 'no autorizado'; end if;
  delete from public.canvas_conexiones where vence <= now() and not agente;
  with lote as (
    select user_id from public.canvas_conexiones
     where aviso and vence > now() and (aviso_revisado is null or aviso_revisado < now() - case
       -- Fuera del semestre (enero, febrero y julio) basta cada 30 minutos.
       when extract(month from now() at time zone 'America/Santiago') in (1, 2, 7) then interval '30 minutes'
       else interval '4 minutes' end)
     order by aviso_revisado nulls first limit least(greatest(coalesce(p_limite, 0), 0), 40)
     for update skip locked),
  marcadas as (
    update public.canvas_conexiones c set aviso_revisado = now() from lote where c.user_id = lote.user_id
    returning c.user_id, c.llave_version)
  select coalesce(jsonb_agg(jsonb_build_object('user_id', user_id, 'llave_version', llave_version)), '[]'::jsonb) into v from marcadas;
  return v;
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- El cifrado de cada persona del lote, solo si Cloudflare prueba que tiene la
-- llave de esa persona (la misma prueba que usa el agente). Más los ids vistos.
create or replace function public.canvas_aviso_leer(p_secreto text, p_filas jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if not public.canvas_revisar_autorizado(p_secreto) then raise exception 'no autorizado'; end if;
  if jsonb_typeof(p_filas) <> 'array' or jsonb_array_length(p_filas) > 40 then raise exception 'pedido'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('user_id', c.user_id, 'llave_version', c.llave_version, 'host', c.host,
      'token_cifrado', c.token_cifrado, 'iv', c.iv, 'vence', c.vence, 'base', c.aviso_base, 'vistos', to_jsonb(c.aviso_vistos))), '[]'::jsonb) into v
    from jsonb_array_elements(p_filas) f
    join public.canvas_conexiones c on c.user_id::text = f->>'user_id'
   where c.aviso and c.vence > now() and length(f->>'prueba') = 44
     and c.verificador = encode(sha256(convert_to(f->>'prueba', 'UTF8')), 'hex');
  return v;
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- Lo que encontró Cloudflare: ids vistos y, si hay, el aviso para el iPhone.
-- 'rechazado': Canvas ya no acepta el token; se apaga el aviso y se avisa una vez.
create or replace function public.canvas_aviso_guardar(p_secreto text, p_resultados jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare r jsonb; uid uuid; n integer := 0; titulo text; cuerpo text; v_vistos integer[];
begin
  if not public.canvas_revisar_autorizado(p_secreto) then raise exception 'no autorizado'; end if;
  if jsonb_typeof(p_resultados) <> 'array' or jsonb_array_length(p_resultados) > 40 then raise exception 'pedido'; end if;
  delete from public.avisos_salientes where created_at < now() - interval '24 hours';
  for r in select * from jsonb_array_elements(p_resultados) loop
    uid := (r->>'user_id')::uuid;
    titulo := null; cuerpo := null;
    if not exists (select 1 from public.canvas_conexiones where user_id = uid and aviso) then continue; end if;
    if coalesce((r->>'rechazado')::boolean, false) then
      titulo := 'Tu aviso de notas de Canvas se apagó';
      cuerpo := 'Canvas ya no acepta tu token. Conéctalo de nuevo en Ajustes › Canvas para seguir recibiendo avisos.';
      delete from public.canvas_conexiones where user_id = uid and aviso and not agente;
      update public.canvas_conexiones set aviso = false, aviso_base = false, aviso_vistos = '{}' where user_id = uid;
    else
      v_vistos := (select coalesce(array_agg(x::integer), '{}') from (
          select x from jsonb_array_elements_text(coalesce(r->'vistos', '[]'::jsonb)) x where x ~ '^[0-9]{1,10}$' limit 400) t);
      -- Si nada cambió no se escribe: la mayoría de las vueltas.
      update public.canvas_conexiones set aviso_base = true, aviso_vistos = v_vistos
       where user_id = uid and aviso and (not aviso_base or aviso_vistos is distinct from v_vistos);
      if not found then continue; end if;
      titulo := left(r->>'titulo', 80); cuerpo := left(r->>'cuerpo', 200);
    end if;
    if coalesce(titulo, '') <> '' and coalesce(cuerpo, '') <> '' then
      insert into public.avisos_salientes(user_id, token, titulo, cuerpo, enlace)
      select uid, d.token, titulo, cuerpo, 'cl.gradehub.app://notascanvas' from public.canvas_dispositivos d where d.user_id = uid;
      n := n + 1;
    end if;
  end loop;
  return n;
exception when others then
  raise exception using errcode='22023', message='Operación Canvas no disponible.';
end $$;

-- Lo que corre pg_cron: si hay alguien con aviso, llama a Cloudflare.
create or replace function public.canvas_aviso_llamar()
returns void language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  -- De noche no se despierta a nadie (de 2:00 a 6:59 en Chile).
  if extract(hour from now() at time zone 'America/Santiago') between 2 and 6 then return; end if;
  if not exists (select 1 from public.canvas_conexiones where aviso and vence > now()) then return; end if;
  select decrypted_secret into s from vault.decrypted_secrets where name = 'canvas_revisar_secreto' limit 1;
  if s is null then return; end if;
  perform net.http_post(
    url := 'https://gradehub.cl/canvas-revisar',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'X-Canvas-Secreto', s),
    timeout_milliseconds := 25000
  );
end $$;

revoke all on function public.canvas_conexion_uso(text, boolean), public.canvas_aviso_estado(), public.canvas_aviso_apagar(),
  public.canvas_aviso_dispositivo(text), public.borrar_canvas_conexion(), public.canvas_conexion_agente(text, text),
  public.canvas_conexion_mia(text), public.canvas_revisar_autorizado(text), public.canvas_aviso_lote(text, integer), public.canvas_aviso_leer(text, jsonb),
  public.canvas_aviso_guardar(text, jsonb), public.canvas_aviso_llamar() from public, anon, authenticated;
grant execute on function public.canvas_conexion_uso(text, boolean), public.canvas_aviso_estado(), public.canvas_aviso_apagar(),
  public.canvas_aviso_dispositivo(text), public.borrar_canvas_conexion(), public.canvas_conexion_mia(text) to authenticated;
grant execute on function public.canvas_conexion_agente(text, text) to anon, authenticated;
-- Cloudflare llama sin sesión, con la clave publicable; el secreto es la puerta.
grant execute on function public.canvas_aviso_lote(text, integer), public.canvas_aviso_leer(text, jsonb),
  public.canvas_aviso_guardar(text, jsonb) to anon;

commit;

-- Cada 20 segundos (de noche no hace nada, ver canvas_aviso_llamar). Cada llamada
-- revisa hasta 20 personas: ~300 cada 4-5 minutos. cron.schedule con el mismo
-- nombre lo actualiza: reaplicar no lo duplica.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-canvas-aviso', '20 seconds', 'select public.canvas_aviso_llamar()');
  else
    raise notice 'pg_cron no está activo: el aviso de Canvas no quedó programado.';
  end if;
end $$;
