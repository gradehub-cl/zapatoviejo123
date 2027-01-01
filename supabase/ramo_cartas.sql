-- «Carta al que viene»: quien terminó un ramo le deja unas líneas a quien lo
-- toma después. Se escribe desde el ramo archivado y llega, sin nombre ni
-- sección, a quien tiene ese ramo en un período posterior.
--
-- Reglas que viven acá y no en la app:
--   · La carta que pasa el filtro se aprueba sola (Lucas, 2027-01-01). El equipo
--     la ve en el panel y la puede quitar. Espera a una persona solo si habla de
--     algo delicado (ramo_carta_delicada) o si el equipo ya la había quitado o la
--     habían reportado: corregirla no la vuelve a publicar sola.
--   · Cada decisión del panel es sobre un texto exacto (columna `version`).
--   · La nota final la lee el servidor del semestre archivado, y solo si quien
--     escribe la quiso mostrar. La app nunca la manda.
--   · Una carta solo llega si al menos cinco cuentas terminaron ese ramo en ese
--     período: con menos, el semestre delataría a quien la escribió.
--   · El panel ve el texto y el ramo, nunca quién escribió.
--   · Un reporte la esconde de todos y la devuelve al panel. Si el equipo la
--     vuelve a aprobar, los reportes siguientes solo la esconden a quien reporta.
--   · En un ramo no coordinado la carta lleva el profe con quien se tomó y solo
--     le llega a quien lo toma con la misma persona (Lucas, 2026-12-31). Si es
--     coordinado lo decide la app, con la regla de siempre. Quien la recibe ve
--     que fue con su mismo profe, nunca el nombre: ese solo lo ve el panel.
--     Suprimir a un docente, además de la receta de profesores.sql:
--       delete from public.ramo_cartas where tenant='uc' and public.ramo_carta_mismo_profe(profesor,'Nombre Apellido');
--
-- Va DESPUÉS de ramo_dificultad.sql, opiniones_verano.sql y administradores.sql.
-- Reaplicable. Sin este archivo la app no muestra nada de las cartas.

begin;

do $$ begin
  if to_regprocedure('public.opiniones_tenant_valido(text)') is null
     or to_regprocedure('public.ramo_finales_nota(jsonb,boolean)') is null
     or to_regprocedure('public.opiniones_periodo_valido(text)') is null
     or to_regprocedure('admin.exigir_administrador()') is null then
    raise exception 'ramo_cartas: falta aplicar ramo_dificultad.sql, opiniones_verano.sql o administradores.sql';
  end if;
end $$;

create table if not exists public.ramo_cartas (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  tenant       text not null,
  ramo_clave   text not null check (char_length(ramo_clave) between 1 and 200),
  periodo      text not null check (periodo ~ '^20[0-9]{2}-[12v]$'),
  texto        text not null check (char_length(texto) between 20 and 400),
  nota         numeric(2,1) check (nota between 1.0 and 7.0),
  estado       text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada','reportada')),
  confirmada   boolean not null default false,
  version      integer not null default 1,
  creada       timestamptz not null default now(),
  actualizada  timestamptz not null default now(),
  revisada_at  timestamptz,
  revisada_por uuid references auth.users(id) on delete set null,
  unique (user_id, tenant, ramo_clave, periodo)
);
alter table public.ramo_cartas add column if not exists profesor text;
alter table public.ramo_cartas drop constraint if exists ramo_cartas_profesor_check;
alter table public.ramo_cartas add constraint ramo_cartas_profesor_check check (char_length(profesor) between 5 and 100);
-- Retenida: aunque pase el filtro, la decide una persona.
alter table public.ramo_cartas add column if not exists retenida boolean not null default false;
create index if not exists ramo_cartas_ramo_idx on public.ramo_cartas (tenant, ramo_clave) where estado = 'aprobada';
create index if not exists ramo_cartas_cola_idx on public.ramo_cartas (actualizada) where estado in ('pendiente','reportada');
create index if not exists ramo_cartas_revisor_idx on public.ramo_cartas (revisada_por) where revisada_por is not null;

create table if not exists public.ramo_carta_lecturas (
  carta_id  uuid not null references public.ramo_cartas(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  leida_at  timestamptz not null default now(),
  util      boolean not null default false,
  reportada boolean not null default false,
  primary key (carta_id, user_id)
);
create index if not exists ramo_carta_lecturas_user_idx on public.ramo_carta_lecturas (user_id);

-- Nadie lee ni escribe las tablas directo: todo pasa por las funciones.
alter table public.ramo_cartas enable row level security;
alter table public.ramo_carta_lecturas enable row level security;
revoke all on public.ramo_cartas, public.ramo_carta_lecturas from public, anon, authenticated;

-- Cambiaron de columnas o de parámetros: se vuelven a crear más abajo.
drop function if exists public.ramo_cartas_archivados();
drop function if exists public.ramo_carta_contexto(text,text);
drop function if exists public.ramo_cartas_para_mi();
drop function if exists public.ramo_carta_guardar(text,text,text,boolean);

-- Nombre → sigla, igual que ramo_finales_refrescar: «Cálculo I» y «MAT1610»
-- son el mismo ramo para quien escribe y para quien recibe.
create or replace function public.ramo_carta_clave(p_tenant text, p_clave text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare v text;
begin
  if p_clave is null or p_clave ~ '[0-9]' then return p_clave; end if;
  select a.sigla into v from public.ramo_finales_alias a where a.tenant = p_tenant and a.nombre = p_clave;
  if v is null and p_tenant = 'uc' and to_regclass('public.catalogo_uc') is not null then
    execute 'select min(public.profesor_normalizar(c.sigla)) from public.catalogo_uc c
      where public.profesor_normalizar(c.nombre) = $1 having count(distinct c.sigla) = 1' into v using p_clave;
  end if;
  return coalesce(v, p_clave);
end;
$$;

-- El texto como lo compara el filtro: sin tildes, sin letras repetidas («puuta»)
-- y con los números que se usan de letra («m1erda») vueltos letra.
create or replace function public.ramo_carta_plano(p_texto text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(translate(public.profesor_normalizar(p_texto), '01345', 'oieas'), '([a-z])\1+', '\1', 'g');
$$;

-- Lo que nunca se publica. Devuelve el motivo o null. Las palabras van ancladas al
-- inicio para no rechazar «cálculo», «disputa», «computación» ni «caguama», y las
-- que también son inocentes («pico», «raja», «tonta») quedan fuera a propósito.
create or replace function public.ramo_carta_motivo(p_texto text)
returns text language sql immutable set search_path = '' as $$
  select case
    when char_length(coalesce(p_texto,'')) not between 20 and 400 then 'largo'
    when p_texto ~* '(https?:|www\.|[a-z0-9-]\.(cl|com|net|org|gg|ly)([^a-z0-9]|$))' then 'contacto'
    when p_texto ~ '@' then 'contacto'
    when p_texto ~ '[0-9]([ .-]?[0-9]){8,}' then 'contacto'
    when p_texto ~* '\m(instagram|whatsapp|wsp|telegram|tiktok|discord)\M' then 'contacto'
    when public.profesor_normalizar(p_texto) ~ v.fuertes or public.ramo_carta_plano(p_texto) ~ v.fuertes then 'lenguaje'
  end
  from (select '(^| )((wn|wna|wea|weas|ql|qlo|qla|ctm|csm|ptm|culo|culos|chucha|chuchas|verga|cagar|cagada|cagadas|cagado|cagados|cagon|cagones|mamon|mamona|mamones|perkin|perkins|porno|fuck|fucking|shit|bitch|concha (de )?(su|tu) madre|hij[oa]s? de (puta|perra)|maric(a|as|on|ona|ones)|marak[oa]?|zorras?)|(weon|hueon|huevon|aweon|ahueon|ahuevon|awebon|weveo|hueveo|culia|conchetu|conchesu|conchadesu|conchatu|mierd|maraco|puta|puto|putit|imbecil|idiota|estupid|pendej|violador|pedofil|acosador|abusador|drogadict|borrach)[a-z]*)( |$)'::text as fuertes) v;
$$;

-- Temas que un filtro no sabe juzgar (una acusación, alguien que lo está pasando
-- mal): no se rechazan, pero los lee una persona antes de llegar.
create or replace function public.ramo_carta_delicada(p_texto text)
returns boolean language sql immutable set search_path = '' as $$
  select public.ramo_carta_plano(p_texto) ~ '(^| )(acos(o|os|a|an|ar|aba|ado|ada)|abus(o|os) (sexual|de poder)|abuso|abusos|denunci[a-z]*|funa|funar|funado|funada|funaron|suicid[a-z]*|matarme|sobornos?|ladron[a-z]*|corrupt[a-z]*|nazi[a-z]*|discrimin[a-z]*|machista|machistas|racista|racistas|vender? pruebas|pruebas filtradas)( |$)';
$$;

-- Los ramos archivados de quien llama, con la misma clave que ramo_finales. A
-- diferencia de las opiniones no pide la sección: la carta nunca la usa y en los
-- semestres antiguos casi nadie la anotó.
create or replace function public.ramo_cartas_archivados()
returns table(ramo_id text, tenant text, ramo_clave text, periodo text, nota numeric, seccion integer)
language sql stable security definer set search_path = '' as $$
  select x.id, x.tenant, x.clave, x.periodo,
    case when public.ramo_finales_escala_valida(x.tenant) then public.ramo_finales_nota(x.r, true) end,
    case when x.r->>'seccion' ~ '^[1-9][0-9]{0,2}$' then (x.r->>'seccion')::integer end
  from (
    select r, r->>'id' as id, t.tenant, public.ramo_finales_periodo(h->>'label') as periodo,
      public.ramo_carta_clave(t.tenant, public.ramo_finales_clave(r)) as clave
    from public.user_ramos u,
      jsonb_array_elements(case when jsonb_typeof(u.data->'historial')='array' then u.data->'historial' else '[]'::jsonb end) h,
      jsonb_array_elements(case when jsonb_typeof(h->'ramos')='array' then h->'ramos' else '[]'::jsonb end) r,
      lateral (select coalesce(nullif(r->'origen'->>'tenant',''), nullif(r->'cierre'->>'tenant',''), u.data->>'tenant') as tenant) t
    where u.user_id = auth.uid() and coalesce(u.data->>'tipoCuenta','') <> 'profesor'
  ) x
  where x.id is not null and x.clave is not null and x.periodo is not null
    and char_length(x.clave) <= 200 and public.opiniones_tenant_valido(x.tenant)
    -- Un período futuro es una errata: a lo más el verano que viene.
    and public.ramo_finales_orden(x.periodo) <= public.ramo_finales_orden(public.profesor_periodo_actual()) + 1;
$$;

create or replace function public.ramo_carta_contexto(p_ramo_id text, p_periodo text)
returns table(tenant text, ramo_clave text, nota numeric, seccion integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  return query select a.tenant, a.ramo_clave, a.nota, a.seccion from public.ramo_cartas_archivados() a
    where a.ramo_id = p_ramo_id and a.periodo = p_periodo limit 1;
  if not found then raise exception 'carta: ramo sin archivar'; end if;
end;
$$;

-- ¿Es la misma persona? El registro dice «Pérez Soto Juan Andrés» y un estudiante
-- escribe «Juan Pérez»: calzan si las palabras del más corto (al menos dos) están
-- todas en el otro, en cualquier orden. Un apellido solo no alcanza.
create or replace function public.ramo_carta_mismo_profe(a text, b text)
returns boolean language sql immutable set search_path = '' as $$
  with p as (
    select array(select distinct w from unnest(string_to_array(public.profesor_normalizar(a),' ')) w
        where char_length(w) >= 2 and w <> all(array['de','del','la','las','los','el'])) as x,
      array(select distinct w from unnest(string_to_array(public.profesor_normalizar(b),' ')) w
        where char_length(w) >= 2 and w <> all(array['de','del','la','las','los','el'])) as y
  )
  select least(cardinality(x), cardinality(y)) >= 2
    and (x <@ y or y <@ x or public.profesor_coinciden(a, b)) from p;
$$;

-- Con quién tiene ese ramo una cuenta: lo que ella informó; si no, el nombre que
-- ya es público para esa sección y, en la UC, el del catálogo de secciones.
create or replace function public.ramo_carta_profes(p_user uuid, p_tenant text, p_clave text, p_seccion integer, p_periodo text)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare v text[]; v_catalogo text[];
begin
  if p_seccion is null then return '{}'; end if;
  select array[a.nombre] into v from public.profesor_aportes a
   where a.user_id = p_user and a.tenant = p_tenant and a.ramo_clave = p_clave and a.seccion = p_seccion and a.periodo = p_periodo;
  if v is null then
    v := array_remove(array[public.profesor_docente_publico(p_tenant, p_clave, p_seccion, p_periodo)], null);
    if p_tenant = 'uc' and to_regclass('public.catalogo_uc_secciones') is not null then
      -- «2026-3» en el catálogo es el verano de enero de 2027 («2027-v» en la app).
      execute 'select array_agg(distinct x) from public.catalogo_uc_secciones s, unnest(s.profesores) x
        where s.periodo = $1 and s.sigla = upper($2) and s.seccion = $3
          and public.profesor_normalizar(x) !~ ''^(por fijar|sin informar)$'''
        into v_catalogo using case when p_periodo like '%-v' then (left(p_periodo,4)::integer - 1)::text || '-3' else p_periodo end, p_clave, p_seccion;
      v := v || coalesce(v_catalogo, '{}');
    end if;
  end if;
  -- Quien pidió no aparecer tampoco se usa acá.
  return array(select x from unnest(v) x where not exists (select 1 from public.profesor_ocultos o
    where o.tenant = p_tenant and public.ramo_carta_mismo_profe(o.nombre, x)));
end;
$$;

-- ¿Terminó suficiente gente ese ramo en ese período para no delatar a nadie?
create or replace function public.ramo_carta_hay_gente(p_tenant text, p_clave text, p_periodo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select count(distinct f.user_id) >= 5 from public.ramo_finales f
  where f.tenant = p_tenant and f.ramo_clave = p_clave and f.periodo = p_periodo;
$$;

-- A quién pedirle una carta: sus ramos ya terminados sin carta suya, uno por
-- ramo (la última vez que lo tomó). Solo los que se podrían entregar: pedir una
-- carta que después no le llega a nadie sería hacerle perder el tiempo.
create or replace function public.ramo_cartas_pedir()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('ramo_id', x.ramo_id, 'periodo', x.periodo) order by x.orden desc, x.ramo_id)
    from (select distinct on (a.tenant, a.ramo_clave) a.*, public.ramo_finales_orden(a.periodo) as orden
          from public.ramo_cartas_archivados() a
          order by a.tenant, a.ramo_clave, public.ramo_finales_orden(a.periodo) desc) x
    where public.ramo_carta_hay_gente(x.tenant, x.ramo_clave, x.periodo)
      and not exists (select 1 from public.ramo_cartas k
        where k.user_id = auth.uid() and k.tenant = x.tenant and k.ramo_clave = x.ramo_clave)), '[]'::jsonb);
end;
$$;

create or replace function public.ramo_carta_mia(p_ramo_id text, p_periodo text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c record; k public.ramo_cartas;
begin
  select * into strict c from public.ramo_carta_contexto(p_ramo_id, p_periodo);
  select * into k from public.ramo_cartas x
   where x.user_id = auth.uid() and x.tenant = c.tenant and x.ramo_clave = c.ramo_clave and x.periodo = p_periodo;
  return jsonb_build_object('puede_escribir', true, 'nota', c.nota,
    -- El profe que se propone en el editor. La clave, aunque venga vacía, le dice
    -- a la app que este servidor sabe ligar la carta a un profe.
    'profesor', coalesce(k.profesor, (public.ramo_carta_profes(auth.uid(), c.tenant, c.ramo_clave, c.seccion, p_periodo))[1]),
    'mia', case when k.id is null then null else jsonb_build_object(
      'texto', k.texto, 'mostrar_nota', k.nota is not null, 'profesor', k.profesor,
      -- Quien escribió no necesita saber que alguien la reportó: está en revisión.
      'estado', case k.estado when 'reportada' then 'pendiente' else k.estado end,
      'utiles', (select count(*) from public.ramo_carta_lecturas l where l.carta_id = k.id and l.util)) end);
end;
$$;

create or replace function public.ramo_carta_guardar(p_ramo_id text, p_periodo text,
  p_texto text, p_mostrar_nota boolean default false, p_profesor text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c record; v_texto text; v_motivo text; v_nota numeric; v_profesor text; v_delicada boolean;
begin
  select * into strict c from public.ramo_carta_contexto(p_ramo_id, p_periodo);
  v_texto := btrim(regexp_replace(regexp_replace(replace(coalesce(p_texto,''), E'\r', ''), '[ \t]+', ' ', 'g'), ' ?\n ?(\n ?)+', E'\n\n', 'g'), E' \n');
  v_motivo := public.ramo_carta_motivo(v_texto);
  if v_motivo is not null then raise exception 'carta: %', v_motivo; end if;
  v_nota := case when p_mostrar_nota is true then c.nota end;
  -- '' es «ya no depende del profe»; null (la app anterior) deja el que había.
  if p_profesor is null then
    select k.profesor into v_profesor from public.ramo_cartas k
     where k.user_id = auth.uid() and k.tenant = c.tenant and k.ramo_clave = c.ramo_clave and k.periodo = p_periodo;
  else
    v_profesor := nullif(btrim(regexp_replace(p_profesor, '[[:space:]]+', ' ', 'g')), '');
    if v_profesor is not null and (v_profesor !~ '^[[:alpha:]][[:alpha:] .''’-]{4,99}$' or not public.ramo_carta_mismo_profe(v_profesor, v_profesor)) then
      raise exception 'carta: profesor';
    end if;
  end if;
  v_delicada := public.ramo_carta_delicada(v_texto);
  -- Una cuenta no puede llenar de cartas el ramo ni el panel.
  perform pg_advisory_xact_lock(hashtextextended('ramo_cartas:' || auth.uid()::text, 0));
  if (select count(*) from public.ramo_cartas x where x.user_id = auth.uid() and x.creada > now() - interval '1 day'
        and not (x.tenant = c.tenant and x.ramo_clave = c.ramo_clave and x.periodo = p_periodo)) >= 20 then
    raise exception 'carta: demasiadas';
  end if;
  insert into public.ramo_cartas as k (user_id, tenant, ramo_clave, periodo, texto, nota, profesor, estado, retenida)
  values (auth.uid(), c.tenant, c.ramo_clave, p_periodo, v_texto, v_nota, v_profesor,
    case when v_delicada then 'pendiente' else 'aprobada' end, v_delicada)
  on conflict (user_id, tenant, ramo_clave, periodo) do update
    set texto = excluded.texto, nota = excluded.nota, profesor = excluded.profesor, confirmada = false,
        retenida = v_delicada or k.retenida or k.estado in ('rechazada','reportada'),
        estado = case when v_delicada or k.retenida or k.estado in ('rechazada','reportada') then 'pendiente' else 'aprobada' end,
        version = k.version + 1, actualizada = now(), revisada_at = null, revisada_por = null
    where k.texto is distinct from excluded.texto or k.nota is distinct from excluded.nota
       or k.profesor is distinct from excluded.profesor;
  return public.ramo_carta_mia(p_ramo_id, p_periodo);
end;
$$;

create or replace function public.ramo_carta_borrar(p_ramo_id text, p_periodo text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare c record;
begin
  select * into strict c from public.ramo_carta_contexto(p_ramo_id, p_periodo);
  delete from public.ramo_cartas x
   where x.user_id = auth.uid() and x.tenant = c.tenant and x.ramo_clave = c.ramo_clave and x.periodo = p_periodo;
  return found;
end;
$$;

-- Las cartas que le tocan a quien llama: hasta tres por ramo en curso, de
-- períodos anteriores al suyo. Las ya abiertas van primero y el resto en un
-- orden fijo por persona, para que la carta no cambie entre una visita y otra.
create or replace function public.ramo_cartas_para_mi()
returns table(ramo_id text, carta_id uuid, periodo text, texto text, nota numeric, leida boolean, util boolean, mismo_profe boolean, orden bigint)
language sql stable security definer set search_path = '' as $$
  with doc as (
    select u.data from public.user_ramos u
    where u.user_id = auth.uid() and coalesce(u.data->>'tipoCuenta','') <> 'profesor'
  ),
  mios as materialized (
    select distinct on (r->>'id') r->>'id' as ramo_id, t.tenant,
      public.ramo_carta_clave(t.tenant, public.ramo_finales_clave(r)) as clave,
      case when r->>'periodo' ~ '^20[0-9]{2}-[12v]$' then r->>'periodo'
           when d.data->>'periodoRamos' ~ '^20[0-9]{2}-[12v]$' then d.data->>'periodoRamos'
           else public.profesor_periodo_actual() end as periodo,
      case when r->>'seccion' ~ '^[1-9][0-9]{0,2}$' then (r->>'seccion')::integer end as seccion
    from doc d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'ramos')='array' then d.data->'ramos' else '[]'::jsonb end) r,
      lateral (select coalesce(nullif(r->'origen'->>'tenant',''), d.data->>'tenant') as tenant) t
    where r->>'id' is not null
  ),
  -- Los profes se buscan una vez por ramo, y solo si alguna carta los necesita.
  con_profe as materialized (
    select m.ramo_id, public.ramo_carta_profes(auth.uid(), m.tenant, m.clave, m.seccion, m.periodo) as profes
    from mios m where exists (select 1 from public.ramo_cartas k
      where k.tenant = m.tenant and k.ramo_clave = m.clave and k.estado = 'aprobada' and k.profesor is not null)
  ),
  posibles as (
    select m.ramo_id, k.id, k.periodo, k.texto, k.nota, l.carta_id is not null as leida, coalesce(l.util, false) as util, k.profesor is not null as mismo_profe,
      row_number() over (partition by m.ramo_id order by (l.carta_id is null),
        public.ramo_finales_orden(k.periodo) desc, md5(k.id::text || auth.uid()::text)) as orden
    from mios m
    join public.ramo_cartas k on k.tenant = m.tenant and k.ramo_clave = m.clave and k.estado = 'aprobada'
    left join public.ramo_carta_lecturas l on l.carta_id = k.id and l.user_id = auth.uid()
    where k.user_id <> auth.uid() and l.reportada is not true
      and public.ramo_finales_orden(k.periodo) < public.ramo_finales_orden(m.periodo)
      and (k.profesor is null or exists (select 1 from con_profe c, unnest(c.profes) x
        where c.ramo_id = m.ramo_id and public.ramo_carta_mismo_profe(k.profesor, x)))
      and public.ramo_carta_hay_gente(k.tenant, k.ramo_clave, k.periodo)
  )
  select ramo_id, id, periodo, texto, nota, leida, util, mismo_profe, orden from posibles where orden <= 3;
$$;

create or replace function public.ramo_cartas_recibidas()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('ramo_id', x.ramo_id, 'id', x.carta_id, 'periodo', x.periodo,
    'texto', x.texto, 'nota', x.nota, 'leida', x.leida, 'util', x.util, 'mismo_profe', x.mismo_profe) order by x.ramo_id, x.orden)
    from public.ramo_cartas_para_mi() x), '[]'::jsonb);
end;
$$;

-- Leída, me sirvió (o ya no) y reportar. Solo sobre una carta que le llegó.
create or replace function public.ramo_carta_marcar(p_carta uuid, p_accion text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if p_accion is null or p_accion not in ('leida','util','no_util','reportar') then raise exception 'acción no válida'; end if;
  if not exists (select 1 from public.ramo_cartas_para_mi() x where x.carta_id = p_carta) then return false; end if;
  insert into public.ramo_carta_lecturas as l (carta_id, user_id, util, reportada)
  values (p_carta, auth.uid(), p_accion = 'util', p_accion = 'reportar')
  on conflict (carta_id, user_id) do update set
    util = case p_accion when 'util' then true when 'leida' then l.util else false end,
    reportada = l.reportada or p_accion = 'reportar';
  if p_accion = 'reportar' then
    update public.ramo_cartas set estado = 'reportada', actualizada = now()
     where id = p_carta and estado = 'aprobada' and not confirmada;
  end if;
  return true;
end;
$$;

-- ── Panel ──
create or replace function public.admin_cartas()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform admin.exigir_administrador();
  return jsonb_build_object(
    'total', (select count(*) from public.ramo_cartas where estado in ('pendiente','reportada')),
    -- Reportadas primero. Sin user_id: el equipo juzga el texto, no a la persona.
    'cartas', coalesce((select jsonb_agg(to_jsonb(x) - 'primero' order by x.primero, x.actualizada) from (
      select k.id, k.tenant, k.ramo_clave, k.periodo, k.profesor, k.texto, k.nota, k.estado, k.version, k.actualizada,
        (select count(*) from public.ramo_carta_lecturas l where l.carta_id = k.id and l.reportada) as reportes,
        (k.estado <> 'reportada') as primero
      from public.ramo_cartas k where k.estado in ('pendiente','reportada')
      order by (k.estado <> 'reportada'), k.actualizada limit 100) x), '[]'::jsonb),
    -- Las que ya están llegando, para mirar las que se quiera: primero las que
    -- nadie del equipo ha visto.
    'publicadas_total', (select count(*) from public.ramo_cartas where estado = 'aprobada'),
    'sin_ver', (select count(*) from public.ramo_cartas where estado = 'aprobada' and revisada_at is null),
    'publicadas', coalesce((select jsonb_agg(to_jsonb(x) order by x.vista, x.actualizada desc) from (
      select k.id, k.tenant, k.ramo_clave, k.periodo, k.profesor, k.texto, k.nota, k.estado, k.version, k.actualizada,
        k.revisada_at is not null as vista
      from public.ramo_cartas k where k.estado = 'aprobada'
      order by (k.revisada_at is not null), k.actualizada desc limit 100) x), '[]'::jsonb));
end;
$$;

create or replace function public.admin_revisar_carta(p_id uuid, p_version integer, p_aprobar boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare k public.ramo_cartas;
begin
  perform admin.exigir_administrador();
  if p_aprobar is null then raise exception 'decisión no válida'; end if;
  -- Solo el texto que la persona tenía en pantalla: si cambió, no se decide. Una
  -- quitada se puede volver a publicar («Deshacer»).
  select * into k from public.ramo_cartas
   where id = p_id and version = p_version and (estado <> 'rechazada' or p_aprobar)
     and not (estado = 'aprobada' and p_aprobar and revisada_at is not null) for update;
  if not found then return false; end if;
  update public.ramo_cartas set estado = case when p_aprobar then 'aprobada' else 'rechazada' end,
    confirmada = p_aprobar and (k.estado = 'reportada' or k.confirmada), retenida = not p_aprobar, revisada_at = now(), revisada_por = auth.uid()
   where id = p_id;
  insert into admin.acciones(admin_id, accion, objetivo, detalle)
  values (auth.uid(), case when p_aprobar then 'aprobar_carta' else 'rechazar_carta' end, p_id,
    jsonb_build_object('version', p_version, 'antes', k.estado));
  return true;
end;
$$;

revoke all on function public.ramo_carta_clave(text,text) from public, anon, authenticated;
revoke all on function public.ramo_carta_plano(text) from public, anon, authenticated;
revoke all on function public.ramo_carta_delicada(text) from public, anon, authenticated;
revoke all on function public.ramo_carta_motivo(text) from public, anon, authenticated;
revoke all on function public.ramo_carta_mismo_profe(text,text) from public, anon, authenticated;
revoke all on function public.ramo_carta_profes(uuid,text,text,integer,text) from public, anon, authenticated;
revoke all on function public.ramo_carta_contexto(text,text) from public, anon, authenticated;
revoke all on function public.ramo_cartas_archivados() from public, anon, authenticated;
revoke all on function public.ramo_carta_hay_gente(text,text,text) from public, anon, authenticated;
revoke all on function public.ramo_cartas_pedir() from public, anon;
grant execute on function public.ramo_cartas_pedir() to authenticated;
revoke all on function public.ramo_cartas_para_mi() from public, anon, authenticated;
revoke all on function public.ramo_carta_mia(text,text) from public, anon;
revoke all on function public.ramo_carta_guardar(text,text,text,boolean,text) from public, anon;
revoke all on function public.ramo_carta_borrar(text,text) from public, anon;
revoke all on function public.ramo_cartas_recibidas() from public, anon;
revoke all on function public.ramo_carta_marcar(uuid,text) from public, anon;
revoke all on function public.admin_cartas() from public, anon;
revoke all on function public.admin_revisar_carta(uuid,integer,boolean) from public, anon;
grant execute on function public.ramo_carta_mia(text,text) to authenticated;
grant execute on function public.ramo_carta_guardar(text,text,text,boolean,text) to authenticated;
grant execute on function public.ramo_carta_borrar(text,text) to authenticated;
grant execute on function public.ramo_cartas_recibidas() to authenticated;
grant execute on function public.ramo_carta_marcar(uuid,text) to authenticated;
grant execute on function public.admin_cartas() to authenticated;
grant execute on function public.admin_revisar_carta(uuid,integer,boolean) to authenticated;

-- Las que esperaban a una persona con la regla anterior y pasan el filtro de hoy
-- se publican; las demás quedan retenidas en el panel. Al reaplicar no cambia nada.
update public.ramo_cartas set estado = 'aprobada'
 where estado = 'pendiente' and not retenida
   and public.ramo_carta_motivo(texto) is null and not public.ramo_carta_delicada(texto);
update public.ramo_cartas set retenida = true where estado = 'pendiente' and not retenida;

commit;
