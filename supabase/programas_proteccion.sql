-- Protección de los programas contra copia masiva. REAPLICABLE.
-- Aplicar ANTES de consenso_periodo.sql, pauta_sugerida.sql y
-- pautas_sugeridas.sql, que llaman a estas funciones. Después de trampas.sql
-- (bloqueo por cuenta) y administradores.sql (admins sin tope); si alguno de
-- esos dos falta, la compuerta funciona igual sin esa parte.
--
-- QUÉ CUIDA. Las ponderaciones que reportan los estudiantes (consenso y
-- sugerencias) salen por RPC con sesión. Hasta el 15-12-2026 bastaba una cuenta
-- para bajarlas todas: catalog_consensus_periodo entregaba el consenso entero
-- de cualquier universidad en una llamada y pauta_sugerida se podía recorrer
-- ramo por ramo sin tope. Desde acá:
--   · Una cuenta que tocó una trampa (trampas_cuentas, no descartada) no recibe
--     ponderaciones. Un admin la descarta si fue un falso positivo.
--   · El consenso solo se entrega de la universidad de la cuenta, nunca a una
--     cuenta de profesor, y como mucho 30 consultas distintas (período/sección)
--     al día. La universidad sale del JSON de la cuenta, que escribe la app:
--     cambiarla es legítimo (alguien que se cambia de U), pero ir rotándola
--     bajaría el consenso de todas en un día. Por eso, como mucho 2
--     universidades distintas en 30 días (revisión 21-12-2026).
--   · Sugerencias ramo por ramo: hasta 40 ramos distintos al día y 150 en 30
--     días por cuenta. Repetir un ramo ya visto en 30 días no cuenta. Un
--     estudiante normal ve entre 5 y 15.
--   · Quien choca con un tope queda en trampas_eventos (tipo tope_programas),
--     visible en admin_trampas_resumen(). No se bloquea la cuenta por eso.
-- Admins con MFA y el SQL Editor (sin JWT) no tienen tope.

create table if not exists public.programas_entregas(
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant text not null check (char_length(tenant) between 1 and 40),
  clave text not null check (char_length(clave) between 1 and 200),
  dia date not null default ((now() at time zone 'America/Santiago')::date),
  primary key (user_id, tenant, clave, dia)
);
create index if not exists programas_entregas_dia on public.programas_entregas(user_id, dia);
create index if not exists programas_entregas_limpieza on public.programas_entregas(dia);
alter table public.programas_entregas enable row level security;
revoke all on public.programas_entregas from public, anon, authenticated;

-- Topes en un solo lugar, para ajustarlos sin tocar las funciones.
create or replace function public.programas_topes()
returns jsonb language sql immutable set search_path = '' as $$
  select '{"ramos_dia":40,"ramos_30_dias":150,"consultas_consenso_dia":30,"universidades_consenso_30_dias":2}'::jsonb
$$;

-- ¿Esta cuenta está marcada por las trampas?
create or replace function public.programas_cuenta_bloqueada(p_uid uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if p_uid is null then return false; end if;
  if to_regclass('public.trampas_cuentas') is null then return false; end if;
  return exists (select 1 from public.trampas_cuentas t where t.user_id = p_uid and not t.descartada);
end;
$$;

create or replace function public.programas_sin_tope()
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  -- Sin JWT (SQL Editor, service_role): consultas internas y de admin.
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return true; end if;
  if to_regprocedure('public.administrador_verificado()') is null then return false; end if;
  return public.administrador_verificado();
exception when others then
  return false;
end;
$$;

-- Registra la entrega y dice si se permite. p_tipo: 'ramo' o 'consenso'.
create or replace function public.programas_permitir(p_tenant text, p_clave text, p_tipo text default 'ramo')
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  hoy date := (now() at time zone 'America/Santiago')::date;
  k text := left(lower(btrim(coalesce(p_clave, ''))), 180);
  t text := lower(btrim(coalesce(p_tenant, '')));
  topes jsonb := public.programas_topes();
  prefijo text := case when p_tipo = 'consenso' then 'consenso|' else 'ramo|' end;
  n_dia integer; n_mes integer; n_otras integer := 0; n_esta integer := 0;
begin
  if public.programas_sin_tope() then return true; end if;
  if uid is null or t = '' or k = '' or char_length(t) > 40 then return false; end if;
  if public.programas_cuenta_bloqueada(uid) then return false; end if;
  k := prefijo || k;

  -- Ya entregado hace poco: no suma.
  if exists (select 1 from public.programas_entregas e
             where e.user_id = uid and e.tenant = t and e.clave = k and e.dia > hoy - 30) then
    insert into public.programas_entregas(user_id, tenant, clave, dia) values (uid, t, k, hoy)
      on conflict do nothing;
    return true;
  end if;

  -- Dos pestañas a la vez no se saltan el tope.
  perform pg_advisory_xact_lock(hashtextextended('programas|' || uid::text, 0));
  select count(distinct (e.tenant, e.clave)) filter (where e.dia = hoy),
         count(distinct (e.tenant, e.clave))
    into n_dia, n_mes
    from public.programas_entregas e
   where e.user_id = uid and e.dia > hoy - 30 and e.clave like prefijo || '%';

  -- Consenso de una universidad que no consultó en 30 días: solo si no lleva
  -- ya el máximo de universidades distintas.
  if p_tipo = 'consenso' then
    select count(distinct e.tenant) filter (where e.tenant <> t),
           count(*) filter (where e.tenant = t)
      into n_otras, n_esta
      from public.programas_entregas e
     where e.user_id = uid and e.dia > hoy - 30 and e.clave like 'consenso|%';
  end if;

  if (p_tipo = 'consenso' and (n_dia >= (topes ->> 'consultas_consenso_dia')::int
        or (n_esta = 0 and n_otras >= (topes ->> 'universidades_consenso_30_dias')::int)))
     or (p_tipo <> 'consenso' and (n_dia >= (topes ->> 'ramos_dia')::int or n_mes >= (topes ->> 'ramos_30_dias')::int)) then
    -- Solo deja rastro; no marca la cuenta (eso lo hacen las trampas).
    if to_regclass('public.trampas_eventos') is not null
       and not exists (select 1 from public.trampas_eventos ev
                       where ev.user_id = uid and ev.tipo = 'tope_programas' and ev.creado > now() - interval '1 hour') then
      insert into public.trampas_eventos(tipo, ruta, user_id) values ('tope_programas', left(t || '/' || k, 200), uid);
    end if;
    return false;
  end if;

  insert into public.programas_entregas(user_id, tenant, clave, dia) values (uid, t, k, hoy)
    on conflict do nothing;
  if random() < 0.01 then
    delete from public.programas_entregas where dia < hoy - 40;
  end if;
  return true;
end;
$$;

-- Compuerta del consenso por universidad: la cuenta tiene que ser estudiante de
-- esa universidad, con el onboarding hecho.
create or replace function public.programas_permitir_consenso(p_tenant text, p_periodo text, p_seccion integer)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.programas_sin_tope() then return true; end if;
  if auth.uid() is null then return false; end if;
  if not exists (select 1 from public.user_ramos u
                 where u.user_id = auth.uid() and u.data ->> 'tenant' = p_tenant
                   and u.data ->> 'tipoCuenta' is distinct from 'profesor') then
    return false;
  end if;
  return public.programas_permitir(p_tenant, coalesce(p_periodo, '') || '|' || coalesce(p_seccion::text, ''), 'consenso');
end;
$$;

revoke all on function public.programas_topes() from public, anon, authenticated;
revoke all on function public.programas_cuenta_bloqueada(uuid) from public, anon, authenticated;
revoke all on function public.programas_sin_tope() from public, anon, authenticated;
revoke all on function public.programas_permitir(text, text, text) from public, anon, authenticated;
revoke all on function public.programas_permitir_consenso(text, text, integer) from public, anon, authenticated;
