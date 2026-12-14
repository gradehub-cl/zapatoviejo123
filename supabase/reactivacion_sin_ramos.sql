-- Correo a las cuentas sin ramos (research de marketing 13-12-2026; Lucas
-- aprobó «hagamoslo» el 14-12 y ve el texto antes del primer envío real).
--
-- Por qué: ~400 cuentas del viral del 25-11 nunca cargaron un ramo. En ese
-- momento el onboarding solo ofrecía 5 universidades; hoy están todas las de
-- Chile, más institutos y «Otra institución». Un correo les avisa que ahora sí.
--
-- Cómo: en tandas, para no pasar el tope del plan gratis de Resend (100 al día
-- y 3.000 al mes, compartidos con recuperar clave y los resúmenes semanales).
-- Cada envío queda anotado por campaña: a nadie le llega dos veces el mismo
-- correo. Quien responde «baja» se anota en admin.correo_bajas y no recibe
-- ninguno más de estos.
--
-- APLICAR: correr este archivo (reaplicable). NO programa ningún envío.
--   select admin.reactivacion_pendientes();          -- cuántas faltan
--   select admin.enviar_reactivacion_prueba();       -- el correo a los administradores
-- Cuando Lucas apruebe el texto, programar la tanda diaria (14:00 UTC ≈ 11:00 Chile):
--   select cron.schedule('gradehub-reactivacion', '0 14 * * *', 'select admin.enviar_reactivacion(90)');
-- Y quitarla cuando reactivacion_pendientes() llegue a 0:
--   select cron.unschedule('gradehub-reactivacion');
-- Anotar una baja: insert into admin.correo_bajas(user_id) select id from auth.users where email = '<correo>' on conflict do nothing;
--
-- PRIVACIDAD. Los correos salen de auth.users y no se guardan en otra parte;
-- el registro guarda solo user_id, campaña y fecha. Nunca notas ni nombres.
-- Depende de pg_net, pg_cron (solo para programar) y resend_api_key en Vault
-- (las mismas de resumen_semanal.sql), y de admin.administradores.

create schema if not exists admin;
revoke all on schema admin from public, anon, authenticated;

create table if not exists admin.correo_campana_envios (
  user_id uuid not null references auth.users(id) on delete cascade,
  campana text not null,
  enviado_at timestamptz not null default now(),
  primary key (user_id, campana)
);
alter table admin.correo_campana_envios enable row level security;
revoke all on admin.correo_campana_envios from public, anon, authenticated;

create table if not exists admin.correo_bajas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_at timestamptz not null default now()
);
alter table admin.correo_bajas enable row level security;
revoke all on admin.correo_bajas from public, anon, authenticated;

-- Quiénes reciben: cuenta con correo, creada hace más de 2 días, sin ningún
-- ramo guardado, que no sea demo/excluida, administrador ni profesor, que no
-- pidió baja y a la que aún no le llegó esta campaña. Las más antiguas primero.
create or replace function admin.reactivacion_destinatarios(p_campana text, p_limite int)
returns table(user_id uuid, email text)
language sql stable set search_path = '' as $$
  select u.id, u.email::text
    from auth.users u
    left join public.user_ramos r on r.user_id = u.id
   where u.email is not null
     and u.created_at < now() - interval '2 days'
     and (r.user_id is null or jsonb_typeof(r.data->'ramos') is distinct from 'array' or jsonb_array_length(r.data->'ramos') = 0)
     and not exists (select 1 from admin.cuentas_excluidas_metricas x where x.user_id = u.id)
     and not exists (select 1 from admin.administradores a where a.user_id = u.id)
     and not exists (select 1 from public.tutor_perfiles t where t.user_id = u.id)
     and not exists (select 1 from admin.correo_bajas b where b.user_id = u.id)
     and not exists (select 1 from admin.correo_campana_envios e where e.user_id = u.id and e.campana = p_campana)
   order by u.created_at
   limit greatest(coalesce(p_limite, 0), 0)
$$;

create or replace function admin.reactivacion_pendientes(p_campana text default 'sin_ramos_2026_12')
returns bigint language sql stable set search_path = '' as $$
  select count(*) from admin.reactivacion_destinatarios(p_campana, 100000)
$$;

create or replace function admin.reactivacion_asunto() returns text
language sql immutable set search_path = '' as $$
  select 'Ya puedes cargar tus ramos en GradeHub'
$$;

create or replace function admin.reactivacion_texto() returns text
language sql immutable set search_path = '' as $$
  select E'Hola:\n\n'
    || E'Te creaste una cuenta en GradeHub, pero todavía no tienes ramos cargados. Desde entonces agregamos las universidades e institutos de todo Chile, y la app ya está en App Store y Google Play.\n\n'
    || E'Carga tus ramos: en la UC, la FEN, la UAI, la UAndes y la UDD muchos ya vienen con su programa y sus ponderaciones, y en el resto los armas en un minuto. Con eso ves tu promedio y cuánto necesitas en cada prueba.\n\n'
    || E'Cargar mis ramos: https://gradehub.cl/\n'
    || E'iPhone: https://apps.apple.com/cl/app/id6834207639\n'
    || E'Android: https://play.google.com/store/apps/details?id=cl.gradehub.app\n\n'
    || E'Si no quieres más correos como este, responde «baja».\n\nGradeHub'
$$;

create or replace function admin.reactivacion_html() returns text
language sql immutable set search_path = '' as $$
  select '<!doctype html><html lang="es"><body style="margin:0;padding:0;background:#f4f4f5;">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;"><tr><td align="center" style="padding:24px 12px;">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;font-family:-apple-system,BlinkMacSystemFont,''Segoe UI'',Roboto,Helvetica,Arial,sans-serif;color:#111113;">'
    || '<tr><td style="padding:28px 28px 8px;font-size:15px;line-height:1.5;">'
    || '<p style="margin:0 0 14px;">Hola:</p>'
    || '<p style="margin:0 0 14px;">Te creaste una cuenta en GradeHub, pero todavía no tienes ramos cargados. Desde entonces agregamos las universidades e institutos de todo Chile, y la app ya está en App Store y Google Play.</p>'
    || '<p style="margin:0 0 20px;">Carga tus ramos: en la UC, la FEN, la UAI, la UAndes y la UDD muchos ya vienen con su programa y sus ponderaciones, y en el resto los armas en un minuto. Con eso ves tu promedio y cuánto necesitas en cada prueba.</p>'
    || '<p style="margin:0 0 20px;"><a href="https://gradehub.cl/" style="display:inline-block;background:#111113;color:#ffffff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:10px;">Cargar mis ramos</a></p>'
    || '<p style="margin:0 0 6px;font-size:14px;color:#52525b;">En el celular: <a href="https://apps.apple.com/cl/app/id6834207639" style="color:#0d7a6b;">iPhone</a> · <a href="https://play.google.com/store/apps/details?id=cl.gradehub.app" style="color:#0d7a6b;">Android</a></p>'
    || '</td></tr><tr><td style="padding:16px 28px 26px;font-size:12px;line-height:1.5;color:#6c6c74;">Si no quieres más correos como este, responde «baja».</td></tr>'
    || '</table></td></tr></table></body></html>'
$$;

create or replace function admin.reactivacion_enviar_uno(p_para text, p_clave text)
returns bigint language sql set search_path = '' as $$
  select net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || p_clave, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'GradeHub <hola@gradehub.cl>',
      'to', jsonb_build_array(p_para),
      'reply_to', 'hola@gradehub.cl',
      'headers', jsonb_build_object('List-Unsubscribe', '<mailto:hola@gradehub.cl?subject=baja>'),
      'subject', admin.reactivacion_asunto(),
      'html', admin.reactivacion_html(),
      'text', admin.reactivacion_texto()))
$$;

-- El correo tal cual, a cada administrador. No anota nada.
create or replace function admin.enviar_reactivacion_prueba()
returns int language plpgsql set search_path = '' as $$
declare clave text; correo text; n int := 0;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for correo in select u.email from admin.administradores a join auth.users u on u.id = a.user_id where u.email is not null loop
    perform admin.reactivacion_enviar_uno(correo, clave);
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- Una tanda. Anota cada envío antes de mandarlo: si algo falla a mitad de
-- camino, lo peor es que a alguien no le llegue, nunca que le llegue dos veces.
create or replace function admin.enviar_reactivacion(p_limite int default 90, p_campana text default 'sin_ramos_2026_12')
returns int language plpgsql set search_path = '' as $$
declare clave text; f record; n int := 0;
begin
  if p_limite is null or p_limite < 1 or p_limite > 95 then
    raise exception 'la tanda va de 1 a 95 correos (tope diario del plan gratis de Resend: 100)';
  end if;
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for f in select * from admin.reactivacion_destinatarios(p_campana, p_limite) loop
    insert into admin.correo_campana_envios(user_id, campana) values (f.user_id, p_campana) on conflict do nothing;
    if found then
      perform admin.reactivacion_enviar_uno(f.email, clave);
      n := n + 1;
    end if;
  end loop;
  return n;
end;
$$;

revoke all on function admin.reactivacion_destinatarios(text, int) from public, anon, authenticated;
revoke all on function admin.reactivacion_pendientes(text) from public, anon, authenticated;
revoke all on function admin.reactivacion_asunto() from public, anon, authenticated;
revoke all on function admin.reactivacion_texto() from public, anon, authenticated;
revoke all on function admin.reactivacion_html() from public, anon, authenticated;
revoke all on function admin.reactivacion_enviar_uno(text, text) from public, anon, authenticated;
revoke all on function admin.enviar_reactivacion_prueba() from public, anon, authenticated;
revoke all on function admin.enviar_reactivacion(int, text) from public, anon, authenticated;
