-- Un agente puede PROPONER datos de un ramo que ya existe: sección, créditos y
-- la nota final que publicó la universidad (#1444). Aplícalo después de
-- `agente_horario_propuestas.sql` y ANTES de mergear el PR. Es reaplicable.
--
-- Mismo contrato que las otras propuestas: NO toca `user_ramos` al llegar; la
-- persona la acepta en la app. Sin tabla nueva (misma `agent_pauta_proposals`,
-- RLS sin políticas, FK a auth.users ON DELETE CASCADE). Tipo nuevo `datos`:
-- una app anterior no lo muestra. Una pendiente por ramo.

alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes','horario','datos'));

create or replace function public.proponer_datos_ramo_agente(
  p_token text,
  p_ramo text,
  p_ramo_key text,
  p_datos jsonb,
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
    raise exception 'Propuesta inválida: falta el ramo.';
  end if;
  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: di de dónde salió el dato.';
  end if;
  if jsonb_typeof(p_datos) <> 'object' or octet_length(p_datos::text) > 1024
     or not (p_datos ? 'seccion' or p_datos ? 'creditos' or p_datos ? 'notaFinal')
     or exists (select 1 from jsonb_object_keys(p_datos) k where k not in ('seccion','creditos','notaFinal')) then
    raise exception 'Propuesta inválida: propón sección, créditos o nota final.';
  end if;
  if p_datos ? 'seccion' and (jsonb_typeof(p_datos->'seccion') <> 'number'
       or (p_datos->>'seccion')::numeric <> trunc((p_datos->>'seccion')::numeric)
       or (p_datos->>'seccion')::numeric not between 1 and 999) then
    raise exception 'Propuesta inválida: la sección es un entero de 1 a 999.';
  end if;
  if p_datos ? 'creditos' and (jsonb_typeof(p_datos->'creditos') <> 'number'
       or (p_datos->>'creditos')::numeric <> trunc((p_datos->>'creditos')::numeric)
       or (p_datos->>'creditos')::numeric not between 1 and 60) then
    raise exception 'Propuesta inválida: los créditos son un entero de 1 a 60.';
  end if;
  if p_datos ? 'notaFinal' and (jsonb_typeof(p_datos->'notaFinal') <> 'number'
       or (p_datos->>'notaFinal')::numeric not between 1 and 7) then
    raise exception 'Propuesta inválida: la nota final va de 1,0 a 7,0.';
  end if;

  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='datos' and ramo_key=trim(p_ramo_key);

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'datos',trim(p_ramo),trim(p_ramo_key),p_datos,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_datos_ramo_agente(text, text, text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_datos_ramo_agente(text, text, text, jsonb, text) to anon, authenticated;
