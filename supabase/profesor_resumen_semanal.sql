-- Correo semanal para profesores (Plan Alumnos fase 2, aprobado por Lucas el
-- 2026-12-13 con «dale con todo»; Lucas ve el correo antes del primer envío).
--
-- Qué lleva: tres cifras (alumnos, evaluaciones de la semana, personas que
-- vieron su anuncio), las evaluaciones de sus alumnos en los próximos 7 días
-- con barras por día, cada alumno con sus ramos y lo que tiene esta semana,
-- los ramos que más le comparten, alumnos conectados en 6 semanas y el embudo
-- del anuncio contra la semana anterior con personas nuevas por día. Nada de
-- notas ni promedios (solo calcula el motor de la app). Gráficos hechos con
-- tablas, porque Gmail no muestra SVG. Sin alumnos, lo invita a mandar su link.
-- Va solo a profesores aprobados con el panel de alumnos activado que no lo
-- apagaron (Lucas, 13-12).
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

-- Gráfico de barras verticales para correo (tablas y divs: Gmail no muestra SVG).
-- p = [{etq, v, foco?}]; la barra en foco va en el color fuerte.
create or replace function admin.rp_barras(p jsonb, p_alto int default 88)
returns text language plpgsql immutable set search_path = '' as $$
declare
  mx numeric; e jsonb; px int; v numeric; h text; pie text := '';
begin
  select max((x->>'v')::numeric) into mx from jsonb_array_elements(coalesce(p, '[]')) x;
  mx := greatest(coalesce(mx, 0), 1);
  h := '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse"><tr>';
  for e in select value from jsonb_array_elements(coalesce(p, '[]')) loop
    v := coalesce((e->>'v')::numeric, 0);
    px := case when v > 0 then greatest(round(v / mx * p_alto)::int, 6) else 3 end;
    h := h || '<td valign="bottom" align="center" style="padding:0 3px;height:' || (p_alto + 20) || 'px">'
      || '<div class="' || case when v > 0 then 'tx' else 't3' end || '" style="font-size:12px;line-height:16px;font-weight:600;color:'
      || case when v > 0 then '#1c1917' else '#a8a29e' end || ';font-variant-numeric:tabular-nums">' || admin.rp_num(v::bigint) || '</div>'
      || '<div class="' || case when v = 0 then 'b0' when coalesce((e->>'foco')::boolean, false) then 'b1' else 'b2' end
      || '" style="height:' || px || 'px;margin-top:3px;border-radius:5px 5px 2px 2px;font-size:0;line-height:0;background:'
      || case when v = 0 then '#e7e5e4' when coalesce((e->>'foco')::boolean, false) then '#0d7a6b' else '#7cc4b8' end || '">&nbsp;</div></td>';
    pie := pie || '<td align="center" class="t3" style="padding:6px 0 0;font-size:11px;line-height:14px;color:#78716c;white-space:nowrap">'
      || admin.rp_esc(e->>'etq') || '</td>';
  end loop;
  return h || '</tr><tr>' || pie || '</tr></table>';
end;
$$;

-- Barras horizontales: p = [{etq, v, nota?}]. nota va al lado de la cifra.
create or replace function admin.rp_barras_h(p jsonb)
returns text language plpgsql immutable set search_path = '' as $$
declare
  mx numeric; e jsonb; pct int; v numeric; h text := '';
begin
  select max((x->>'v')::numeric) into mx from jsonb_array_elements(coalesce(p, '[]')) x;
  mx := greatest(coalesce(mx, 0), 1);
  h := '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
  for e in select value from jsonb_array_elements(coalesce(p, '[]')) loop
    v := coalesce((e->>'v')::numeric, 0);
    pct := case when v > 0 then greatest(round(v / mx * 78)::int, 3) else 1 end;
    h := h || '<tr><td colspan="2" class="tx" style="padding:8px 0 3px;font-size:14px;line-height:18px;color:#1c1917">' || admin.rp_esc(e->>'etq') || '</td></tr>'
      || '<tr><td style="padding:0 0 2px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>'
      || '<td width="' || pct || '%" class="' || case when v > 0 then 'b1' else 'b0' end || '" style="height:10px;border-radius:5px;font-size:0;line-height:0;background:'
      || case when v > 0 then '#0d7a6b' else '#e7e5e4' end || '">&nbsp;</td>'
      || '<td class="t2" style="padding-left:8px;font-size:13px;line-height:16px;color:#57534e;white-space:nowrap;font-variant-numeric:tabular-nums"><b>'
      || admin.rp_num(v::bigint) || '</b>' || case when coalesce(e->>'nota', '') <> '' then ' · ' || admin.rp_esc(e->>'nota') else '' end || '</td></tr></table></td></tr>';
  end loop;
  return h || '</table>';
end;
$$;

-- «+3 vs. la semana pasada», «igual que la semana pasada», «−2 vs. …».
create or replace function admin.rp_delta(p_act bigint, p_prev bigint)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_prev is null then ''
    when coalesce(p_act, 0) = p_prev then 'igual que la semana pasada'
    when coalesce(p_act, 0) > p_prev then '+' || admin.rp_num(coalesce(p_act, 0) - p_prev) || ' vs. la semana pasada'
    else '−' || admin.rp_num(p_prev - coalesce(p_act, 0)) || ' vs. la semana pasada' end
$$;

-- Las fechas vienen del respaldo del alumno. Una fecha imposible se omite
-- para que el resumen pueda seguir procesando el resto de las evaluaciones.
create or replace function admin.rp_fecha(p text)
returns date language plpgsql immutable strict set search_path = '' as $$
begin
  if p !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return null; end if;
  return make_date(substr(p, 1, 4)::int, substr(p, 6, 2)::int, substr(p, 9, 2)::int);
exception when datetime_field_overflow then
  return null;
end;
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
  pend jsonb;
  pendientes int;
  por_dia jsonb;
  por_alumno jsonb;
  por_ramo jsonb;
  semanas jsonb;
  anuncio jsonb;
begin
  select t.nombre_publico, t.codigo_alumnos into perfil from public.tutor_perfiles t where t.user_id = p_tutor;
  if not found then return null; end if;
  select count(*), count(*) filter (where pa.created_at >= p_ahora - interval '7 days')
    into total, nuevos from public.profesor_alumnos pa where pa.tutor_id = p_tutor;

  -- Casillas con fecha en los próximos 7 días que todavía no tienen todas sus
  -- notas, de los ramos que cada alumno eligió compartir. Solo nombres y fechas.
  select coalesce(jsonb_agg(jsonb_build_object('alumno_id', pa.alumno_id, 'alumno', pa.nombre_visible, 'ramo', r->>'nombre',
           'evaluacion', c->>'nombre', 'fecha', pendiente.fecha)), '[]')
    into pend
    from public.profesor_alumnos pa
    join public.user_ramos u on u.user_id = pa.alumno_id
    cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'ramos') = 'array' then u.data->'ramos' else '[]' end) r
    cross join lateral jsonb_array_elements(case when jsonb_typeof(r->'categorias') = 'array' then r->'categorias' else '[]' end) c
    cross join lateral (select admin.rp_fecha(c->>'fecha') fecha) pendiente
    where pa.tutor_id = p_tutor
      and r->>'id' = any(pa.ramos)
      and pendiente.fecha between hoy and hoy + 6
      and coalesce(jsonb_array_length(case when jsonb_typeof(c->'notas') = 'array' then c->'notas' end), 0)
          < case when c->>'slots' ~ '^\d{1,3}$' and (c->>'slots')::int >= 1 then (c->>'slots')::int else 1 end;

  pendientes := jsonb_array_length(pend);
  select coalesce(jsonb_agg(jsonb_build_object('alumno', alumno, 'ramo', ramo, 'evaluacion', evaluacion, 'fecha', fecha) order by fecha, alumno) filter (where n <= 10), '[]')
    into proximas from (select *, row_number() over (order by fecha, alumno) n from jsonb_to_recordset(pend) as rp_pend(alumno_id uuid, alumno text, ramo text, evaluacion text, fecha date)) s;
  select jsonb_agg(jsonb_build_object('etq', admin.rp_dia(g::date), 'v', (select count(*) from jsonb_to_recordset(pend) as rp_pend(alumno_id uuid, alumno text, ramo text, evaluacion text, fecha date) where fecha = g::date), 'foco', g::date = hoy) order by g)
    into por_dia from generate_series(hoy, hoy + 6, interval '1 day') g;

  -- Por alumno: cuántos ramos comparte y cuántas evaluaciones tiene en la semana.
  select coalesce(jsonb_agg(jsonb_build_object('alumno', pa.nombre_visible, 'ramos', cardinality(pa.ramos),
           'proximas', (select count(*) from jsonb_to_recordset(pend) as p(alumno_id uuid, alumno text, ramo text, evaluacion text, fecha date) where p.alumno_id = pa.alumno_id), 'desde', to_char(pa.created_at at time zone 'America/Santiago', 'DD-MM'))
           order by (select count(*) from jsonb_to_recordset(pend) as p(alumno_id uuid, alumno text, ramo text, evaluacion text, fecha date) where p.alumno_id = pa.alumno_id) desc, pa.nombre_visible) filter (where n <= 8), '[]')
    into por_alumno
    from (select pa.*, row_number() over (order by pa.created_at) n from public.profesor_alumnos pa where pa.tutor_id = p_tutor) pa;

  -- Por ramo: cuántos alumnos le comparten cada ramo (por nombre).
  select coalesce(jsonb_agg(jsonb_build_object('etq', ramo, 'v', n) order by n desc, ramo) filter (where k <= 6), '[]') into por_ramo
  from (
    select ramo, n, row_number() over (order by n desc, ramo) k from (
      select r->>'nombre' ramo, count(distinct pa.alumno_id) n
      from public.profesor_alumnos pa
      join public.user_ramos u on u.user_id = pa.alumno_id
      cross join lateral jsonb_array_elements(case when jsonb_typeof(u.data->'ramos') = 'array' then u.data->'ramos' else '[]' end) r
      where pa.tutor_id = p_tutor and r->>'id' = any(pa.ramos) and coalesce(r->>'nombre', '') <> ''
      group by 1) a) b;

  -- Alumnos conectados al cierre de cada una de las últimas 6 semanas.
  select jsonb_agg(jsonb_build_object('etq', to_char(f, 'DD-MM'),
           'v', (select count(*) from public.profesor_alumnos pa where pa.tutor_id = p_tutor
                  and (pa.created_at at time zone 'America/Santiago')::date <= f),
           'foco', f = hoy) order by f)
    into semanas from (select (hoy - 7 * i) f from generate_series(5, 0, -1) i) s;

  -- El anuncio, en personas distintas. Sin anuncio publicado, null.
  if exists (select 1 from public.tutor_anuncios a where a.autor_id = p_tutor and a.publicado_at is not null) then
    select jsonb_build_object(
      'vieron', (select count(distinct al.user_id) from public.anuncio_alcance al join public.tutor_anuncios a on a.id = al.anuncio_id
                  where a.autor_id = p_tutor and al.dia between hoy - 6 and hoy),
      'abrieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                  where a.autor_id = p_tutor and i.tipo = 'apertura' and i.dia between hoy - 6 and hoy),
      'escribieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                  where a.autor_id = p_tutor and i.tipo = 'contacto' and i.dia between hoy - 6 and hoy),
      'previa', jsonb_build_object(
        'vieron', (select count(distinct al.user_id) from public.anuncio_alcance al join public.tutor_anuncios a on a.id = al.anuncio_id
                    where a.autor_id = p_tutor and al.dia between hoy - 13 and hoy - 7),
        'abrieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                    where a.autor_id = p_tutor and i.tipo = 'apertura' and i.dia between hoy - 13 and hoy - 7),
        'escribieron', (select count(distinct i.user_id) from public.anuncio_interacciones i join public.tutor_anuncios a on a.id = i.anuncio_id
                    where a.autor_id = p_tutor and i.tipo = 'contacto' and i.dia between hoy - 13 and hoy - 7)),
      -- Personas que lo vieron por primera vez, día a día.
      'dias', (select jsonb_agg(jsonb_build_object('etq', admin.rp_dia(g::date),
                 'v', (select count(distinct al.user_id) from public.anuncio_alcance al join public.tutor_anuncios a on a.id = al.anuncio_id
                        where a.autor_id = p_tutor and al.dia = g::date),
                 'foco', g::date = hoy) order by g)
               from generate_series(hoy - 6, hoy, interval '1 day') g))
      into anuncio;
  end if;
  return jsonb_build_object(
    'nombre', perfil.nombre_publico,
    'codigo', perfil.codigo_alumnos,
    'semana', to_char(hoy, 'DD-MM-YYYY'),
    'alumnos', total,
    'nuevos', nuevos,
    'pendientes', pendientes,
    'proximas', proximas,
    'por_dia', por_dia,
    'por_alumno', por_alumno,
    'por_ramo', por_ramo,
    'semanas', semanas,
    'anuncio', anuncio);
end;
$$;

-- Un ejemplo inventado, para mirar el correo sin datos de nadie.
create or replace function admin.resumen_profesor_ejemplo(p_ahora timestamptz default now())
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  hoy date := (p_ahora at time zone 'America/Santiago')::date;
  f text := 'YYYY-MM-DD';
begin
  return jsonb_build_object('nombre', 'Martina Rojas (ejemplo)', 'codigo', 'ABCD2345',
    'semana', to_char(hoy, 'DD-MM-YYYY'), 'alumnos', 6, 'nuevos', 2, 'pendientes', 7,
    'proximas', jsonb_build_array(
      jsonb_build_object('alumno', 'Sofía (ejemplo)', 'ramo', 'Cálculo II', 'evaluacion', 'Interrogación 2', 'fecha', to_char(hoy + 1, f)),
      jsonb_build_object('alumno', 'Matías (ejemplo)', 'ramo', 'Cálculo II', 'evaluacion', 'Interrogación 2', 'fecha', to_char(hoy + 1, f)),
      jsonb_build_object('alumno', 'Tomás (ejemplo)', 'ramo', 'Álgebra Lineal', 'evaluacion', 'Control 4', 'fecha', to_char(hoy + 2, f)),
      jsonb_build_object('alumno', 'Valentina (ejemplo)', 'ramo', 'Dinámica', 'evaluacion', 'Control 3', 'fecha', to_char(hoy + 4, f)),
      jsonb_build_object('alumno', 'Sofía (ejemplo)', 'ramo', 'Álgebra Lineal', 'evaluacion', 'Tarea 5', 'fecha', to_char(hoy + 4, f)),
      jsonb_build_object('alumno', 'Isidora (ejemplo)', 'ramo', 'Cálculo II', 'evaluacion', 'Interrogación 2', 'fecha', to_char(hoy + 5, f)),
      jsonb_build_object('alumno', 'Matías (ejemplo)', 'ramo', 'Dinámica', 'evaluacion', 'Laboratorio 6', 'fecha', to_char(hoy + 6, f))),
    'por_dia', (select jsonb_agg(jsonb_build_object('etq', admin.rp_dia(hoy + i), 'v', (array[0,2,1,0,2,1,1])[i + 1], 'foco', i = 0) order by i) from generate_series(0, 6) i),
    'por_alumno', jsonb_build_array(
      jsonb_build_object('alumno', 'Sofía (ejemplo)', 'ramos', 2, 'proximas', 2, 'desde', to_char(hoy - 30, 'DD-MM')),
      jsonb_build_object('alumno', 'Matías (ejemplo)', 'ramos', 2, 'proximas', 2, 'desde', to_char(hoy - 24, 'DD-MM')),
      jsonb_build_object('alumno', 'Isidora (ejemplo)', 'ramos', 1, 'proximas', 1, 'desde', to_char(hoy - 3, 'DD-MM')),
      jsonb_build_object('alumno', 'Tomás (ejemplo)', 'ramos', 1, 'proximas', 1, 'desde', to_char(hoy - 2, 'DD-MM')),
      jsonb_build_object('alumno', 'Valentina (ejemplo)', 'ramos', 1, 'proximas', 1, 'desde', to_char(hoy - 17, 'DD-MM')),
      jsonb_build_object('alumno', 'Agustín (ejemplo)', 'ramos', 1, 'proximas', 0, 'desde', to_char(hoy - 10, 'DD-MM'))),
    'por_ramo', jsonb_build_array(
      jsonb_build_object('etq', 'Cálculo II', 'v', 4), jsonb_build_object('etq', 'Álgebra Lineal', 'v', 2), jsonb_build_object('etq', 'Dinámica', 'v', 2)),
    'semanas', (select jsonb_agg(jsonb_build_object('etq', to_char(hoy - 7 * i, 'DD-MM'), 'v', (array[6,4,4,3,2,1])[i + 1], 'foco', i = 0) order by i desc) from generate_series(0, 5) i),
    'anuncio', jsonb_build_object('vieron', 312, 'abrieron', 41, 'escribieron', 3,
      'previa', jsonb_build_object('vieron', 268, 'abrieron', 30, 'escribieron', 2),
      'dias', (select jsonb_agg(jsonb_build_object('etq', admin.rp_dia(hoy - 6 + i), 'v', (array[38,52,61,44,57,35,25])[i + 1], 'foco', i = 6) order by i) from generate_series(0, 6) i)));
end;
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
  an jsonb := case when jsonb_typeof(d->'anuncio') = 'object' then d->'anuncio' end;
  total int := coalesce((d->>'alumnos')::int, 0);
  nuevos int := coalesce((d->>'nuevos')::int, 0);
  pendientes int := coalesce((d->>'pendientes')::int, jsonb_array_length(coalesce(d->'proximas', '[]')));
  vieron bigint; abrieron bigint; escribieron bigint;
  link text := 'https://gradehub.cl/?profe=' || coalesce(d->>'codigo', '');
  fuente constant text := '-apple-system,BlinkMacSystemFont,''Segoe UI'',Roboto,Helvetica,Arial,sans-serif';
  tarjeta constant text := '<tr><td class="card" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:14px;padding:20px 22px">';
  fin constant text := '</td></tr><tr><td style="height:12px;font-size:0;line-height:0">&nbsp;</td></tr>';
  boton constant text := '<a href="%s" style="display:inline-block;margin-top:18px;padding:12px 20px;border-radius:12px;background:#0d7a6b;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">%s</a>';
  h2 constant text := '<h2 class="tx" style="margin:0 0 6px;font-size:17px;line-height:22px;font-weight:600;color:#1c1917">%s</h2>';
  p constant text := '<p class="t2" style="margin:0;font-size:15px;line-height:22px;color:#57534e">%s</p>';
  sub constant text := '<p class="t2" style="margin:20px 0 8px;font-size:13px;line-height:18px;font-weight:600;color:#57534e">%s</p>';
  kpi constant text := '<td width="33%%" valign="top" style="padding:0 4px"><div class="card" style="background:#ffffff;border:1px solid #e7e5e4;border-radius:14px;padding:14px 12px">'
    || '<div class="tx" style="font-size:26px;line-height:30px;font-weight:700;color:#1c1917;font-variant-numeric:tabular-nums">%s</div>'
    || '<div class="t2" style="margin-top:2px;font-size:13px;line-height:17px;color:#57534e">%s</div>'
    || '<div class="ac" style="margin-top:6px;font-size:12px;line-height:16px;color:#0d7a6b">%s</div></div></td>';
begin
  if an is not null then
    vieron := coalesce((an->>'vieron')::bigint, 0); abrieron := coalesce((an->>'abrieron')::bigint, 0); escribieron := coalesce((an->>'escribieron')::bigint, 0);
  end if;

  h := h || '<tr><td style="padding:0 4px 18px">'
    || '<div class="ac" style="font-size:13px;line-height:18px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:#0d7a6b">GradeHub para profesores</div>'
    || '<h1 class="tx" style="margin:6px 0 0;font-size:24px;line-height:30px;font-weight:700;color:#1c1917">Hola, ' || admin.rp_esc(d->>'nombre') || '</h1>'
    || '<div class="t3" style="margin-top:4px;font-size:14px;line-height:20px;color:#78716c">Tu semana, al ' || admin.rp_esc(d->>'semana') || '</div></td></tr>';

  -- Las tres cifras de la semana.
  h := h || '<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>'
    || format(kpi, admin.rp_num(total), case when total = 1 then 'alumno te comparte su avance' else 'alumnos te comparten su avance' end,
         case when nuevos = 0 then 'ninguno nuevo' when nuevos = 1 then '+1 esta semana' else '+' || nuevos || ' esta semana' end)
    || format(kpi, admin.rp_num(pendientes), case when pendientes = 1 then 'evaluación en los próximos 7 días' else 'evaluaciones en los próximos 7 días' end,
         case when total = 0 then 'cuando te compartan' else 'de tus alumnos' end)
    || case when an is not null then
         format(kpi, admin.rp_num(vieron), 'personas vieron tu anuncio', admin.rp_delta(vieron, (an->'previa'->>'vieron')::bigint))
       else
         format(kpi, admin.rp_num(jsonb_array_length(coalesce(d->'por_ramo', '[]'))::bigint), 'ramos distintos te comparten', 'publica un anuncio para llegar a más')
       end
    || '</tr></table></td></tr>';

  if total = 0 then
    h := h || tarjeta || format(h2, 'Todavía nadie te comparte su avance')
      || format(p, 'Mándale tu link a tus alumnos. Ellos eligen qué ramos compartir y tú ves sus próximas evaluaciones y cómo van, para preparar cada clase.')
      || '<p class="t3" style="margin:12px 0 0;font-size:14px;line-height:20px;color:#78716c">Tu link: <span class="ac" style="color:#0d7a6b">' || admin.rp_esc(replace(link, 'https://', '')) || '</span></p>'
      || format(boton, 'https://gradehub.cl/?dar-clases', 'Invitar alumnos') || fin;
  else
    -- La semana que viene: barras por día y la lista.
    h := h || tarjeta || format(h2, 'La semana que viene')
      || format(p, case when pendientes = 0 then 'Ninguno de tus alumnos tiene evaluaciones con fecha en los próximos 7 días.'
                        when pendientes = 1 then 'Tus alumnos tienen 1 evaluación en los próximos 7 días.'
                        else 'Tus alumnos tienen ' || pendientes || ' evaluaciones en los próximos 7 días.' end);
    if pendientes > 0 then
      h := h || '<div style="margin-top:16px">' || admin.rp_barras(d->'por_dia') || '</div>'
        || format(sub, 'Qué viene')
        || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
      for e in select value from jsonb_array_elements(coalesce(d->'proximas', '[]')) loop
        h := h || '<tr><td valign="top" class="ln t3" style="padding:9px 10px 9px 0;border-top:1px solid #f0efee;font-size:14px;line-height:20px;color:#78716c;white-space:nowrap">'
          || admin.rp_esc(admin.rp_dia((e->>'fecha')::date)) || '</td>'
          || '<td valign="top" class="ln tx" style="padding:9px 0;border-top:1px solid #f0efee;font-size:15px;line-height:20px;color:#1c1917"><b>'
          || admin.rp_esc(e->>'alumno') || '</b> · ' || admin.rp_esc(e->>'evaluacion')
          || '<div class="t3" style="font-size:13px;line-height:18px;color:#78716c">' || admin.rp_esc(e->>'ramo') || '</div></td></tr>';
      end loop;
      h := h || '</table>';
      if pendientes > jsonb_array_length(coalesce(d->'proximas', '[]')) then
        h := h || '<p class="t3" style="margin:8px 0 0;font-size:13px;line-height:18px;color:#78716c">Y '
          || (pendientes - jsonb_array_length(d->'proximas')) || ' más en tu espacio de profesor.</p>';
      end if;
    end if;
    h := h || fin;

    -- Tus alumnos: quién, cuántos ramos y qué tiene esta semana; ramos; crecimiento.
    h := h || tarjeta || format(h2, 'Tus alumnos')
      || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
    for e in select value from jsonb_array_elements(coalesce(d->'por_alumno', '[]')) loop
      h := h || '<tr><td class="ln tx" style="padding:9px 8px 9px 0;border-top:1px solid #f0efee;font-size:15px;line-height:20px;color:#1c1917"><b>'
        || admin.rp_esc(e->>'alumno') || '</b><div class="t3" style="font-size:13px;line-height:18px;color:#78716c">'
        || case when (e->>'ramos')::int = 1 then '1 ramo' else coalesce(e->>'ramos', '0') || ' ramos' end
        || coalesce(' · desde el ' || admin.rp_esc(e->>'desde'), '') || '</div></td>'
        || '<td align="right" valign="middle" class="ln" style="padding:9px 0;border-top:1px solid #f0efee;white-space:nowrap">'
        || case when coalesce((e->>'proximas')::int, 0) > 0
             then '<span class="pill" style="display:inline-block;padding:3px 9px;border-radius:999px;background:#e6f4f1;color:#0d7a6b;font-size:12px;line-height:16px;font-weight:600">'
                  || (e->>'proximas') || case when (e->>'proximas')::int = 1 then ' evaluación' else ' evaluaciones' end || '</span>'
             else '<span class="t3" style="font-size:12px;line-height:16px;color:#a8a29e">sin evaluaciones</span>' end
        || '</td></tr>';
    end loop;
    h := h || '</table>';
    if total > jsonb_array_length(coalesce(d->'por_alumno', '[]')) then
      h := h || '<p class="t3" style="margin:8px 0 0;font-size:13px;line-height:18px;color:#78716c">Y '
        || (total - jsonb_array_length(coalesce(d->'por_alumno', '[]'))) || ' más en tu espacio de profesor.</p>';
    end if;
    if jsonb_array_length(coalesce(d->'por_ramo', '[]')) > 0 then
      h := h || format(sub, 'Ramos que te comparten') || admin.rp_barras_h(d->'por_ramo');
    end if;
    if jsonb_typeof(d->'semanas') = 'array' then
      h := h || format(sub, 'Alumnos conectados, últimas 6 semanas') || admin.rp_barras(d->'semanas', 64);
    end if;
    h := h || format(boton, 'https://gradehub.cl/?dar-clases', 'Abrir mi espacio de profesor') || fin;
  end if;

  -- El anuncio: embudo con la semana anterior y personas nuevas por día.
  if an is not null then
    h := h || tarjeta || format(h2, 'Tu anuncio esta semana')
      || admin.rp_barras_h(jsonb_build_array(
           jsonb_build_object('etq', 'Lo vieron', 'v', vieron, 'nota', nullif(admin.rp_delta(vieron, (an->'previa'->>'vieron')::bigint), '')),
           jsonb_build_object('etq', 'Lo abrieron', 'v', abrieron, 'nota',
             case when vieron > 0 then round(100.0 * abrieron / vieron)::int || '% de los que lo vieron' end),
           jsonb_build_object('etq', 'Te escribieron', 'v', escribieron, 'nota',
             concat_ws(' · ', case when abrieron > 0 then round(100.0 * escribieron / abrieron)::int || '% de los que lo abrieron' end,
                              nullif(admin.rp_delta(escribieron, (an->'previa'->>'escribieron')::bigint), '')))));
    if jsonb_typeof(an->'dias') = 'array' then
      h := h || format(sub, 'Personas nuevas que lo vieron, día a día') || admin.rp_barras(an->'dias');
    end if;
    h := h || '<p class="t3" style="margin:14px 0 0;font-size:13px;line-height:18px;color:#78716c">Personas distintas. Ves cuántos, nunca quiénes.</p>' || fin;
  end if;

  h := h || '<tr><td style="padding:6px 4px 0"><p class="t3" style="margin:0;font-size:12px;line-height:18px;color:#78716c">'
    || 'Te llega porque tienes el panel de alumnos en GradeHub. Para dejar de recibirlo, apágalo en tu espacio de profesor, en Alumnos → Invitar.</p></td></tr>';

  return '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    || '<meta name="viewport" content="width=device-width,initial-scale=1">'
    || '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
    || '<title>Tu semana en GradeHub</title><style>'
    || '@media (prefers-color-scheme:dark){body,.bg{background:#0c0a09!important}'
    || '.card{background:#1c1917!important;border-color:#292524!important}.ln{border-color:#292524!important}'
    || '.tx{color:#f5f5f4!important}.t2{color:#d6d3d1!important}.t3{color:#a8a29e!important}.ac{color:#2dd4bf!important}'
    || '.b1{background:#2dd4bf!important}.b2{background:#1f7a6e!important}.b0{background:#292524!important}'
    || '.pill{background:#123d37!important;color:#5eead4!important}}'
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
  an jsonb := case when jsonb_typeof(d->'anuncio') = 'object' then d->'anuncio' end;
begin
  t := 'Hola, ' || coalesce(d->>'nombre', '') || E'\nTu semana en GradeHub, al ' || coalesce(d->>'semana', '') || E'\n\n';
  if total = 0 then
    t := t || E'Todavía nadie te comparte su avance. Mándale tu link a tus alumnos:\nhttps://gradehub.cl/?profe=' || coalesce(d->>'codigo', '') || E'\n';
  else
    t := t || total || case when total = 1 then ' alumno te comparte' else ' alumnos te comparten' end || ' su avance'
      || case when coalesce((d->>'nuevos')::int, 0) > 0 then ' (' || (d->>'nuevos') || ' nuevos esta semana)' else '' end || E'.\n';
    t := t || E'\nLa semana que viene (' || coalesce(d->>'pendientes', '0') || E' evaluaciones):\n';
    for e in select value from jsonb_array_elements(coalesce(d->'proximas', '[]')) loop
      t := t || '- ' || admin.rp_dia((e->>'fecha')::date) || ': ' || (e->>'alumno') || ', ' || (e->>'evaluacion') || ' (' || (e->>'ramo') || E')\n';
    end loop;
    t := t || E'\nTus alumnos:\n';
    for e in select value from jsonb_array_elements(coalesce(d->'por_alumno', '[]')) loop
      t := t || '- ' || (e->>'alumno') || ': ' || coalesce(e->>'ramos', '0') || ' ramo(s), ' || coalesce(e->>'proximas', '0') || E' evaluación(es) esta semana\n';
    end loop;
  end if;
  if an is not null then
    t := t || E'\nTu anuncio esta semana: ' || admin.rp_num((an->>'vieron')::bigint) || ' lo vieron, '
      || admin.rp_num((an->>'abrieron')::bigint) || ' lo abrieron, '
      || admin.rp_num((an->>'escribieron')::bigint) || ' te escribieron'
      || coalesce(' (' || nullif(admin.rp_delta((an->>'vieron')::bigint, (an->'previa'->>'vieron')::bigint), '') || ' en personas que lo vieron)', '') || E'.\n';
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

-- El envío real: profesores aprobados, con el panel de alumnos activado,
-- con correo y que no lo apagaron (Lucas, 13-12).
create or replace function admin.enviar_resumen_profesores()
returns int language plpgsql set search_path = '' as $$
declare clave text; f record; n int := 0;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for f in select t.user_id, u.email from public.tutor_perfiles t join auth.users u on u.id = t.user_id
           where t.estado = 'aprobado' and t.panel_alumnos and t.resumen_semanal and u.email is not null loop
    perform admin.resumen_profesor_enviar(f.email, admin.resumen_profesor_datos(f.user_id, now()), clave);
    n := n + 1;
  end loop;
  return n;
end;
$$;

revoke all on function admin.rp_esc(text) from public, anon, authenticated;
revoke all on function admin.rp_num(bigint) from public, anon, authenticated;
revoke all on function admin.rp_dia(date) from public, anon, authenticated;
revoke all on function admin.rp_barras(jsonb, int) from public, anon, authenticated;
revoke all on function admin.rp_barras_h(jsonb) from public, anon, authenticated;
revoke all on function admin.rp_delta(bigint, bigint) from public, anon, authenticated;
revoke all on function admin.rp_fecha(text) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_datos(uuid, timestamptz) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_ejemplo(timestamptz) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_html(jsonb) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_texto(jsonb) from public, anon, authenticated;
revoke all on function admin.resumen_profesor_enviar(text, jsonb, text) from public, anon, authenticated;
revoke all on function admin.enviar_resumen_profesor_prueba() from public, anon, authenticated;
revoke all on function admin.enviar_resumen_profesores() from public, anon, authenticated;
