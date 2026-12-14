-- Por cobrar (admin, pestaña Anuncios). Reaplicable. Solo lectura.
-- Aplicar después de clases_particulares.sql y administradores.sql.
--
-- costo_campana() suma en una sola campaña las publicaciones que se
-- republicaron antes de vencer. Para saber cuánto ya se pagó de esa campaña,
-- el panel necesita desde qué publicación parte. Es el mismo recorrido que hace
-- costo_campana(); no cambia tarifas, cobros ni lo que se muestra a nadie.
create or replace function admin.inicio_campana(p_anuncio_id uuid)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  inicio timestamptz;
  anterior timestamptz;
begin
  select a.medicion_desde into inicio from public.tutor_anuncios a where a.id = p_anuncio_id;
  if inicio is null then return null; end if;
  loop
    select max(s.publicacion) into anterior from (
      select publicacion, vence_publicacion from public.anuncio_alcance where anuncio_id = p_anuncio_id
      union select publicacion, vence_publicacion from public.anuncio_interacciones where anuncio_id = p_anuncio_id
    ) s where isfinite(s.publicacion) and s.publicacion < inicio and s.vence_publicacion > inicio;
    exit when anterior is null;
    inicio := anterior;
  end loop;
  return inicio;
end;
$$;
revoke all on function admin.inicio_campana(uuid) from public, anon, authenticated;

-- Una fila por anuncio publicado alguna vez: desde cuándo cuenta su campaña.
create or replace function public.admin_inicio_campanas()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform admin.exigir_administrador();
  return coalesce((select jsonb_agg(jsonb_build_object('anuncio_id', a.id, 'inicio', admin.inicio_campana(a.id)))
    from public.tutor_anuncios a where a.publicado_at is not null), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_inicio_campanas() from public, anon;
grant execute on function public.admin_inicio_campanas() to authenticated;
