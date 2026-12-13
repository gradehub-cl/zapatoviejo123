-- Correo semanal para profesores (Plan Alumnos fase 2, aprobado por Lucas el
-- 2026-12-13 con «dale con todo»; Lucas ve el correo antes del primer envío).
--
-- Qué lleva: cuántos alumnos le comparten su avance (y cuántos nuevos), las
-- evaluaciones de sus alumnos en los próximos 7 días (alumno, ramo, evaluación,
-- día: nada de notas ni promedios, que solo calcula el motor de la app) y cómo
-- le fue a su anuncio en la semana. Sin alumnos, el correo lo invita a mandar
-- su link. Va a profesores aprobados que no lo apagaron.
--
-- APLICAR: correr este archivo. NO programa el envío. Para mirarlo:
--   select admin.enviar_resumen_profesor_prueba();   -- ejemplo inventado a los administradores
--   select admin.resumen_profesor_html(admin.resumen_profesor_datos('<user_id>', now()));
-- Cuando Lucas lo apruebe, programarlo (domingo 22:00 UTC ≈ 19:00 Chile en verano):
--   select cron.schedule('gradehub-resumen-profesores', '0 22 * * 0', 'select admin.enviar_resumen_profesores()');
--
-- Reaplicable. Depende de clases_particulares.sql, profesor_alumnos.sql y de
-- pg_net + la clave resend_api_key en Vault (las mismas de resumen_semanal.sql).

create schema if not exists admin;
revoke all on schema admin from public, anon, authenticated;

-- El profesor lo apaga y lo prende desde su espacio (Alumnos → Invitar).
alter table public.tutor_perfiles add column if not exists resumen_semanal boolean not null default true;

create or replace function public.mi_resumen_semanal_profesor()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select resumen_semanal from public.tutor_perfiles where user_id = auth.uid()), false)
$$;
create or replace function public.fijar_resumen_semanal_profesor(p_activo boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'hay que haber iniciado sesión'; end if;
  if p_activo is null then raise exception 'falta elegir sí o no'; end if;
  update public.tutor_perfiles set resumen_semanal = p_activo where user_id = auth.uid();
  return found;
end;
$$;
revoke all on function public.mi_resumen_semanal_profesor() from public, anon;
revoke all on function public.fijar_resumen_semanal_profesor(boolean) from public, anon;
grant execute on function public.mi_resumen_semanal_profesor() to authenticated;
grant execute on function public.fijar_resumen_semanal_profesor(boolean) to authenticated;

create or replace function admin.rp_esc(s text) returns text
language sql immutable set search_path = '' as $$
  select replace(replace(replace(replace(coalesce(s, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;')
$$;
create or replace function admin.rp_num(n bigint) returns text
language sql immutable set search_path = '' as $$
  select replace(to_char(coalesce(n, 0), 'FM999,999,990'), ',', '.')
$$;
-- 2026-12-17 → «jue 17»
create or replace function admin.rp_dia(f date) returns text
language sql immutable set search_path = '' as $$
  select (array['dom','lun','mar','mié','jue','vie','sáb'])[extract(dow from f)::int + 1] || ' ' || extract(day from f)::int
$$;

-- Lo que va en el correo de un profesor, en un jsonb.
create or replace function admin.resumen_profesor_datos(p_tutor uuid, p_ahora timestamptz default now())
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  hoy date := (p_ahora at time zone 'America/Santiago')::date;
  perfil record;
  total int;
  nuevos int;
  proximas jsonb;
  anuncio jsonb;
begin
  select t.nombre_publico, t.codigo_alumnos into perfil from public.tutor_perfiles t where t.user_id = p_tutor;
  if not found then return null; end if;
  select count(*), count(*) filter (where pa.created_at >= p_ahora - interval '7 days')
    into total, nuevos from public.profesor_alumnos pa where pa.tutor_id = p_tutor;
  -- Casillas con fecha en los próximos 7 días que todavía no tienen todas sus notas.
  select coalesce(jsonb_agg(x order by x->>'fecha', x->>'alumno') filter (where n <= 10), '[]') into proximas
  from (
    select jsonb_build_object('alumno', pa.nombre_visible, 'ramo', r->>'nombre', 'evaluacion', c->>'nombre', 'fecha', c->>'fecha') x,
           row_number() over (order by c->>'fecha', pa.nombre_visible) n
    from public.profesor_alumnos pa
    join public.user_ramos u on u.user_id = pa.alumno_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'ramos') = 'array' then u.data->'ramos' else '[]' end) r
    cross join lateral jsonb_array_elements(case when jsonb_typeof(r->'categorias') = 'array' then r->'categorias' else '[]' end) c
    where pa.tutor_id = p_tutor
      and r->>'id' = any(pa.ramos)
      and c->>'fecha' ~ '^\d{4}-\d{2}-\d{2}$'
      and (c->>'fecha')::date between hoy and hoy + 6
      and coalesce(jsonb_array_length(case when jsonb_typeof(c->'notas') = 'array' then c->'notas' end), 0)
          < case when c->>'slots' ~ '^\d{1,3}$' and (c->>'slots')::int >= 1 then (c->>'slots')::int else 1 end
  ) s;
  -- El anuncio, en personas distintas de la semana. Sin anuncio publicado, null.
  if exists (select 1 from public.tutor_anuncios a where a.autor_id = p_tutor and a.publicado_at is not null) then
    select jsonb_build_object(
      'vieron', (select count(distinct al.user_id) from public.anuncio_alcance al join public.tutor_anuncios a on a.id = al.anuncio_id
                  where a.autor_id = p_tutor and al.dia between hoy - 6 and hoy),
      'abrieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                  where a.autor_id = p_tutor and i.tipo = 'apertura' and i.dia between hoy - 6 and hoy),
      'escribieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                  where a.autor_id = p_tutor and i.tipo = 'contacto' and i.dia between hoy - 6 and hoy))
      into anuncio;
  end if;
  return jsonb_build_object(
    'nombre', perfil.nombre_publico,
    'codigo', perfil.codigo_alumnos,
    'semana', to_char(hoy, 'DD-MM-YYYY'),
    'alumnos', total,
    'nuevos', nuevos,
    'proximas', proximas,
    'anuncio', anuncio);
end;
$$;

-- Un ejemplo inventado, para mirar el correo sin datos de nadie.
create or replace function admin.resumen_profesor_ejemplo(p_ahora timestamptz default now())
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('nombre', 'Martina Rojas (ejemplo)', 'codigo', 'ABCD2345',
    'semana', to_char((p_ahora at time zone 'America/Santiago')::date, 'DD-MM-YYYY'), 'alumnos', 4, 'nuevos', 1,
    'proximas', jsonb_build_array(
      jsonb_build_object('alumno', 'Sofía (ejemplo)', 'ramo', 'Cálculo II', 'evaluacion', 'Interrogación 2', 'fecha', to_char((p_ahora at time zone 'America/Santiago')::date + 1, 'YYYY-MM-DD')),
      jsonb_build_object('alumno', 'Matías (ejemplo)', 'ramo', 'Cálculo II', 'evaluacion', 'Interrogación 2', 'fecha', to_char((p_ahora at time zone 'America/Santiago')::date + 1, 'YYYY-MM-DD')),
      jsonb_build_object('alumno', 'Valentina (ejemplo)', 'ramo', 'Dinámica', 'evaluacion', 'Control 3', 'fecha', to_char((p_ahora at time zone 'America/Santiago')::date + 4, 'YYYY-MM-DD'))),
    'anuncio', jsonb_build_object('vieron', 312, 'abrieron', 41, 'escribieron', 3))
$$;

create or replace function admin.resumen_profesor_html(d jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  h text := '';
  e jsonb;
  total int := coalesce((d->>'alumnos')::int, 0);
  nuevos int := coalesce((d->>'nuevos')::int, 0);
  link text := 'https://gradehub.cl/?profe=' || coalesce(d->>'codigo', '');
  fuente constant text := '-apple-system,BlinkMacSystemFont,''Segoe UI'',Roboto,Helvetica,Arial,sans-serif';
  tarjeta constant text := '<tr><td class="card" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:14px;padding:20px 22px">';
  fin constant text := '</td></tr><tr><td style="height:12px;font-size:0;line-height:0">&nbsp;</td></tr>';
  boton constant text := '<a href="%s" style="display:inline-block;margin-top:16px;padding:12px 20px;border-radius:12px;background:#0d7a6b;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">%s</a>';
  h2 constant text := '<h2 class="tx" style="margin:0 0 8px;font-size:17px;line-height:22px;font-weight:600;color:#1c1917">%s</h2>';
  p constant text := '<p class="t2" style="margin:0;font-size:15px;line-height:22px;color:#57534e">%s</p>';
  num constant text := '<td width="33%%" valign="top" style="padding:0 4px"><div class="tx" style="font-size:26px;line-height:32px;font-weight:700;color:#1c1917;font-variant-numeric:tabular-nums">%s</div><div class="t3" style="font-size:13px;line-height:18px;color:#78716c">%s</div></td>';
begin
  h := h || '<tr><td style="padding:0 4px 18px">'
    || '<div class="ac" style="font-size:13px;line-height:18px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:#0d7a6b">GradeHub para profesores</div>'
    || '<h1 class="tx" style="margin:6px 0 0;font-size:24px;line-height:30px;font-weight:700;color:#1c1917">Hola, ' || admin.rp_esc(d->>'nombre') || '</h1>'
    || '<div class="t3" style="margin-top:4px;font-size:14px;line-height:20px;color:#78716c">Tu semana, al ' || admin.rp_esc(d->>'semana') || '</div></td></tr>';

  h := h || tarjeta;
  if total = 0 then
    h := h || format(h2, 'Todavía nadie te comparte su avance')
      || format(p, 'Mándale tu link a tus alumnos. Ellos eligen qué ramos compartir y tú ves sus notas y sus próximas evaluaciones para preparar cada clase.')
      || '<p class="t3" style="margin:12px 0 0;font-size:14px;line-height:20px;color:#78716c">Tu link: <span class="ac" style="color:#0d7a6b">' || admin.rp_esc(replace(link, 'https://', '')) || '</span></p>'
      || format(boton, 'https://gradehub.cl/?dar-clases', 'Invitar alumnos');
  else
    h := h || format(h2, case when total = 1 then '1 alumno te comparte su avance' else total || ' alumnos te comparten su avance' end)
      || case when nuevos > 0 then format(p, case when nuevos = 1 then '1 se sumó esta semana.' else nuevos || ' se sumaron esta semana.' end) else '' end;
    if jsonb_array_length(coalesce(d->'proximas', '[]')) > 0 then
      h := h || '<p class="t2" style="margin:14px 0 4px;font-size:13px;line-height:18px;font-weight:600;color:#57534e">Evaluaciones de los próximos 7 días</p>'
        || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
      for e in select value from jsonb_array_elements(d->'proximas') loop
        h := h || '<tr><td valign="top" class="ln t3" style="padding:9px 10px 9px 0;border-top:1px solid #f0efee;font-size:14px;line-height:20px;color:#78716c;white-space:nowrap">'
          || admin.rp_esc(admin.rp_dia((e->>'fecha')::date)) || '</td>'
          || '<td valign="top" class="ln tx" style="padding:9px 0;border-top:1px solid #f0efee;font-size:15px;line-height:20px;color:#1c1917"><b>'
          || admin.rp_esc(e->>'alumno') || '</b> · ' || admin.rp_esc(e->>'evaluacion')
          || '<div class="t3" style="font-size:13px;line-height:18px;color:#78716c">' || admin.rp_esc(e->>'ramo') || '</div></td></tr>';
      end loop;
      h := h || '</table>';
    else
      h := h || format(p, 'Ninguno tiene evaluaciones con fecha en los próximos 7 días.');
    end if;
    h := h || format(boton, 'https://gradehub.cl/?dar-clases', 'Abrir GradeHub');
  end if;
  h := h || fin;

  if d->'anuncio' is not null and jsonb_typeof(d->'anuncio') = 'object' then
    h := h || tarjeta || format(h2, 'Tu anuncio esta semana')
      || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
      || format(num, admin.rp_num((d->'anuncio'->>'vieron')::bigint), 'lo vieron')
      || format(num, admin.rp_num((d->'anuncio'->>'abrieron')::bigint), 'lo abrieron')
      || format(num, admin.rp_num((d->'anuncio'->>'escribieron')::bigint), 'te escribieron')
      || '</tr></table>'
      || '<p class="t3" style="margin:12px 0 0;font-size:13px;line-height:18px;color:#78716c">Personas distintas. Ves cuántos, nunca quiénes.</p>'
      || fin;
  end if;

  h := h || '<tr><td style="padding:6px 4px 0"><p class="t3" style="margin:0;font-size:12px;line-height:18px;color:#78716c">'
    || 'Te llega porque eres profesor en GradeHub. Para dejar de recibirlo, apágalo en tu espacio de profesor, en Alumnos → Invitar.</p></td></tr>';

  return '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    || '<meta name="viewport" content="width=device-width,initial-scale=1">'
    || '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
    || '<title>Tu semana en GradeHub</title><style>'
    || '@media (prefers-color-scheme:dark){body,.bg{background:#0c0a09!important}'
    || '.card{background:#1c1917!important;border-color:#292524!important}.ln{border-color:#292524!important}'
    || '.tx{color:#f5f5f4!important}.t2{color:#d6d3d1!important}.t3{color:#a8a29e!important}.ac{color:#2dd4bf!important}}'
    || '</style></head>'
    || '<body class="bg" style="margin:0;padding:0;background:#f5f5f4;-webkit-text-size-adjust:100%">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg" style="background:#f5f5f4">'
    || '<tr><td align="center" style="padding:28px 12px 32px">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:' || fuente || '">'
    || h
    || '</table></td></tr></table></body></html>';
end;
$$;

create or replace function admin.resumen_profesor_texto(d jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  t text;
  e jsonb;
  total int := coalesce((d->>'alumnos')::int, 0);
begin
  t := 'Hola, ' || coalesce(d->>'nombre', '') || E'\nTu semana en GradeHub, al ' || coalesce(d->>'semana', '') || E'\n\n';
  if total = 0 then
    t := t || E'Todavía nadie te comparte su avance. Mándale tu link a tus alumnos:\nhttps://gradehub.cl/?profe=' || coalesce(d->>'codigo', '') || E'\n';
  else
    t := t || total || case when total = 1 then ' alumno te comparte' else ' alumnos te comparten' end || E' su avance.\n';
    for e in select value from jsonb_array_elements(coalesce(d->'proximas', '[]')) loop
      t := t || '- ' || admin.rp_dia((e->>'fecha')::date) || ': ' || (e->>'alumno') || ', ' || (e->>'evaluacion') || ' (' || (e->>'ramo') || E')\n';
    end loop;
  end if;
  if jsonb_typeof(d->'anuncio') = 'object' then
    t := t || E'\nTu anuncio esta semana: ' || admin.rp_num((d->'anuncio'->>'vieron')::bigint) || ' lo vieron, '
      || admin.rp_num((d->'anuncio'->>'abrieron')::bigint) || ' lo abrieron, '
      || admin.rp_num((d->'anuncio'->>'escribieron')::bigint) || E' te escribieron.\n';
  end if;
  return t || E'\nAbrir GradeHub: https://gradehub.cl/?dar-clases\nPara dejar de recibirlo, apágalo en tu espacio de profesor, en Alumnos → Invitar.';
end;
$$;

create or replace function admin.resumen_profesor_enviar(p_para text, d jsonb, p_clave text)
returns bigint language sql set search_path = '' as $$
  select net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || p_clave, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'GradeHub <hola@gradehub.cl>',
      'to', jsonb_build_array(p_para),
      'reply_to', 'hola@gradehub.cl',
      -- Gmail y Outlook castigan los correos periódicos sin forma de darse de baja.
      'headers', jsonb_build_object(
        'List-Unsubscribe', '<mailto:hola@gradehub.cl?subject=No%20quiero%20el%20resumen%20semanal>, <https://gradehub.cl/?dar-clases>'),
      'subject', case when coalesce((d->>'alumnos')::int, 0) = 0 then 'Invita a tus alumnos a GradeHub' else 'Tu semana con tus alumnos en GradeHub' end,
      'html', admin.resumen_profesor_html(d),
      'text', admin.resumen_profesor_texto(d)))
$$;

-- El ejemplo inventado a cada administrador. Para que Lucas lo vea antes.
create or replace function admin.enviar_resumen_profesor_prueba()
returns int language plpgsql set search_path = '' as $$
declare clave text; correo text; n int := 0;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for correo in select u.email from admin.administradores a join auth.users u on u.id = a.user_id where u.email is not null loop
    perform admin.resumen_profesor_enviar(correo, admin.resumen_profesor_ejemplo(now()), clave);
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- El envío real: profesores aprobados con correo que no lo apagaron.
create or replace function admin.enviar_resumen_profesores()
returns int language plpgsql set search_path = '' as $$
declare clave text; f record; n int := 0;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for f in select t.user_id, u.email from public.tutor_perfiles t join auth.users u on u.id = t.user_id
           where t.estado = 'aprobado' and t.resumen_semanal and u.email is not null loop
    perform admin.resumen_profesor_enviar(f.email, admin.resumen_profesor_datos(f.user_id, now()), clave);
    n := n + 1;
  end loop;
  return n;
end;
$$;

revoke all on function admin.rp_esc(text) from public, anon, authenticated;
revoke all on function admin.rp_num(bigint) from public, anon, authenticated;
revoke all on function admin.rp_dia(date) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_datos(uuid, timestamptz) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_ejemplo(timestamptz) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_html(jsonb) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_texto(jsonb) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_enviar(text, jsonb, text) from public, anon, authenticated;
revoke all on function admin.enviar_resumen_profesor_prueba() from public, anon, authenticated;
revoke all on function admin.enviar_resumen_profesores() from public, anon, authenticated;
