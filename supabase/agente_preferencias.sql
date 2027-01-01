-- Cómo le gusta su horario a la persona, para que el agente no lo pregunte cada vez.
-- Lucas, 2027-01-01: «recordar preferencias (días libres, hora de entrada, profes a
-- evitar, horas bloqueadas)».
--
-- REAPLICABLE. Se aplica con
-- `node bin/sql-produccion.js aplicar supabase/agente_preferencias.sql`, después de
-- `agente_mcp.sql`.
--
-- UNA FILA POR CUENTA. FK a auth.users ON DELETE CASCADE: se borra con la cuenta.
-- RLS activo y sin políticas: solo se llega por esta función, con el token del
-- agente. Vale para todos sus agentes y sobrevive a reconectar uno.
--
-- QUÉ GUARDA. Solo las claves de la lista; nada de texto libre más allá de nombres
-- de profes, campus y horas. Vacío borra la fila.
create table if not exists public.agent_preferences (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  datos      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.agent_preferences enable row level security;
revoke all on table public.agent_preferences from public, anon, authenticated;

-- p_datos null: solo lee. Devuelve lo guardado, {} si no hay nada.
create or replace function public.agente_preferencias(p_token text, p_datos jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  select l.user_id into v_user from public.agent_links l where l.token = p_token and l.expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  if p_datos is not null then
    if jsonb_typeof(p_datos) <> 'object' or octet_length(p_datos::text) > 4096
       or exists (select 1 from jsonb_object_keys(p_datos) k where k not in ('diasLibres','desde','hasta','bloqueos','evitarProfes','prioridad','campus','ayudantiasObligatorias')) then
      raise exception 'Propuesta inválida: esas preferencias no se pueden guardar.';
    end if;
    if p_datos = '{}'::jsonb then
      delete from public.agent_preferences where user_id = v_user;
    else
      insert into public.agent_preferences(user_id, datos) values (v_user, p_datos)
      on conflict (user_id) do update set datos = excluded.datos, updated_at = now();
    end if;
    update public.agent_links set last_used_at = now() where token = p_token;
  end if;
  return coalesce((select datos from public.agent_preferences where user_id = v_user), '{}'::jsonb);
end;
$$;

revoke all on function public.agente_preferencias(text, jsonb) from public, authenticated;
grant execute on function public.agente_preferencias(text, jsonb) to anon, authenticated;
