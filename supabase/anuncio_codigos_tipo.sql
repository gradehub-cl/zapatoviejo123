-- Códigos de descuento por tipo de alumno (Lucas, 2026-12-14).
--
-- Un anuncio puede tener dos descuentos para quienes llegan desde GradeHub:
--   · primera clase: el que ya existía (descuento_gradehub_pct + codigo_descuento,
--     #1299). Sigue siendo el mismo dato: «por venir de GradeHub», ahora dicho
--     como «en tu primera clase», que es lo que significaba para el profe.
--   · alumno que vuelve: nuevo (descuento_vuelve_pct + codigo_descuento_vuelve).
--
-- Para poder contar de forma creíble cuántos alumnos le trae GradeHub a cada
-- profe, el código se pide desde GradeHub con sesión iniciada
-- (pedir_codigo_anuncio): queda una fila por persona, anuncio y tipo. El
-- profesor ve solo cuántos lo pidieron, nunca quiénes (codigos_pedidos_anuncio).
--
-- El código nuevo NO se puede leer de la tabla: solo por la RPC. El de primera
-- clase sigue legible por compatibilidad con la app 1.0 de iPhone, que lo lee
-- en el catálogo; cuando ya nadie la use, se revoca con:
--   revoke select (codigo_descuento) on public.tutor_anuncios from anon, authenticated;
--
-- Lo cambia el profesor dueño, solo si GradeHub le habilitó el descuento propio
-- (puedo_poner_descuento, profesor_editar_anuncio.sql). Se aplica al tiro: un
-- descuento solo baja el precio, y el código es de 3 a 20 letras o números.
--
-- Requiere clases_particulares.sql, administradores.sql y
-- profesor_editar_anuncio.sql. Reaplicable: no cambia anuncios existentes.

begin;

alter table public.tutor_anuncios add column if not exists descuento_vuelve_pct integer
  check (descuento_vuelve_pct is null or descuento_vuelve_pct between 1 and 50);
alter table public.tutor_anuncios add column if not exists codigo_descuento_vuelve text
  check (codigo_descuento_vuelve is null or codigo_descuento_vuelve ~ '^[A-Z0-9][A-Z0-9_-]{2,19}$');
-- El porcentaje se muestra en el catálogo; el código, no.
grant select (descuento_vuelve_pct) on public.tutor_anuncios to anon, authenticated;
revoke select (codigo_descuento_vuelve) on public.tutor_anuncios from anon, authenticated;

-- Quién pidió qué código. Sin políticas: solo se entra por las RPC de abajo.
create table if not exists public.anuncio_codigos_pedidos (
  anuncio_id uuid not null references public.tutor_anuncios(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  tipo       text not null check (tipo in ('primera', 'vuelve')),
  pedido_at  timestamptz not null default now(),
  primary key (anuncio_id, user_id, tipo)
);
create index if not exists anuncio_codigos_pedidos_user_idx on public.anuncio_codigos_pedidos (user_id);
alter table public.anuncio_codigos_pedidos enable row level security;
revoke all on public.anuncio_codigos_pedidos from public, anon, authenticated;

-- El estudiante pide el código de un anuncio que se está mostrando. Devuelve
-- el código, o null si ese anuncio no tiene descuento de ese tipo. El dueño
-- puede verlo sin que cuente.
create or replace function public.pedir_codigo_anuncio(p_anuncio_id uuid, p_tipo text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  a public.tutor_anuncios%rowtype;
  codigo text;
begin
  if auth.uid() is null then raise exception 'inicia sesión para ver el código'; end if;
  if p_tipo not in ('primera', 'vuelve') then raise exception 'tipo de código no válido'; end if;
  select * into a from public.tutor_anuncios where id = p_anuncio_id;
  if not found or a.estado <> 'publicado'
     or (a.publicado_at is not null and a.publicado_at > now())
     or (a.vence_at is not null and a.vence_at <= now()) then
    return null;
  end if;
  codigo := case p_tipo
    when 'primera' then case when a.descuento_gradehub_pct is not null then a.codigo_descuento end
    else case when a.descuento_vuelve_pct is not null then a.codigo_descuento_vuelve end end;
  if codigo is null then return null; end if;
  if a.autor_id <> auth.uid() then
    insert into public.anuncio_codigos_pedidos (anuncio_id, user_id, tipo)
    values (p_anuncio_id, auth.uid(), p_tipo) on conflict do nothing;
  end if;
  return codigo;
end;
$$;
revoke all on function public.pedir_codigo_anuncio(uuid, text) from public, anon;
grant execute on function public.pedir_codigo_anuncio(uuid, text) to authenticated;

-- Qué descuentos ofrece un anuncio que se está mostrando, sin los códigos.
-- Sirve igual para el catálogo, la recomendación de Inicio y el directorio.
create or replace function public.descuentos_anuncio(p_anuncio_id uuid)
returns table (primera_pct integer, primera_con_codigo boolean, vuelve_pct integer, vuelve_con_codigo boolean)
language sql stable security definer set search_path = '' as $$
  select a.descuento_gradehub_pct, a.descuento_gradehub_pct is not null and a.codigo_descuento is not null,
         a.descuento_vuelve_pct, a.descuento_vuelve_pct is not null and a.codigo_descuento_vuelve is not null
  from public.tutor_anuncios a
  where a.id = p_anuncio_id and a.estado = 'publicado'
    and (a.publicado_at is null or a.publicado_at <= now())
    and (a.vence_at is null or a.vence_at > now());
$$;
revoke all on function public.descuentos_anuncio(uuid) from public;
grant execute on function public.descuentos_anuncio(uuid) to anon, authenticated;

-- Cuántas personas distintas pidieron cada código. Solo el dueño o un admin.
create or replace function public.codigos_pedidos_anuncio(p_anuncio_id uuid)
returns table (tipo text, cuentas integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'inicia sesión'; end if;
  if not exists (select 1 from public.tutor_anuncios a where a.id = p_anuncio_id
                 and (a.autor_id = auth.uid() or public.es_administrador(auth.uid()))) then
    raise exception 'este anuncio no es tuyo';
  end if;
  return query
    select t.tipo, coalesce((select count(*)::integer from public.anuncio_codigos_pedidos p
                             where p.anuncio_id = p_anuncio_id and p.tipo = t.tipo), 0)
    from (values ('primera'), ('vuelve')) t(tipo);
end;
$$;
revoke all on function public.codigos_pedidos_anuncio(uuid) from public, anon;
grant execute on function public.codigos_pedidos_anuncio(uuid) to authenticated;

-- El profesor lee sus dos códigos (el de «vuelve» no es legible de la tabla).
create or replace function public.mis_codigos_anuncio(p_anuncio_id uuid)
returns table (primera_pct integer, primera_codigo text, vuelve_pct integer, vuelve_codigo text)
language sql stable security definer set search_path = '' as $$
  select a.descuento_gradehub_pct, a.codigo_descuento, a.descuento_vuelve_pct, a.codigo_descuento_vuelve
  from public.tutor_anuncios a where a.id = p_anuncio_id and a.autor_id = auth.uid();
$$;
revoke all on function public.mis_codigos_anuncio(uuid) from public, anon;
grant execute on function public.mis_codigos_anuncio(uuid) to authenticated;

-- El profesor cambia sus dos descuentos. Sin porcentaje no hay código.
create or replace function public.profesor_codigos_anuncio(
  p_anuncio_id uuid, p_primera_pct integer, p_primera_codigo text,
  p_vuelve_pct integer, p_vuelve_codigo text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  c1 text := nullif(upper(btrim(coalesce(p_primera_codigo, ''))), '');
  c2 text := nullif(upper(btrim(coalesce(p_vuelve_codigo, ''))), '');
  antes jsonb;
begin
  if auth.uid() is null then raise exception 'inicia sesión'; end if;
  if not public.puedo_poner_descuento() then raise exception 'tu cuenta no puede poner descuentos'; end if;
  if (p_primera_pct is not null and p_primera_pct not between 1 and 50)
     or (p_vuelve_pct is not null and p_vuelve_pct not between 1 and 50) then
    raise exception 'el descuento va de 1 a 50';
  end if;
  if (c1 is not null and p_primera_pct is null) or (c2 is not null and p_vuelve_pct is null) then
    raise exception 'un código necesita un descuento';
  end if;
  if (c1 is not null and c1 !~ '^[A-Z0-9][A-Z0-9_-]{2,19}$')
     or (c2 is not null and c2 !~ '^[A-Z0-9][A-Z0-9_-]{2,19}$') then
    raise exception 'el código usa de 3 a 20 letras, números, guion o guion bajo';
  end if;
  if c1 is not null and c1 = c2 then raise exception 'usa un código distinto para cada tipo'; end if;
  select jsonb_build_object('primera_pct', descuento_gradehub_pct, 'primera_codigo', codigo_descuento,
                            'vuelve_pct', descuento_vuelve_pct, 'vuelve_codigo', codigo_descuento_vuelve)
    into antes from public.tutor_anuncios where id = p_anuncio_id and autor_id = auth.uid() for update;
  if not found then raise exception 'este anuncio no es tuyo'; end if;
  update public.tutor_anuncios set
    descuento_gradehub_pct = p_primera_pct, codigo_descuento = c1,
    descuento_vuelve_pct = p_vuelve_pct, codigo_descuento_vuelve = c2
  where id = p_anuncio_id;
  insert into admin.acciones (admin_id, accion, objetivo, detalle)
  values (auth.uid(), 'profesor_codigos_anuncio', p_anuncio_id, jsonb_build_object('antes', antes,
    'despues', jsonb_build_object('primera_pct', p_primera_pct, 'primera_codigo', c1, 'vuelve_pct', p_vuelve_pct, 'vuelve_codigo', c2)));
  return true;
end;
$$;
revoke all on function public.profesor_codigos_anuncio(uuid, integer, text, integer, text) from public, anon;
grant execute on function public.profesor_codigos_anuncio(uuid, integer, text, integer, text) to authenticated;

commit;
