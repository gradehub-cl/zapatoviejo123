-- Reseñas verificadas de profesores particulares (Lucas, 2026-12-14).
--
-- Solo puede reseñar a un profe quien le escribió desde GradeHub (un contacto
-- medido en anuncio_interacciones) o pidió uno de sus códigos
-- (anuncio_codigos_pedidos). Así cada reseña viene de alguien que de verdad
-- llegó por GradeHub, y el profe tiene un motivo para pedirle a sus alumnos que
-- lo contacten por acá: es la única forma de juntar reseñas en su página.
--
-- Una reseña por persona y profe; se puede cambiar o borrar. Quien la escribe
-- elige si se publica con su nombre («Sofía R.») o anónima («Estudiante de la
-- UC»). Nunca se entrega el id ni el correo de quien reseña. Un admin puede
-- ocultar una reseña (admin.ocultar_resena_profesor) sin borrarla.
--
-- Borrar la cuenta del estudiante o del profe borra sus reseñas (FK en cascada).
-- Requiere clases_particulares.sql y anuncio_codigos_tipo.sql. Reaplicable.

begin;

create table if not exists public.tutor_resenas (
  id          uuid primary key default gen_random_uuid(),
  tutor_id    uuid not null references auth.users(id) on delete cascade,
  autor_id    uuid not null references auth.users(id) on delete cascade,
  estrellas   integer not null check (estrellas between 1 and 5),
  texto       text check (texto is null or char_length(texto) between 1 and 600),
  anonima     boolean not null default false,
  oculta      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (tutor_id, autor_id),
  check (tutor_id <> autor_id)
);
create index if not exists tutor_resenas_autor_idx on public.tutor_resenas (autor_id);
alter table public.tutor_resenas enable row level security;
-- Sin políticas: solo se entra por las funciones de abajo.
revoke all on public.tutor_resenas from public, anon, authenticated;

-- ¿Llegó esta persona a este profe por GradeHub?
create or replace function admin.puede_resenar(p_tutor uuid, p_autor uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_tutor <> p_autor and (
    exists (select 1 from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
            where a.autor_id = p_tutor and i.user_id = p_autor and i.tipo = 'contacto')
    or exists (select 1 from public.anuncio_codigos_pedidos c join public.tutor_anuncios a on a.id = c.anuncio_id
            where a.autor_id = p_tutor and c.user_id = p_autor));
$$;
revoke all on function admin.puede_resenar(uuid, uuid) from public, anon, authenticated;

-- Cómo se muestra quien reseña: nombre e inicial del apellido, o null si es
-- anónima (el cliente dice entonces «Estudiante de <universidad>»).
create or replace function admin.firma_resena(p_autor uuid, p_anonima boolean)
returns text language sql stable security definer set search_path = '' as $$
  select case when not p_anonima and nullif(btrim(p.nombre), '') is not null
    then btrim(split_part(btrim(p.nombre), ' ', 1)) || coalesce(' ' || nullif(upper(left(btrim(p.apellido), 1)), '') || '.', '')
  end
  from public.profiles p where p.id = p_autor;
$$;
revoke all on function admin.firma_resena(uuid, boolean) from public, anon, authenticated;

-- Las reseñas del profe de un anuncio visible, con su promedio. Con sesión,
-- dice además si quien mira puede reseñar y cuál es su reseña.
create or replace function public.resenas_de_anuncio(p_anuncio_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  tutor uuid;
  uid uuid := auth.uid();
  resultado jsonb;
begin
  select a.autor_id into tutor from public.tutor_anuncios a
   where a.id = p_anuncio_id and a.estado = 'publicado';
  if tutor is null then return null; end if;
  select jsonb_build_object(
    'cantidad', count(*),
    'promedio', round(avg(r.estrellas)::numeric, 1),
    'ultimas', coalesce((select jsonb_agg(x order by x->>'fecha' desc) from (
        select jsonb_build_object('estrellas', r2.estrellas, 'texto', r2.texto,
               'firma', admin.firma_resena(r2.autor_id, r2.anonima),
               'universidad', (select pr.universidad from public.profiles pr where pr.id = r2.autor_id), 'fecha', r2.updated_at) x
          from public.tutor_resenas r2 where r2.tutor_id = tutor and not r2.oculta
         order by r2.updated_at desc limit 20) t), '[]'::jsonb),
    'puedo', uid is not null and admin.puede_resenar(tutor, uid),
    'mia', (select jsonb_build_object('estrellas', m.estrellas, 'texto', m.texto, 'anonima', m.anonima)
              from public.tutor_resenas m where m.tutor_id = tutor and m.autor_id = uid))
    into resultado
    from public.tutor_resenas r where r.tutor_id = tutor and not r.oculta;
  return resultado;
end;
$$;
revoke all on function public.resenas_de_anuncio(uuid) from public;
grant execute on function public.resenas_de_anuncio(uuid) to anon, authenticated;

-- Dejar o cambiar la reseña al profe de un anuncio.
create or replace function public.dejar_resena_profesor(p_anuncio_id uuid, p_estrellas integer, p_texto text, p_anonima boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  tutor uuid;
  t text := nullif(btrim(coalesce(p_texto, '')), '');
begin
  if auth.uid() is null then raise exception 'inicia sesión para dejar una reseña'; end if;
  if p_estrellas is null or p_estrellas not between 1 and 5 then raise exception 'elige de 1 a 5 estrellas'; end if;
  if t is not null and char_length(t) > 600 then raise exception 'la reseña tiene hasta 600 caracteres'; end if;
  select a.autor_id into tutor from public.tutor_anuncios a where a.id = p_anuncio_id;
  if tutor is null then raise exception 'no encontramos ese anuncio'; end if;
  if not admin.puede_resenar(tutor, auth.uid()) then
    raise exception 'solo reseñan quienes contactaron a este profe desde GradeHub';
  end if;
  insert into public.tutor_resenas (tutor_id, autor_id, estrellas, texto, anonima)
  values (tutor, auth.uid(), p_estrellas, t, coalesce(p_anonima, false))
  on conflict (tutor_id, autor_id) do update
    set estrellas = excluded.estrellas, texto = excluded.texto, anonima = excluded.anonima, updated_at = now();
  return true;
end;
$$;
revoke all on function public.dejar_resena_profesor(uuid, integer, text, boolean) from public, anon;
grant execute on function public.dejar_resena_profesor(uuid, integer, text, boolean) to authenticated;

create or replace function public.borrar_mi_resena(p_anuncio_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'inicia sesión'; end if;
  delete from public.tutor_resenas r using public.tutor_anuncios a
   where a.id = p_anuncio_id and r.tutor_id = a.autor_id and r.autor_id = auth.uid();
  return found;
end;
$$;
revoke all on function public.borrar_mi_resena(uuid) from public, anon;
grant execute on function public.borrar_mi_resena(uuid) to authenticated;

-- El profe ve sus reseñas (las mismas que el público, sin quién las escribió).
create or replace function public.mis_resenas_profesor()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('cantidad', count(*), 'promedio', round(avg(r.estrellas)::numeric, 1),
    'ultimas', coalesce((select jsonb_agg(x order by x->>'fecha' desc) from (
        select jsonb_build_object('estrellas', r2.estrellas, 'texto', r2.texto,
               'firma', admin.firma_resena(r2.autor_id, r2.anonima),
               'universidad', (select pr.universidad from public.profiles pr where pr.id = r2.autor_id), 'fecha', r2.updated_at) x
          from public.tutor_resenas r2 where r2.tutor_id = auth.uid() and not r2.oculta
         order by r2.updated_at desc limit 50) t), '[]'::jsonb))
  from public.tutor_resenas r where r.tutor_id = auth.uid() and not r.oculta;
$$;
revoke all on function public.mis_resenas_profesor() from public, anon;
grant execute on function public.mis_resenas_profesor() to authenticated;

-- Moderación, desde el SQL Editor:
--   select admin.ocultar_resena_profesor('<id de la reseña>', true);
create or replace function admin.ocultar_resena_profesor(p_id uuid, p_ocultar boolean)
returns text language plpgsql security definer set search_path = '' as $$
begin
  update public.tutor_resenas set oculta = coalesce(p_ocultar, true) where id = p_id;
  if not found then raise exception 'no existe esa reseña'; end if;
  return case when p_ocultar then 'oculta' else 'visible' end;
end;
$$;
revoke all on function admin.ocultar_resena_profesor(uuid, boolean) from public, anon, authenticated;

commit;
