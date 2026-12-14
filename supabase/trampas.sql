-- Trampas (honeypots) para bots y scrapers. REAPLICABLE.
--
-- QUÉ ES. Cosas que ninguna persona ni la app tocan nunca, pero que un bot que
-- raspa GradeHub sí encuentra:
--   · Dos RPC señuelo con nombres apetitosos (exportar_programas y
--     programas_catalogo_completo). PostgREST las lista en /rest/v1/ a
--     cualquiera con la llave pública, que es justo donde mira un scraper. La
--     app, la web y el MCP no las llaman (tests/trampas.test.js lo revisa).
--   · Rutas web trampa (/api/programas/, /exportar/) que robots.txt prohíbe:
--     Google y compañía no entran; un bot que lee robots.txt para buscar lo
--     jugoso, sí. Las sirve functions/api/[[ruta]].js y functions/exportar/.
-- Todas responden programas FALSOS con ramos inventados (canarios): si un día
-- aparecen en otra app, es prueba de que nos rasparon.
--
-- QUÉ GUARDA. Tipo de trampa, ruta, una huella de la IP (sha256 con sal
-- secreta, nunca la IP), el user-agent recortado, el país de Cloudflare y la
-- cuenta si venía con sesión. Se borra solo a los 90 días.
--
-- QUÉ NO HACE (todavía). No bloquea a nadie. Primero se mira qué cae durante
-- unos días con admin_trampas_resumen(); bloquear por IP es peligroso porque
-- media universidad sale a internet por la misma IP. Si se bloquea, será por
-- cuenta (trampas_cuentas), y en un cambio aparte.
--
-- ABUSO. Cualquiera puede llamar trampa_registrar, así que tiene topes: 20
-- eventos por huella por hora y 2.000 en total por hora. Pasado eso no se
-- guarda nada, pero la respuesta es la misma.

create schema if not exists admin;

create table if not exists admin.trampas_config(
  id boolean primary key default true check (id),
  sal text not null default encode(sha256(convert_to(gen_random_uuid()::text || clock_timestamp()::text, 'UTF8')), 'hex')
);
insert into admin.trampas_config(id) values (true) on conflict (id) do nothing;
revoke all on admin.trampas_config from public, anon, authenticated;

create table if not exists public.trampas_eventos(
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  tipo text not null check (tipo ~ '^[a-z_]{2,40}$'),
  ruta text check (char_length(ruta) <= 200),
  huella text check (huella ~ '^[0-9a-f]{64}$'),
  user_id uuid references auth.users(id) on delete cascade,
  agente text check (char_length(agente) <= 300),
  pais text check (pais ~ '^[A-Z0-9]{2}$')
);
create index if not exists trampas_eventos_creado on public.trampas_eventos(creado desc);
create index if not exists trampas_eventos_huella on public.trampas_eventos(huella, creado desc);
create index if not exists trampas_eventos_usuario on public.trampas_eventos(user_id) where user_id is not null;
alter table public.trampas_eventos enable row level security;
revoke all on public.trampas_eventos from public, anon, authenticated;

-- Cuentas con sesión que tocaron una trampa. Base para bloquear más adelante.
create table if not exists public.trampas_cuentas(
  user_id uuid primary key references auth.users(id) on delete cascade,
  primera timestamptz not null default now(),
  ultima timestamptz not null default now(),
  veces integer not null default 1,
  -- Un admin la marca si resultó ser un falso positivo.
  descartada boolean not null default false
);
alter table public.trampas_cuentas enable row level security;
revoke all on public.trampas_cuentas from public, anon, authenticated;

-- Registra que alguien tocó una trampa. Nunca falla hacia afuera.
create or replace function public.trampa_registrar(p_tipo text, p_ruta text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  cab jsonb;
  ip text;
  h text;
  uid uuid := auth.uid();
begin
  if p_tipo is null or p_tipo !~ '^[a-z_]{2,40}$' then return; end if;
  begin cab := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  exception when others then cab := '{}'::jsonb; end;
  -- La Function de Pages manda la IP de quien la visitó; si no, la que ve Supabase.
  ip := left(btrim(split_part(coalesce(cab ->> 'x-trampa-ip', cab ->> 'cf-connecting-ip', cab ->> 'x-forwarded-for', ''), ',', 1)), 64);
  if ip <> '' then
    h := encode(sha256(convert_to((select sal from admin.trampas_config where id) || '|' || ip, 'UTF8')), 'hex');
  end if;

  if h is not null and (select count(*) from public.trampas_eventos
        where huella = h and creado > now() - interval '1 hour') >= 20 then return; end if;
  if (select count(*) from public.trampas_eventos where creado > now() - interval '1 hour') >= 2000 then return; end if;

  insert into public.trampas_eventos(tipo, ruta, huella, user_id, agente, pais)
  values (p_tipo, left(p_ruta, 200), h, uid, left(cab ->> 'user-agent', 300),
          case when upper(cab ->> 'cf-ipcountry') ~ '^[A-Z0-9]{2}$' then upper(cab ->> 'cf-ipcountry') end);

  if uid is not null then
    insert into public.trampas_cuentas(user_id) values (uid)
    on conflict (user_id) do update set ultima = now(), veces = public.trampas_cuentas.veces + 1;
  end if;

  if random() < 0.02 then
    delete from public.trampas_eventos where creado < now() - interval '90 days';
  end if;
exception when others then
  return;
end;
$$;

-- Programas FALSOS. Ramos que no existen en ninguna universidad, con siglas
-- que no usa nadie: son el canario. No cambiar sin guardar los anteriores.
create or replace function public.trampas_programas_falsos()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('version', '2026-2', 'programas', jsonb_build_array(
    jsonb_build_object('universidad', 'uc', 'sigla', 'MAT2971', 'nombre', 'Topología de Redes Difusas',
      'evaluaciones', jsonb_build_array(
        jsonb_build_object('nombre', 'Interrogación 1', 'peso', 23),
        jsonb_build_object('nombre', 'Interrogación 2', 'peso', 23),
        jsonb_build_object('nombre', 'Tareas', 'peso', 17),
        jsonb_build_object('nombre', 'Examen', 'peso', 37))),
    jsonb_build_object('universidad', 'uai', 'sigla', 'ING3184', 'nombre', 'Termodinámica de Sistemas Abiertos II',
      'evaluaciones', jsonb_build_array(
        jsonb_build_object('nombre', 'Solemne 1', 'peso', 27),
        jsonb_build_object('nombre', 'Solemne 2', 'peso', 27),
        jsonb_build_object('nombre', 'Laboratorios', 'peso', 13),
        jsonb_build_object('nombre', 'Examen', 'peso', 33))),
    jsonb_build_object('universidad', 'uandes', 'sigla', 'ECO2659', 'nombre', 'Econometría Bayesiana Aplicada',
      'evaluaciones', jsonb_build_array(
        jsonb_build_object('nombre', 'Prueba 1', 'peso', 21),
        jsonb_build_object('nombre', 'Prueba 2', 'peso', 21),
        jsonb_build_object('nombre', 'Controles', 'peso', 19),
        jsonb_build_object('nombre', 'Examen', 'peso', 39))),
    jsonb_build_object('universidad', 'udd', 'sigla', 'DER1447', 'nombre', 'Derecho de Datos Interplanetarios',
      'evaluaciones', jsonb_build_array(
        jsonb_build_object('nombre', 'Cátedra 1', 'peso', 31),
        jsonb_build_object('nombre', 'Cátedra 2', 'peso', 31),
        jsonb_build_object('nombre', 'Examen', 'peso', 38)))
  ));
$$;

-- Señuelos en la API. Responden con programas falsos y registran.
create or replace function public.exportar_programas(p_universidad text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.trampa_registrar('rpc_exportar_programas', left(p_universidad, 40));
  return public.trampas_programas_falsos();
end;
$$;

create or replace function public.programas_catalogo_completo()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.trampa_registrar('rpc_programas_catalogo_completo', null);
  return public.trampas_programas_falsos();
end;
$$;

-- Para el panel de admin (con segundo factor): qué cayó en los últimos días.
create or replace function public.admin_trampas_resumen(p_dias integer default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare desde timestamptz := now() - make_interval(days => least(greatest(coalesce(p_dias, 7), 1), 90));
begin
  perform admin.exigir_administrador();
  return jsonb_build_object(
    'por_tipo', coalesce((select jsonb_object_agg(tipo, n) from (
        select tipo, count(*) n from public.trampas_eventos where creado >= desde group by tipo) t), '{}'::jsonb),
    'huellas', coalesce((select jsonb_agg(h order by (h ->> 'eventos')::int desc) from (
        select jsonb_build_object('huella', left(huella, 12), 'eventos', count(*), 'tipos', jsonb_agg(distinct tipo),
                                  'pais', max(pais), 'agente', max(agente), 'ultima', max(creado)) h
        from public.trampas_eventos where creado >= desde and huella is not null
        group by huella order by count(*) desc limit 30) t), '[]'::jsonb),
    'cuentas', coalesce((select jsonb_agg(jsonb_build_object('user_id', user_id, 'veces', veces,
                                  'primera', primera, 'ultima', ultima, 'descartada', descartada) order by ultima desc)
        from public.trampas_cuentas where ultima >= desde), '[]'::jsonb)
  );
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['trampas_programas_falsos()', 'admin_trampas_resumen(integer)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
  end loop;
  foreach f in array array['trampa_registrar(text, text)', 'exportar_programas(text)', 'programas_catalogo_completo()'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
  execute 'grant execute on function public.admin_trampas_resumen(integer) to authenticated';
end $$;
