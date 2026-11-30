-- Amigos: «Voy» / «No puedo» en una sala anotada del grupo (Lucas, 2026-11-30).
--
-- APLÍCALO DESPUÉS de amigos_calendario.sql. Se puede correr dos veces. Sin
-- pgcrypto. Si no está aplicado, la app no muestra los botones (la llamada
-- falla y se ignora), así que el orden con el merge no rompe nada.
--
-- QUÉ ES: en «Lo próximo» de un grupo, cada uno dice si va a la sala que anotó
-- alguien. Todos ven quiénes van. Tocar otra vez lo mismo lo quita.
--
-- PRIVACIDAD
--   - Lo ven solo los miembros del grupo de la reserva, de la misma U y sin
--     bloqueo con quien mira (las mismas reglas que grupo_calendario).
--   - Solo se guarda reserva, persona y sí/no. Nada de notas ni ubicación.
--
-- ACCESO Y BORRADO (reabre la auditoría, AGENTS.md)
--   - amigos_grupo_asistencia: RLS, sin políticas ni permisos; solo por funciones.
--   - reserva_id → amigos_grupo_reservas ON DELETE CASCADE (borrar la sala o
--     salir del grupo de quien la anotó se lleva las respuestas).
--   - user_id → auth.users ON DELETE CASCADE (borrar la cuenta se las lleva).
--   - Salir del grupo se lleva tus respuestas a sus salas (trigger).
begin;

create table if not exists public.amigos_grupo_asistencia (
  reserva_id uuid not null references public.amigos_grupo_reservas(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  va         boolean not null,
  updated_at timestamptz not null default now(),
  primary key (reserva_id, user_id)
);
create index if not exists amigos_grupo_asistencia_user_idx on public.amigos_grupo_asistencia (user_id);
alter table public.amigos_grupo_asistencia enable row level security;
revoke all on public.amigos_grupo_asistencia from public, anon, authenticated;

create or replace function public.amigos_asistencia_al_salir()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.amigos_grupo_asistencia a
   using public.amigos_grupo_reservas r
   where a.reserva_id = r.id and r.grupo_id = old.grupo_id and a.user_id = old.user_id;
  return null;
end;
$$;
revoke all on function public.amigos_asistencia_al_salir() from public, anon, authenticated;
drop trigger if exists amigos_asistencia_al_salir on public.amigos_grupo_miembros;
create trigger amigos_asistencia_al_salir after delete on public.amigos_grupo_miembros
  for each row execute function public.amigos_asistencia_al_salir();

-- p_va: true = voy, false = no puedo, null = quitar mi respuesta.
create or replace function public.marcar_asistencia_reserva(p_reserva uuid, p_va boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion(); g uuid; autor uuid; f date; fin time;
        hoy date := (now() at time zone 'America/Santiago')::date;
        ahora time := (now() at time zone 'America/Santiago')::time;
begin
  select r.grupo_id, r.user_id, r.fecha, r.fin into g, autor, f, fin from public.amigos_grupo_reservas r where r.id = p_reserva;
  if g is null or not public.amigos_es_miembro(g, uid)
     or (autor <> uid and (not public.amigos_misma_u(uid, autor) or public.amigos_hay_bloqueo(uid, autor))) then
    raise exception 'esa sala ya no está';
  end if;
  if f < hoy or (f = hoy and fin <= ahora) then raise exception 'esa sala ya pasó'; end if;
  if p_va is null then
    delete from public.amigos_grupo_asistencia where reserva_id = p_reserva and user_id = uid;
  else
    insert into public.amigos_grupo_asistencia(reserva_id, user_id, va) values (p_reserva, uid, p_va)
    on conflict (reserva_id, user_id) do update set va = excluded.va, updated_at = now();
  end if;
  return true;
end;
$$;

-- Quién respondió en las salas por venir del grupo.
create or replace function public.grupo_asistencia(p_grupo uuid)
returns table(reserva uuid, username text, nombre text, yo boolean, va boolean)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
        hoy date := (now() at time zone 'America/Santiago')::date;
begin
  if not public.amigos_es_miembro(p_grupo, uid) then raise exception 'no estás en ese grupo'; end if;
  return query
  select a.reserva_id, u.username, p.nombre, a.user_id = uid, a.va
    from public.amigos_grupo_asistencia a
    join public.amigos_grupo_reservas r on r.id = a.reserva_id
    join public.usernames u on u.user_id = a.user_id
    left join public.profiles p on p.id = a.user_id
   where r.grupo_id = p_grupo and r.fecha >= hoy
     and public.amigos_es_miembro(p_grupo, a.user_id)
     and (r.user_id = uid or (public.amigos_misma_u(uid, r.user_id) and not public.amigos_hay_bloqueo(uid, r.user_id)))
     and (a.user_id = uid or (public.amigos_misma_u(uid, a.user_id) and not public.amigos_hay_bloqueo(uid, a.user_id)))
   order by a.updated_at;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['marcar_asistencia_reserva(uuid, boolean)', 'grupo_asistencia(uuid)']
  loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

commit;
