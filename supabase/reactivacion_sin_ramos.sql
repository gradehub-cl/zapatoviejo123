-- Correo a las cuentas sin ramos (research de marketing 13-12-2026; Lucas
-- aprobó «hagamoslo» el 14-12 y ve el texto antes del primer envío real).
--
-- Por qué: ~400 cuentas del viral del 25-11 nunca cargaron un ramo. En ese
-- momento el onboarding solo ofrecía 5 universidades; hoy están todas las de
-- Chile, más institutos y «Otra institución». Un correo les avisa que ahora sí.
--
-- Cómo: en tandas, para no pasar el tope del plan gratis de Resend (100 al día
-- y 3.000 al mes, compartidos con recuperar clave y los resúmenes semanales,
-- que salen domingo y lunes: por eso las tandas van de martes a sábado y de 70).
-- Cada tanda es UNA petición a /emails/batch (Resend limita las peticiones por
-- segundo; 70 sueltas saldrían juntas al cerrar la transacción y la mayoría
-- volvería con 429). Cada envío queda anotado por campaña con el id de esa
-- petición: a nadie le llega dos veces el mismo correo. Una hora después,
-- reactivacion_revisar() mira la respuesta (pg_net la guarda ~6 horas) y, si
-- no fue 2xx, borra esas anotaciones para que la tanda se reintente al otro
-- día. Quien responde «baja» se anota en admin.correo_bajas.
--
-- APLICAR: correr este archivo (reaplicable). NO programa ningún envío.
--   select admin.reactivacion_pendientes();          -- cuántas faltan
--   select admin.enviar_reactivacion_prueba();       -- el correo a los administradores
--   select admin.enviar_reactivacion_prueba('otro@correo');  -- y además a ese correo
-- Cuando Lucas apruebe el texto, programar la tanda (14:00 UTC ≈ 11:00 Chile) y
-- su revisión una hora después, de martes a sábado:
--   select cron.schedule('gradehub-reactivacion', '0 14 * * 2-6', 'select admin.enviar_reactivacion(70)');
--   select cron.schedule('gradehub-reactivacion-revisar', '0 15 * * 2-6', 'select admin.reactivacion_revisar()');
-- Y quitarlas cuando reactivacion_pendientes() llegue a 0:
--   select cron.unschedule('gradehub-reactivacion'); select cron.unschedule('gradehub-reactivacion-revisar');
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
  request_id bigint,
  primary key (user_id, campana)
);
alter table admin.correo_campana_envios add column if not exists request_id bigint;
alter table admin.correo_campana_envios enable row level security;
revoke all on admin.correo_campana_envios from public, anon, authenticated;

create table if not exists admin.correo_bajas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_at timestamptz not null default now()
);
alter table admin.correo_bajas enable row level security;
revoke all on admin.correo_bajas from public, anon, authenticated;

-- Quiénes reciben: cuenta con correo, creada hace más de 2 días, sin ramos
-- este semestre ni en semestres anteriores (historial), que no sea demo/
-- excluida, administrador ni profesor (con o sin perfil), anónima, borrada ni
-- bloqueada, que no pidió baja y a la que aún no le llegó esta campaña. Sin
-- correos mal formados ni de dominios de prueba (Resend rechaza la tanda
-- completa), ni relays de Apple: rebotan si el dominio no está registrado allá, y muchos
-- rebotes pueden suspender la cuenta de Resend (y con ella recuperar clave).
-- Las más antiguas primero.
create or replace function admin.reactivacion_destinatarios(p_campana text, p_limite int)
returns table(user_id uuid, email text)
language sql stable set search_path = '' as $$
  select u.id, u.email::text
    from auth.users u
   where u.email is not null
     and u.email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'
     and u.email not ilike '%@privaterelay.appleid.com'
     -- Dominios de prueba: Resend rechaza la tanda ENTERA si trae uno (422,
     -- pasó del 16 al 22-12 con cuentas @example.com y no salió ningún correo).
     and split_part(lower(u.email), '@', 2) not in ('example.com', 'example.org', 'example.net')
     and split_part(lower(u.email), '@', 2) !~ '(^|\.)(test|example|invalid|localhost|local)$'
     and u.created_at < now() - interval '2 days'
     and coalesce((to_jsonb(u)->>'is_anonymous')::boolean, false) = false
     and to_jsonb(u)->>'deleted_at' is null
     and to_jsonb(u)->>'banned_until' is null
     and not exists (
       select 1 from public.user_ramos r
        where r.user_id = u.id
          and (case when jsonb_typeof(r.data->'ramos') = 'array' then jsonb_array_length(r.data->'ramos') else 0 end > 0
            or case when jsonb_typeof(r.data->'historial') = 'array' then jsonb_array_length(r.data->'historial') else 0 end > 0
            or coalesce(r.data->>'tipoCuenta', '') = 'profesor'))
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
  select E'Ahora sí, carga tus ramos.\n\n'
    || E'Desde que entraste a GradeHub sumamos muchas más universidades e institutos. Ya está la tuya, y la app está en App Store y Google Play.\n\n'
    || E'Sabe cuánto necesitas para aprobar, ten tu agenda con cada evaluación por fecha y por cuánto pesa, coordina horarios y turnos con tus amigos, y mira tu promedio semana a semana.\n\n'
    || E'Cargar mis ramos: https://gradehub.cl/\n'
    || E'App Store: https://apps.apple.com/cl/app/id6834207639\n'
    || E'Google Play: https://play.google.com/store/apps/details?id=cl.gradehub.app\n\n'
    || E'Si no quieres más correos como este, responde «baja».\n\nGradeHub'
$$;

-- El «flyer» (Lucas 14-12): cuánto necesitas, agenda, amigos y estadísticas.
-- Gmail en iPhone invierte los colores en modo oscuro, también los de un correo
-- que ya es oscuro (le llegó claro). Por eso todo lo que se ve va en imágenes de
-- gradehub.cl/correo/ (no se invierten), con el texto en el alt, y el fondo es una
-- imagen oscura además del color. El pie usa mix-blend-mode, que Gmail respeta.
create or replace function admin.reactivacion_html() returns text
language sql immutable set search_path = '' as $fn$
  select $gh$<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Ya puedes cargar tus ramos en GradeHub</title><style>:root{color-scheme:dark}u + .body .gm-s{background:#000;mix-blend-mode:screen}u + .body .gm-d{background:#000;mix-blend-mode:difference}</style></head><body class="body" bgcolor="#0b0b0d" style="margin:0;padding:0;background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);-webkit-text-size-adjust:100%;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">Sumamos muchas más universidades e institutos. Ya está la tuya.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0b0d" style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><tr><td align="center" style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);padding:12px 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><a href="https://gradehub.cl/" style="text-decoration:none;color:#f4f4f5;"><img src="https://gradehub.cl/correo/gh-correo-hero.jpg" width="560" alt="Ahora sí, carga tus ramos. Desde que entraste a GradeHub sumamos muchas más universidades e institutos. Ya está la tuya, y la app está en App Store y Google Play." style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></a></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><img src="https://gradehub.cl/correo/gh-correo-f1.jpg" width="560" alt="01. Sabe cuánto necesitas: anota tus notas y ve al tiro cuánto te falta para aprobar." style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><img src="https://gradehub.cl/correo/gh-correo-f2.jpg" width="560" alt="02. Que ninguna prueba te pille: tu agenda con cada evaluación por fecha y por cuánto pesa." style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><img src="https://gradehub.cl/correo/gh-correo-f3.jpg" width="560" alt="03. Coordina con tus amigos: cuándo están libres a la vez, qué ramos comparten y con quién hacer turno." style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><img src="https://gradehub.cl/correo/gh-correo-f4.jpg" width="560" alt="04. Mira cómo vas: tu promedio semana a semana y qué ramo lo mueve más." style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);"><a href="https://gradehub.cl/" style="text-decoration:none;color:#f4f4f5;"><img src="https://gradehub.cl/correo/gh-correo-cta.jpg" width="560" alt="Cargar mis ramos →" style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></a></td></tr><tr><td style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);padding:0 5.7%;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="50%" style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);padding-right:1.8%;"><a href="https://apps.apple.com/cl/app/id6834207639" style="text-decoration:none;color:#f4f4f5;"><img src="https://gradehub.cl/correo/gh-correo-ios.jpg" width="238" alt="App Store" style="display:block;width:100%;max-width:238px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></a></td><td width="50%" style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);padding-left:1.8%;"><a href="https://play.google.com/store/apps/details?id=cl.gradehub.app" style="text-decoration:none;color:#f4f4f5;"><img src="https://gradehub.cl/correo/gh-correo-and.jpg" width="238" alt="Google Play" style="display:block;width:100%;max-width:238px;height:auto;border:0;outline:none;text-decoration:none;color:#f4f4f5;font-size:16px;font-weight:700;background:#0b0b0d;"></a></td></tr></table></td></tr><tr><td align="center" style="background-color:#0b0b0d;background-image:url(https://gradehub.cl/correo/gh-correo-fondo.png);padding:26px 24px 30px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:18px;color:#8b8b94;"><div class="gm-s"><div class="gm-d">Tu semestre, más claro.<br>Pantallas con datos de ejemplo. Si no quieres más correos como este, responde «baja».<br><a href="https://gradehub.cl/" style="color:#8b8b94;">gradehub.cl</a></div></div></td></tr></table></td></tr></table></body></html>$gh$::text
$fn$;

-- Un correo de la campaña, como objeto de Resend (sirve suelto o en /emails/batch).
create or replace function admin.reactivacion_correo(p_para text)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'from', 'GradeHub <hola@gradehub.cl>',
    'to', jsonb_build_array(p_para),
    'reply_to', 'hola@gradehub.cl',
    'headers', jsonb_build_object('List-Unsubscribe', '<mailto:hola@gradehub.cl?subject=baja>'),
    'subject', admin.reactivacion_asunto(),
    'html', admin.reactivacion_html(),
    'text', admin.reactivacion_texto())
$$;

create or replace function admin.reactivacion_post_batch(p_correos jsonb, p_clave text)
returns bigint language sql set search_path = '' as $$
  select net.http_post(
    url := 'https://api.resend.com/emails/batch',
    headers := jsonb_build_object('Authorization', 'Bearer ' || p_clave, 'Content-Type', 'application/json'),
    body := p_correos)
$$;

-- El correo tal cual, a los administradores (y a p_extra, si se da: por ejemplo
-- un correo personal para ver cómo llega). Una sola petición. No anota nada.
drop function if exists admin.enviar_reactivacion_prueba();
create or replace function admin.enviar_reactivacion_prueba(p_extra text default null)
returns int language plpgsql set search_path = '' as $$
declare clave text; correos jsonb;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  select jsonb_agg(admin.reactivacion_correo(x.email)) into correos from (
    select u.email::text as email from admin.administradores a join auth.users u on u.id = a.user_id where u.email is not null
    union
    select nullif(trim(p_extra), '')) x
   where x.email is not null;
  if correos is null then return 0; end if;
  perform admin.reactivacion_post_batch(correos, clave);
  return jsonb_array_length(correos);
end;
$$;

-- Una tanda en una sola petición. Anota cada envío antes de mandarlo, con el
-- id de la petición: si algo falla, lo peor es que a alguien no le llegue (y
-- reactivacion_revisar lo devuelve a la fila), nunca que le llegue dos veces.
create or replace function admin.enviar_reactivacion(p_limite int default 70, p_campana text default 'sin_ramos_2026_12')
returns int language plpgsql set search_path = '' as $$
declare clave text; f record; correos jsonb := '[]'::jsonb; ids uuid[] := '{}'; req bigint;
begin
  if p_limite is null or p_limite < 1 or p_limite > 80 then
    raise exception 'la tanda va de 1 a 80 correos (tope diario del plan gratis de Resend: 100, compartido)';
  end if;
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  for f in select * from admin.reactivacion_destinatarios(p_campana, p_limite) loop
    insert into admin.correo_campana_envios(user_id, campana) values (f.user_id, p_campana) on conflict do nothing;
    if found then
      correos := correos || jsonb_build_array(admin.reactivacion_correo(f.email));
      ids := ids || f.user_id;
    end if;
  end loop;
  if jsonb_array_length(correos) = 0 then return 0; end if;
  req := admin.reactivacion_post_batch(correos, clave);
  update admin.correo_campana_envios set request_id = req where campana = p_campana and user_id = any(ids);
  return jsonb_array_length(correos);
end;
$$;

-- Una hora después de cada tanda: si Resend no respondió 2xx, esas personas
-- vuelven a la fila. Sin respuesta todavía (pg_net no terminó), no se toca.
create or replace function admin.reactivacion_revisar(p_campana text default 'sin_ramos_2026_12')
returns int language plpgsql set search_path = '' as $$
declare n int;
begin
  delete from admin.correo_campana_envios e
   using net._http_response r
   where e.campana = p_campana and e.request_id = r.id
     and (r.status_code is null or r.status_code not between 200 and 299);
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function admin.reactivacion_destinatarios(text, int) from public, anon, authenticated;
revoke all on function admin.reactivacion_pendientes(text) from public, anon, authenticated;
revoke all on function admin.reactivacion_asunto() from public, anon, authenticated;
revoke all on function admin.reactivacion_texto() from public, anon, authenticated;
revoke all on function admin.reactivacion_html() from public, anon, authenticated;
revoke all on function admin.reactivacion_correo(text) from public, anon, authenticated;
revoke all on function admin.reactivacion_post_batch(jsonb, text) from public, anon, authenticated;
revoke all on function admin.reactivacion_revisar(text) from public, anon, authenticated;
revoke all on function admin.enviar_reactivacion_prueba(text) from public, anon, authenticated;
revoke all on function admin.enviar_reactivacion(int, text) from public, anon, authenticated;
