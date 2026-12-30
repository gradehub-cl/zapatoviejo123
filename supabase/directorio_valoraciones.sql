-- Valoración de cada perfil en la lista de Apoyo (2026-12-21).
--
-- La tarjeta del directorio ya sabe pintar «★ 4,6» (valoracionDirectorioHTML),
-- pero directorio_perfiles nunca entregó `calificacion`, así que TODAS las
-- tarjetas decían «Sin valoraciones» aunque el profe tuviera reseñas
-- verificadas (resenas_profesor.sql). Esto agrega la columna con lo mismo que
-- ya es público en sus anuncios: cuántas reseñas visibles tiene y su promedio.
-- Nunca quién las escribió ni su texto.
--
-- Aplicar DESPUÉS de directorio_perfiles.sql, ramos_por_universidad.sql y
-- resenas_profesor.sql. Reaplicable. Cambiar las columnas que devuelve una
-- función obliga a borrarla y crearla de nuevo; va en una transacción para que
-- nadie la encuentre ausente. Las apps viejas ignoran la columna nueva.

begin;

drop function if exists public.directorio_perfiles(text);
create function public.directorio_perfiles(p_tenant text)
returns table(id uuid,nombre_publico text,etiqueta text,categorias text[],color_tarjeta text,
  logo_path text,ramos_siglas text[],presentacion text,contacto_tipo text,contacto_valor text,
  instagram text,sitio_web text,destacado_hasta timestamptz,destacado boolean,anuncios uuid[],ramos_por_universidad jsonb,
  calificacion jsonb)
language sql stable security definer set search_path='' as $$
  select p.directorio_id,p.nombre_publico,p.etiqueta,p.categorias,p.color_tarjeta,
    p.logo_aprobado_path,p.ramos_siglas,p.presentacion,
    p.contacto_tipo,
    case when p.contacto_tipo<>'email' then p.contacto_valor end,
    p.instagram,p.sitio_web,p.destacado_hasta,coalesce(p.destacado_hasta>now(),false),
    array(select a.id from public.tutor_anuncios a where a.autor_id=p.user_id and a.tenant=p_tenant
      and a.estado='publicado' and (a.vence_at is null or a.vence_at>now()) order by a.id),p.ramos_por_universidad,
    (select jsonb_build_object('total',count(*),'promedio',round(avg(r.estrellas)::numeric,1))
       from public.tutor_resenas r where r.tutor_id=p.user_id and not r.oculta)
  from public.tutor_perfiles p
  where auth.uid() is not null and p.estado='aprobado' and p.en_directorio
    and p_tenant=any(p.universidades);
$$;
revoke all on function public.directorio_perfiles(text) from public,anon;
grant execute on function public.directorio_perfiles(text) to authenticated;

commit;
