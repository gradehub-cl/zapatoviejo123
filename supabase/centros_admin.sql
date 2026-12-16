-- Administración ve TODO lo de un centro de alumnos (Lucas, 2026-12-15).
-- Hasta ahora el panel solo listaba los centros para aprobarlos; lo que cada
-- centro publicaba (avisos, ayudantías, encuestas, sellos) y quién estaba en
-- su directiva solo se veía en el SQL Editor.
--
-- Aditivo y reaplicable: solo crea funciones de lectura para el panel. Sin
-- este SQL el panel sigue funcionando y solo muestra la lista de centros.
-- Requiere supabase/administradores.sql, amigos.sql (usernames) y
-- centros_alumnos.sql.
--
-- Privacidad: igual que lo que ve el propio centro. Las encuestas muestran
-- resultados solo cuando cerraron y con 10 votos o más (mirar en vivo antes y
-- después de un voto diría qué votó esa persona). Nunca quién votó, quién se
-- apuntó a una ayudantía ni quién vio un aviso: esas tablas no lo guardan.

begin;

-- Resumen de todos los centros, para la cabecera de la tarjeta.
create or replace function public.admin_centros_resumen()
returns jsonb language plpgsql stable security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  return jsonb_build_object(
    'centros',       (select count(*) from public.centros),
    'aprobados',     (select count(*) from public.centros where estado = 'aprobado'),
    'pendientes',    (select count(*) from public.centros where estado = 'pendiente'),
    'miembros',      (select count(*) from public.centro_miembros m join public.centros c on c.id = m.centro_id where c.estado = 'aprobado'),
    'avisos_vigentes', (select count(*) from public.centro_avisos a where a.retirado_at is null and now() between a.desde and a.hasta),
    'ayudantias_proximas', (select count(*) from public.centro_ayudantias a where a.retirado_at is null and a.inicio > now()),
    'encuestas_abiertas', (select count(*) from public.centro_encuestas e where e.retirado_at is null and now() between e.desde and e.hasta),
    'bienvenidas',   (select coalesce(sum(bienvenidas), 0) from public.centros),
    'traspasos_pendientes', (select count(*) from public.centro_traspasos where estado = 'pendiente')
  );
end; $$;
revoke all on function public.admin_centros_resumen() from public, anon;
grant execute on function public.admin_centros_resumen() to authenticated;

-- Todo lo de un centro: ficha, directiva, invitaciones, traspaso, avisos,
-- ayudantías, encuestas, sellos y QR de bienvenida.
create or replace function public.admin_centro_detalle(p_centro uuid)
returns jsonb language plpgsql stable security definer set search_path = public, admin as $$
declare c public.centros%rowtype;
begin
  perform admin.exigir_administrador();
  select * into c from public.centros where id = p_centro;
  if c.id is null then raise exception 'no existe ese centro'; end if;
  return jsonb_build_object(
    'centro', jsonb_build_object('id', c.id, 'nombre', c.nombre, 'tenant', c.tenant, 'carreras', c.carreras,
      'estado', c.estado, 'correo_contacto', c.correo_contacto, 'instagram', c.instagram,
      'solicitado_at', c.solicitado_at, 'revisado_at', c.revisado_at,
      'postulo', (select u.email::text from auth.users u where u.id = c.solicitado_por),
      'codigo_bienvenida', c.codigo_bienvenida, 'bienvenidas', c.bienvenidas),
    'directiva', coalesce((select jsonb_agg(jsonb_build_object('rol', m.rol, 'desde', m.desde,
        'username', (select n.username from public.usernames n where n.user_id = m.user_id),
        'correo', (select u.email::text from auth.users u where u.id = m.user_id))
        order by m.rol desc, m.desde)
      from public.centro_miembros m where m.centro_id = c.id), '[]'::jsonb),
    'invitaciones_activas', (select count(*) from public.centro_invitaciones i
      where i.centro_id = c.id and i.usada_por is null and i.expira_at > now()),
    'traspaso', (select jsonb_build_object('created_at', t.created_at, 'sacar_directiva', t.sacar_directiva,
        'de', (select n.username from public.usernames n where n.user_id = t.de_user),
        'a', (select n.username from public.usernames n where n.user_id = t.a_user))
      from public.centro_traspasos t where t.centro_id = c.id and t.estado = 'pendiente' limit 1),
    'avisos', coalesce((select jsonb_agg(x order by x->>'desde' desc) from (
        select jsonb_build_object('id', a.id, 'titulo', a.titulo, 'cuerpo', a.cuerpo, 'link', a.link,
          'carrera', a.carrera, 'anio', a.anio, 'desde', a.desde, 'hasta', a.hasta,
          'retirado', a.retirado_at is not null, 'retirado_por_admin', a.retirado_por_admin,
          'vistas', a.vistas, 'silencios', a.silencios) x
        from public.centro_avisos a where a.centro_id = c.id order by a.created_at desc limit 50) s), '[]'::jsonb),
    'ayudantias', coalesce((select jsonb_agg(x order by x->>'inicio' desc) from (
        select jsonb_build_object('id', a.id, 'sigla', a.sigla, 'ramo', a.ramo, 'carrera', a.carrera,
          'inicio', a.inicio, 'lugar', a.lugar, 'detalle', a.detalle, 'link', a.link,
          'interesados', a.interesados, 'retirado', a.retirado_at is not null) x
        from public.centro_ayudantias a where a.centro_id = c.id order by a.inicio desc limit 50) s), '[]'::jsonb),
    'encuestas', coalesce((select jsonb_agg(x order by x->>'desde' desc) from (
        select jsonb_build_object('id', e.id, 'pregunta', e.pregunta, 'opciones', e.opciones,
          'votos', case when e.total >= 10 and (e.retirado_at is not null or e.hasta <= now()) then to_jsonb(e.votos) end,
          'total', e.total, 'carrera', e.carrera, 'anio', e.anio, 'desde', e.desde, 'hasta', e.hasta,
          'retirado', e.retirado_at is not null) x
        from public.centro_encuestas e where e.centro_id = c.id order by e.created_at desc limit 30) s), '[]'::jsonb),
    'verificaciones', coalesce((select jsonb_agg(x order by x->>'revisado_at' desc) from (
        select jsonb_build_object('ramo', v.ramo, 'sigla', v.sigla, 'estado', v.estado, 'nota', v.nota,
          'revisado_at', v.revisado_at) x
        from public.centro_verificaciones v where v.centro_id = c.id order by v.revisado_at desc limit 200) s), '[]'::jsonb)
  );
end; $$;
revoke all on function public.admin_centro_detalle(uuid) from public, anon;
grant execute on function public.admin_centro_detalle(uuid) to authenticated;

-- Retirar una ayudantía o una encuesta desde el panel (los avisos ya tenían
-- admin_retirar_aviso_centro). Queda anotado en admin.acciones.
create or replace function public.admin_retirar_ayudantia_centro(p_ayudantia uuid)
returns void language plpgsql security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  update public.centro_ayudantias set retirado_at = coalesce(retirado_at, now()) where id = p_ayudantia;
  insert into admin.acciones (admin_id, accion, objetivo, detalle)
  values (auth.uid(), 'retirar_ayudantia_centro', p_ayudantia, null);
end; $$;
revoke all on function public.admin_retirar_ayudantia_centro(uuid) from public, anon;
grant execute on function public.admin_retirar_ayudantia_centro(uuid) to authenticated;

create or replace function public.admin_retirar_encuesta_centro(p_encuesta uuid)
returns void language plpgsql security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  update public.centro_encuestas set retirado_at = coalesce(retirado_at, now()) where id = p_encuesta;
  insert into admin.acciones (admin_id, accion, objetivo, detalle)
  values (auth.uid(), 'retirar_encuesta_centro', p_encuesta, null);
end; $$;
revoke all on function public.admin_retirar_encuesta_centro(uuid) from public, anon;
grant execute on function public.admin_retirar_encuesta_centro(uuid) to authenticated;

commit;
