-- Un agente puede PROPONER el horario de clases de un ramo (#1444). Aplícalo
-- después de `agente_programa_ajustes.sql` y ANTES de mergear el PR. Es
-- reaplicable.
--
-- Mismo contrato que las otras propuestas: NO toca `user_ramos` al llegar. La
-- persona la revisa en la app (puede corregir bloques) y solo ahí se guarda.
-- Sin tabla nueva: misma `agent_pauta_proposals`, con RLS sin políticas y FK a
-- auth.users ON DELETE CASCADE, así que no cambian el acceso ni el borrado.
--
-- Tipo nuevo `horario`: una app anterior no lo conoce y no lo muestra, así que
-- nada se aplica a medias. Una pendiente por ramo: la nueva reemplaza a la
-- anterior, como notas, fechas y ajustes.

alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes','horario'));

create or replace function public.proponer_horario_agente(
  p_token text,
  p_ramo text,
  p_ramo_key text,
  p_bloques jsonb,
  p_fuente text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_id uuid;
begin
  select user_id into v_user
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  if length(trim(coalesce(p_ramo,''))) not between 1 and 160
     or length(trim(coalesce(p_ramo_key,''))) not between 1 and 160 then
    raise exception 'Propuesta inválida: falta el ramo del horario.';
  end if;
  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: di de dónde salió el horario.';
  end if;
  if jsonb_typeof(p_bloques) <> 'array'
     or jsonb_array_length(p_bloques) not between 1 and 14
     or octet_length(p_bloques::text) > 8192 then
    raise exception 'Propuesta inválida: entrega entre 1 y 14 bloques.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_bloques) as b(valor)
    where jsonb_typeof(b.valor) <> 'object'
       or jsonb_typeof(b.valor->'dias') <> 'array'
       or jsonb_array_length(b.valor->'dias') not between 1 and 7
       or exists (select 1 from jsonb_array_elements(b.valor->'dias') d(dia)
                   where jsonb_typeof(d.dia) <> 'string' or (d.dia #>> '{}') not in ('L','M','W','J','V','S','D'))
       or coalesce(b.valor->>'inicio','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or coalesce(b.valor->>'fin','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or (b.valor->>'fin') <= (b.valor->>'inicio')
       or (b.valor ? 'sala' and (jsonb_typeof(b.valor->'sala') <> 'string' or length(b.valor->>'sala') > 100))
       or (b.valor ? 'tipo' and (jsonb_typeof(b.valor->'tipo') <> 'string' or length(b.valor->>'tipo') > 60))
  ) then
    raise exception 'Propuesta inválida: cada bloque lleva días (L, M, W, J, V, S, D), inicio y fin HH:MM con el fin después del inicio, y sala o tipo cortos.';
  end if;

  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='horario' and ramo_key=trim(p_ramo_key);

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'horario',trim(p_ramo),trim(p_ramo_key),p_bloques,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_horario_agente(text, text, text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_horario_agente(text, text, text, jsonb, text) to anon, authenticated;
