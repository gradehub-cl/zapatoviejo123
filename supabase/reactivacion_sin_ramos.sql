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
-- relays de Apple: rebotan si el dominio no está registrado allá, y muchos
-- rebotes pueden suspender la cuenta de Resend (y con ella recuperar clave).
-- Las más antiguas primero.
create or replace function admin.reactivacion_destinatarios(p_campana text, p_limite int)
returns table(user_id uuid, email text)
language sql stable set search_path = '' as $$
  select u.id, u.email::text
    from auth.users u
   where u.email is not null
     and u.email not ilike '%@privaterelay.appleid.com'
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
    || E'Sabe cuánto necesitas antes de cada prueba, ten tus evaluaciones en orden con su fecha y cuánto valen, y mira tu promedio calcularse solo.\n\n'
    || E'Cargar mis ramos: https://gradehub.cl/\n'
    || E'App Store: https://apps.apple.com/cl/app/id6834207639\n'
    || E'Google Play: https://play.google.com/store/apps/details?id=cl.gradehub.app\n\n'
    || E'Si no quieres más correos como este, responde «baja».\n\nGradeHub'
$$;

-- El «flyer» (Lucas 14-12: atractivo y con poco texto, sin hablar de U puntuales):
-- tarjeta oscura con la marca (igual en modo claro y oscuro; Gmail no la invierte),
-- fichas de universidades y 3 funciones con datos de EJEMPLO inventados (nota
-- necesaria, pruebas en orden, promedio), y los botones.
create or replace function admin.reactivacion_html() returns text
language sql immutable set search_path = '' as $fn$
  select $gh$<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>Ya puedes cargar tus ramos en GradeHub</title><style>@media (prefers-color-scheme:dark){.gh-bg{background:#09090b!important}.gh-pie{color:#8b8b94!important}.gh-pie a{color:#8b8b94!important}}@media (max-width:480px){.gh-pad{padding-left:18px!important;padding-right:18px!important}.gh-h1{font-size:32px!important;line-height:36px!important}}</style></head>
<body class="gh-bg" style="margin:0;padding:0;background:#ececef;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Sumamos muchas más universidades e institutos. Ya está la tuya.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="gh-bg" style="background:#ececef;"><tr><td align="center" style="padding:24px 10px 28px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<tr><td style="background:#111113;border:1px solid #26262c;border-radius:24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td class="gh-pad" style="padding:28px 32px 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle;"><img src="https://gradehub.cl/icon-192.png" width="34" height="34" alt="" style="display:block;border:0;border-radius:9px;"></td><td style="vertical-align:middle;padding-left:10px;font-size:17px;font-weight:700;letter-spacing:-0.2px;color:#f4f4f5;">GradeHub</td></tr></table></td></tr>
<tr><td class="gh-pad" style="padding:28px 32px 0;">
 <h1 class="gh-h1" style="margin:0;font-size:38px;line-height:42px;font-weight:800;letter-spacing:-0.9px;color:#f4f4f5;">Ahora sí, carga<br><span style="color:#2dd4bf;">tus ramos.</span></h1>
 <p style="margin:14px 0 0;font-size:16px;line-height:24px;color:#b4b4bc;">Desde que entraste a GradeHub sumamos muchas más universidades e institutos. Ya está la tuya, y la app está en App Store y Google Play.</p>
 <div style="margin-top:18px;"><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#14302c;color:#5eead4;font-size:12px;font-weight:600;">UC</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#241f38;color:#c4b5fd;font-size:12px;font-weight:600;">UChile</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#222227;color:#d4d4d8;font-size:12px;font-weight:600;">USACH</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#14302c;color:#5eead4;font-size:12px;font-weight:600;">UdeC</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#241f38;color:#c4b5fd;font-size:12px;font-weight:600;">UDP</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#222227;color:#d4d4d8;font-size:12px;font-weight:600;">UNAB</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#14302c;color:#5eead4;font-size:12px;font-weight:600;">PUCV</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#241f38;color:#c4b5fd;font-size:12px;font-weight:600;">USM</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#222227;color:#d4d4d8;font-size:12px;font-weight:600;">UAI</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#14302c;color:#5eead4;font-size:12px;font-weight:600;">UAndes</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#241f38;color:#c4b5fd;font-size:12px;font-weight:600;">UDD</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#222227;color:#d4d4d8;font-size:12px;font-weight:600;">UFRO</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#14302c;color:#5eead4;font-size:12px;font-weight:600;">UACh</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#241f38;color:#c4b5fd;font-size:12px;font-weight:600;">Duoc UC</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;background:#222227;color:#d4d4d8;font-size:12px;font-weight:600;">INACAP</span><span style="display:inline-block;margin:0 5px 7px 0;padding:6px 11px;border-radius:999px;border:1px dashed #3a3a42;color:#8b8b94;font-size:12px;font-weight:600;">y muchas más</span></div>
</td></tr>
<tr><td class="gh-pad" style="padding:14px 32px 0;font-size:12px;font-weight:700;letter-spacing:0.8px;color:#8b8b94;">LO QUE HACE POR TI</td></tr>
<tr><td class="gh-pad" style="padding:12px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1c1c21;border:1px solid #2a2a31;border-radius:18px;"><tr><td style="padding:18px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="34" style="vertical-align:top;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:8px;background:#14302c;color:#2dd4bf;font-size:13px;font-weight:800;">1</span></td><td style="vertical-align:top;"><div style="font-size:17px;line-height:22px;font-weight:700;color:#f4f4f5;">Sabe cuánto necesitas</div><div style="margin-top:3px;font-size:14px;line-height:20px;color:#a1a1aa;">Antes de cada prueba, la nota que te falta para aprobar.</div></td></tr></table></td></tr><tr><td style="padding:12px 20px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#d4d4d8;font-variant-numeric:tabular-nums;"><tr><td style="padding:7px 0;border-bottom:1px solid #2a2a31;">Interrogación 1</td><td align="right" style="padding:7px 0;border-bottom:1px solid #2a2a31;color:#8b8b94;">20%</td><td align="right" width="44" style="padding:7px 0;border-bottom:1px solid #2a2a31;font-weight:700;color:#f4f4f5;">4,2</td></tr><tr><td style="padding:7px 0;border-bottom:1px solid #2a2a31;">Interrogación 2</td><td align="right" style="padding:7px 0;border-bottom:1px solid #2a2a31;color:#8b8b94;">20%</td><td align="right" width="44" style="padding:7px 0;border-bottom:1px solid #2a2a31;font-weight:700;color:#f4f4f5;">3,6</td></tr><tr><td style="padding:7px 0;border-bottom:1px solid #2a2a31;">Controles</td><td align="right" style="padding:7px 0;border-bottom:1px solid #2a2a31;color:#8b8b94;">25%</td><td align="right" width="44" style="padding:7px 0;border-bottom:1px solid #2a2a31;font-weight:700;color:#f4f4f5;">4,5</td></tr><tr><td style="padding:7px 0;">Examen</td><td align="right" style="padding:7px 0;color:#8b8b94;">35%</td><td align="right" width="44" style="padding:7px 0;font-weight:700;color:#6c6c74;">—</td></tr></table><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;background:#14302c;border-radius:12px;"><tr><td style="padding:12px 14px;font-size:14px;color:#ccfbf1;">Necesitas en el examen</td><td align="right" style="padding:10px 14px;font-size:28px;font-weight:800;color:#2dd4bf;font-variant-numeric:tabular-nums;">3,7</td></tr></table></td></tr></table></td></tr>
<tr><td class="gh-pad" style="padding:12px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1c1c21;border:1px solid #2a2a31;border-radius:18px;"><tr><td style="padding:18px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="34" style="vertical-align:top;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:8px;background:#241f38;color:#c4b5fd;font-size:13px;font-weight:800;">2</span></td><td style="vertical-align:top;"><div style="font-size:17px;line-height:22px;font-weight:700;color:#f4f4f5;">Tus pruebas, en orden</div><div style="margin-top:3px;font-size:14px;line-height:20px;color:#a1a1aa;">Cada evaluación con su fecha y cuánto vale.</div></td></tr></table></td></tr><tr><td style="padding:12px 20px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="48" style="padding:8px 0;border-bottom:1px solid #2a2a31;vertical-align:middle;"><div style="width:40px;text-align:center;background:#241f38;border-radius:10px;padding:5px 0;"><div style="font-size:10px;font-weight:700;color:#c4b5fd;letter-spacing:.5px;">MAR</div><div style="font-size:17px;font-weight:800;color:#f4f4f5;line-height:20px;">17</div></div></td><td style="padding:8px 0 8px 10px;border-bottom:1px solid #2a2a31;vertical-align:middle;"><div style="font-size:14px;font-weight:600;color:#f4f4f5;">Interrogación 2</div><div style="font-size:12px;color:#8b8b94;margin-top:2px;">Cálculo I · vale 20%</div></td></tr><tr><td width="48" style="padding:8px 0;border-bottom:1px solid #2a2a31;vertical-align:middle;"><div style="width:40px;text-align:center;background:#241f38;border-radius:10px;padding:5px 0;"><div style="font-size:10px;font-weight:700;color:#c4b5fd;letter-spacing:.5px;">JUE</div><div style="font-size:17px;font-weight:800;color:#f4f4f5;line-height:20px;">19</div></div></td><td style="padding:8px 0 8px 10px;border-bottom:1px solid #2a2a31;vertical-align:middle;"><div style="font-size:14px;font-weight:600;color:#f4f4f5;">Control 4</div><div style="font-size:12px;color:#8b8b94;margin-top:2px;">Química General · vale 5%</div></td></tr><tr><td width="48" style="padding:8px 0;vertical-align:middle;"><div style="width:40px;text-align:center;background:#241f38;border-radius:10px;padding:5px 0;"><div style="font-size:10px;font-weight:700;color:#c4b5fd;letter-spacing:.5px;">LUN</div><div style="font-size:17px;font-weight:800;color:#f4f4f5;line-height:20px;">23</div></div></td><td style="padding:8px 0 8px 10px;vertical-align:middle;"><div style="font-size:14px;font-weight:600;color:#f4f4f5;">Examen</div><div style="font-size:12px;color:#8b8b94;margin-top:2px;">Microeconomía · vale 40%</div></td></tr></table></td></tr></table></td></tr>
<tr><td class="gh-pad" style="padding:12px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1c1c21;border:1px solid #2a2a31;border-radius:18px;"><tr><td style="padding:18px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="34" style="vertical-align:top;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:8px;background:#2a2a31;color:#d4d4d8;font-size:13px;font-weight:800;">3</span></td><td style="vertical-align:top;"><div style="font-size:17px;line-height:22px;font-weight:700;color:#f4f4f5;">Tu promedio, solo</div><div style="margin-top:3px;font-size:14px;line-height:20px;color:#a1a1aa;">Se calcula con cada nota que anotas.</div></td></tr></table></td></tr><tr><td style="padding:12px 20px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-size:44px;line-height:46px;font-weight:800;color:#f4f4f5;font-variant-numeric:tabular-nums;letter-spacing:-1px;">5,3</td><td align="right" style="font-size:12px;color:#8b8b94;vertical-align:bottom;">ponderado por créditos</td></tr></table><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;"><tr><td width="96" style="padding:5px 0;font-size:13px;color:#d4d4d8;">Cálculo I</td><td style="padding:5px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="63%" style="height:10px;line-height:10px;font-size:0;background:#a78bfa;border-radius:6px;">&nbsp;</td><td style="font-size:0;">&nbsp;</td></tr></table></td><td width="30" align="right" style="padding:5px 0;font-size:13px;font-weight:700;color:#f4f4f5;font-variant-numeric:tabular-nums;">4,4</td></tr><tr><td width="96" style="padding:5px 0;font-size:13px;color:#d4d4d8;">Química</td><td style="padding:5px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="80%" style="height:10px;line-height:10px;font-size:0;background:#a78bfa;border-radius:6px;">&nbsp;</td><td style="font-size:0;">&nbsp;</td></tr></table></td><td width="30" align="right" style="padding:5px 0;font-size:13px;font-weight:700;color:#f4f4f5;font-variant-numeric:tabular-nums;">5,6</td></tr><tr><td width="96" style="padding:5px 0;font-size:13px;color:#d4d4d8;">Microecon.</td><td style="padding:5px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="84%" style="height:10px;line-height:10px;font-size:0;background:#a78bfa;border-radius:6px;">&nbsp;</td><td style="font-size:0;">&nbsp;</td></tr></table></td><td width="30" align="right" style="padding:5px 0;font-size:13px;font-weight:700;color:#f4f4f5;font-variant-numeric:tabular-nums;">5,9</td></tr><tr><td width="96" style="padding:5px 0;font-size:13px;color:#d4d4d8;">Programación</td><td style="padding:5px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="74%" style="height:10px;line-height:10px;font-size:0;background:#a78bfa;border-radius:6px;">&nbsp;</td><td style="font-size:0;">&nbsp;</td></tr></table></td><td width="30" align="right" style="padding:5px 0;font-size:13px;font-weight:700;color:#f4f4f5;font-variant-numeric:tabular-nums;">5,2</td></tr></table></td></tr></table></td></tr>
<tr><td class="gh-pad" style="padding:26px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#2dd4bf;border-radius:14px;"><a href="https://gradehub.cl/" style="display:block;padding:16px 20px;font-size:17px;font-weight:700;color:#0b2e29;text-decoration:none;">Cargar mis ramos →</a></td></tr></table></td></tr>
<tr><td class="gh-pad" style="padding:12px 32px 30px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
 <td width="50%" style="padding:0 5px 0 0;"><a href="https://apps.apple.com/cl/app/id6834207639" style="display:block;text-align:center;padding:12px 8px;border:1px solid #3a3a42;border-radius:12px;font-size:14px;font-weight:600;color:#f4f4f5;text-decoration:none;">App Store</a></td>
 <td width="50%" style="padding:0 0 0 5px;"><a href="https://play.google.com/store/apps/details?id=cl.gradehub.app" style="display:block;text-align:center;padding:12px 8px;border:1px solid #3a3a42;border-radius:12px;font-size:14px;font-weight:600;color:#f4f4f5;text-decoration:none;">Google Play</a></td>
</tr></table></td></tr>
</table></td></tr>
<tr><td class="gh-pie" align="center" style="padding:18px 20px 0;font-size:12px;line-height:18px;color:#6c6c74;">Tu semestre, más claro.<br>Datos de ejemplo. Si no quieres más correos como este, responde «baja».<br><a href="https://gradehub.cl/" style="color:#6c6c74;">gradehub.cl</a></td></tr>
</table></td></tr></table></body></html>$gh$::text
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

-- El correo tal cual, a los administradores, en una sola petición. No anota nada.
create or replace function admin.enviar_reactivacion_prueba()
returns int language plpgsql set search_path = '' as $$
declare clave text; correos jsonb;
begin
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if clave is null then raise notice 'Falta resend_api_key en Vault.'; return 0; end if;
  select jsonb_agg(admin.reactivacion_correo(u.email)) into correos
    from admin.administradores a join auth.users u on u.id = a.user_id where u.email is not null;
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
revoke all on function admin.enviar_reactivacion_prueba() from public, anon, authenticated;
revoke all on function admin.enviar_reactivacion(int, text) from public, anon, authenticated;
