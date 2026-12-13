-- Compartir con el profesor después de contactarlo (Plan Alumnos, aprobado por
-- Lucas el 2026-12-13 con «dale con todo»). Quien ya escribió a un profesor
-- desde su anuncio recibe el código de su panel de Alumnos, para que la app le
-- ofrezca la misma hoja de siempre: elige ramos, nada viene marcado.
--
-- Solo entrega el código si esta misma cuenta registró un contacto con ese
-- anuncio, si el profesor está aprobado y tiene el panel activo, y nunca a
-- quien escribió el anuncio. El código solo sirve para compartir lo propio:
-- no deja leer nada del profesor ni de otros alumnos. Reaplicable.
-- Depende de clases_particulares.sql y profesor_alumnos.sql.

create or replace function public.codigo_profesor_de_anuncio(p_anuncio_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  codigo text;
begin
  if uid is null then
    raise exception 'hay que haber iniciado sesión';
  end if;
  if not exists (
    select 1 from public.anuncio_interacciones i
    where i.anuncio_id = p_anuncio_id and i.user_id = uid and i.tipo = 'contacto'
  ) then
    return null;
  end if;
  select t.codigo_alumnos into codigo
  from public.tutor_anuncios a
  join public.tutor_perfiles t on t.user_id = a.autor_id
  where a.id = p_anuncio_id
    and a.autor_id <> uid
    and t.estado = 'aprobado'
    and t.panel_alumnos
    and t.codigo_alumnos is not null;
  return codigo;
end;
$$;

revoke all on function public.codigo_profesor_de_anuncio(uuid) from public, anon;
grant execute on function public.codigo_profesor_de_anuncio(uuid) to authenticated;
