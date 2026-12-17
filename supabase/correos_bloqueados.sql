-- Correos temporales (Mailinator, YOPmail, 10 Minute Mail…) y alias de
-- Proton Pass, SimpleLogin y addy.io no crean cuentas (pedido de Lucas,
-- 2026-12-15). La app avisa antes de mandar el registro; esto lo hace cumplir
-- también para quien llame a la API directo o use una versión vieja de la app.
--
-- Solo frena cuentas NUEVAS y cambios de correo hacia uno bloqueado. Las
-- cuentas que ya existen no se tocan. privaterelay.appleid.com (Entrar con
-- Apple) NO va nunca: bloquearlo rompe ese acceso.
--
-- La lista es la misma de src/data/correos-bloqueados.js (lo exige
-- tests/correos-bloqueados.test.js). Reaplicable.

create or replace function public.es_correo_bloqueado(correo text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(split_part(lower(btrim(correo)), '@', 2) <> '' and exists (
    select 1
    from unnest(array[
      '10minemail.com',
      '10minutemail.co.uk',
      '10minutemail.com',
      '10minutemail.net',
      '1secmail.com',
      '1secmail.net',
      '1secmail.org',
      '20minutemail.com',
      'anonbox.net',
      'armyspy.com',
      'courriel.fr.nf',
      'crazymailing.com',
      'cuvox.de',
      'dayrep.com',
      'discard.email',
      'discardmail.com',
      'discardmail.de',
      'dispostable.com',
      'dropmail.me',
      'einrot.com',
      'email-fake.com',
      'emailfake.com',
      'emailondeck.com',
      'emailtemporanea.net',
      'emltmp.com',
      'esiix.com',
      'fakeinbox.com',
      'fakemail.net',
      'fexbox.org',
      'fexpost.com',
      'fleckens.hu',
      'getairmail.com',
      'getnada.com',
      'grr.la',
      'guerrillamail.biz',
      'guerrillamail.com',
      'guerrillamail.de',
      'guerrillamail.info',
      'guerrillamail.net',
      'guerrillamail.org',
      'guerrillamailblock.com',
      'gustr.com',
      'harakirimail.com',
      'inboxkitten.com',
      'incognitomail.org',
      'jetable.fr.nf',
      'jourrapide.com',
      'laste.ml',
      'mail-temporaire.fr',
      'mail.tm',
      'mailcatch.com',
      'maildrop.cc',
      'mailforspam.com',
      'mailinator.com',
      'mailinator.net',
      'mailinator.org',
      'mailnesia.com',
      'mailpoof.com',
      'mailsac.com',
      'mailto.plus',
      'minimail.gq',
      'mintemail.com',
      'moakt.cc',
      'moakt.com',
      'mohmal.com',
      'moncourrier.fr.nf',
      'monemail.fr.nf',
      'monmail.fr.nf',
      'mytemp.email',
      'nada.email',
      'pokemail.net',
      'rhyta.com',
      'sharklasers.com',
      'spam4.me',
      'spambox.us',
      'spymail.one',
      'superrito.com',
      'teleworm.us',
      'temp-mail.org',
      'tempail.com',
      'tempinbox.com',
      'tempmail.plus',
      'tempmailo.com',
      'temporary-mail.net',
      'tempr.email',
      'throwawaymail.com',
      'tmail.ws',
      'tmpeml.com',
      'tmpmail.net',
      'tmpmail.org',
      'trash-mail.com',
      'trashmail.com',
      'trashmail.de',
      'trashmail.me',
      'trashmail.net',
      'wegwerfemail.de',
      'wegwerfmail.de',
      'wegwerfmail.net',
      'wwjmp.com',
      'xojxe.com',
      'yoggm.com',
      'yopmail.com',
      'yopmail.fr',
      'yopmail.net',
      '8alias.com',
      '8shield.net',
      'addy.io',
      'addymail.com',
      'aleeas.com',
      'anonaddy.com',
      'anonaddy.me',
      'dralias.com',
      'passfwd.com',
      'passinbox.com',
      'passmail.com',
      'passmail.net',
      'silomails.com',
      'simplelogin.co',
      'simplelogin.com',
      'simplelogin.fr',
      'slmail.me',
      'slmails.com'
    ]::text[]) as d(dominio)
    where split_part(lower(btrim(correo)), '@', 2) = d.dominio
       or split_part(lower(btrim(correo)), '@', 2) like '%.' || d.dominio
  ), false);
$$;

revoke all on function public.es_correo_bloqueado(text) from public, anon, authenticated;

-- security definer: el trigger corre como el rol de Auth (supabase_auth_admin),
-- que no tiene permiso sobre es_correo_bloqueado. Sin esto, TODOS los
-- registros fallarían.
create or replace function public.rechazar_correo_bloqueado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null
     and (tg_op = 'INSERT' or new.email is distinct from old.email)
     and public.es_correo_bloqueado(new.email) then
    raise exception 'correo_bloqueado: usa un correo que revises'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.rechazar_correo_bloqueado() from public, anon, authenticated;

drop trigger if exists rechazar_correo_bloqueado on auth.users;
create trigger rechazar_correo_bloqueado
  before insert or update of email on auth.users
  for each row execute function public.rechazar_correo_bloqueado();
