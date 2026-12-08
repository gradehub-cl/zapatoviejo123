-- Un agente puede PROPONER dos marcas sobre una evaluación (#1444):
--   ausencia      faltó con justificativo (la app muestra a dónde va su peso
--                 según el programa y la persona la declara);
--   recorreccion  la nota está pendiente de mandar a recorregir, con plazo.
-- Aplícalo después de `agente_datos_ramo_propuestas.sql` y ANTES de mergear el
-- PR. Es reaplicable. Sin tabla nueva (misma `agent_pauta_proposals`, RLS sin
-- políticas, FK a auth.users ON DELETE CASCADE). Nada toca `user_ramos`: la
-- persona decide en la app. Una app anterior no conoce estos tipos.

alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes','horario','datos','ausencia','recorreccion'));

create or replace function public.proponer_marca_agente(
  p_token text,
  p_tipo text,
  p_ramo text,
  p_ramo_key text,
  p_marca jsonb,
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

  if p_tipo not in ('ausencia','recorreccion') then raise exception 'Propuesta inválida: tipo desconocido.'; end if;
  if length(trim(coalesce(p_ramo,''))) not between 1 and 160
     or length(trim(coalesce(p_ramo_key,''))) not between 1 and 160 then
    raise exception 'Propuesta inválida: falta el ramo.';
  end if;
  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: di de dónde salió el dato.';
  end if;
  if jsonb_typeof(p_marca) <> 'object' or octet_length(p_marca::text) > 1024
     or jsonb_typeof(p_marca->'evaluacion') <> 'string'
     or length(trim(p_marca->>'evaluacion')) not between 1 and 120
     or exists (select 1 from jsonb_object_keys(p_marca) k where k not in ('evaluacion','casilla','hasta'))
     or (p_marca ? 'casilla' and (jsonb_typeof(p_marca->'casilla') <> 'number'
          or (p_marca->>'casilla')::numeric <> trunc((p_marca->>'casilla')::numeric)
          or (p_marca->>'casilla')::numeric not between 1 and 100))
     or (p_marca ? 'hasta' and (p_tipo <> 'recorreccion' or coalesce(p_marca->>'hasta','') !~ '^\d{4}-\d{2}-\d{2}$')) then
    raise exception 'Propuesta inválida: indica la evaluación, la casilla si tiene varias y, para recorrección, el plazo AAAA-MM-DD.';
  end if;

  -- La misma marca sobre la misma casilla reemplaza a la pendiente anterior.
  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo=p_tipo and ramo_key=trim(p_ramo_key)
     and lower(evaluaciones->>'evaluacion')=lower(trim(p_marca->>'evaluacion'))
     and coalesce(evaluaciones->>'casilla','')=coalesce(p_marca->>'casilla','');

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,p_tipo,trim(p_ramo),trim(p_ramo_key),p_marca,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_marca_agente(text, text, text, text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_marca_agente(text, text, text, text, jsonb, text) to anon, authenticated;
