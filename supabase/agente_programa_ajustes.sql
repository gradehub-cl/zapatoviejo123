-- Un agente puede proponer el PROGRAMA completo de un ramo (evaluaciones con
-- sus reglas: mínimos, grupos, eximición, décimas, faltas…) y los AJUSTES de
-- la persona (décimas ganadas y faltas). Aplícalo en el SQL Editor después de
-- `agente_propuestas_gestion.sql` y ANTES de mergear el PR. Es reaplicable.
--
-- Mismo contrato que las otras propuestas: NO toca `user_ramos` al llegar. La
-- propuesta espera pendiente y es la app la que la aplica cuando su dueña la
-- revisa y acepta. Sin tabla nueva: misma `agent_pauta_proposals`, con RLS y
-- sin políticas, y su FK a auth.users ON DELETE CASCADE, así que no cambian
-- el acceso ni el borrado de cuenta.
--
-- Por qué un tipo nuevo y no `pauta` con reglas: una app anterior lee las
-- propuestas `pauta` y aplicaría solo los pesos, sin las reglas. `programa`
-- y `ajustes` no los ve, así que nada se aplica a medias.
--
-- La validación fina de cada regla (nombres que existen, mínimos en escala,
-- pesos de las fórmulas) la hacen el servidor MCP antes de llamar y la app al
-- revisar; acá se comprueba la forma, el tamaño y lo que no puede faltar.

alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes'));

create or replace function public.proponer_programa_agente(
  p_token text,
  p_ramo text,
  p_ramo_key text,
  p_programa jsonb,
  p_fuente text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_evaluaciones jsonb;
  v_reglas jsonb;
  v_total numeric;
  v_id uuid;
begin
  select user_id into v_user
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  if length(trim(coalesce(p_ramo,''))) not between 1 and 160
     or length(trim(coalesce(p_ramo_key,''))) not between 1 and 160 then
    raise exception 'Propuesta inválida: falta el ramo al que pertenece el programa.';
  end if;
  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: explica de qué documento o sección salió el programa.';
  end if;
  if jsonb_typeof(p_programa) <> 'object' or octet_length(p_programa::text) > 65536 then
    raise exception 'Propuesta inválida: el programa es un objeto con «evaluaciones» y «reglas», de hasta 64 KB.';
  end if;

  v_evaluaciones := p_programa->'evaluaciones';
  v_reglas := coalesce(p_programa->'reglas', '{}'::jsonb);
  if jsonb_typeof(v_reglas) <> 'object' then
    raise exception 'Propuesta inválida: «reglas» es un objeto.';
  end if;
  if jsonb_typeof(v_evaluaciones) <> 'array' or jsonb_array_length(v_evaluaciones) not between 1 and 30 then
    raise exception 'Propuesta inválida: entrega entre 1 y 30 evaluaciones.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_evaluaciones) as e(valor)
    where jsonb_typeof(e.valor) <> 'object'
       or jsonb_typeof(e.valor->'nombre') <> 'string'
       or length(trim(e.valor->>'nombre')) not between 1 and 120
       or jsonb_typeof(e.valor->'peso') <> 'number'
       or (e.valor->>'peso')::numeric <= 0
       or (e.valor->>'peso')::numeric > 100
       or (e.valor ? 'casillas' and (
         jsonb_typeof(e.valor->'casillas') <> 'number'
         or (e.valor->>'casillas')::numeric <> trunc((e.valor->>'casillas')::numeric)
         or (e.valor->>'casillas')::numeric not between 2 and 100
       ))
       or (e.valor ? 'minimo' and (
         jsonb_typeof(e.valor->'minimo') <> 'number'
         or (e.valor->>'minimo')::numeric not between 1 and 7
       ))
  ) then
    raise exception 'Propuesta inválida: cada evaluación necesita un nombre y un peso entre 0 y 100; las casillas son un entero entre 2 y 100 y el mínimo una nota de 1 a 7.';
  end if;
  if exists (
    select 1 from (
      select translate(lower(trim(e.valor->>'nombre')),'áéíóúüñ','aeiouun') as nombre
      from jsonb_array_elements(v_evaluaciones) as e(valor)
    ) nombres group by nombre having count(*) > 1
  ) then
    raise exception 'Propuesta inválida: no repitas una evaluación con el mismo nombre.';
  end if;
  select coalesce(sum((e.valor->>'peso')::numeric),0) into v_total
    from jsonb_array_elements(v_evaluaciones) as e(valor);
  if abs(v_total-100) >= 0.05 then
    raise exception 'Propuesta inválida: los pesos suman %; deben sumar 100.', v_total;
  end if;

  -- Solo viajan las dos claves conocidas: nada más que el agente haya puesto
  -- en el objeto, y ninguna nota de la cuenta.
  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'programa',trim(p_ramo),trim(p_ramo_key),
         jsonb_build_object('evaluaciones',v_evaluaciones,'reglas',v_reglas),trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

-- Décimas ganadas y faltas. Una pendiente por ramo: la nueva reemplaza a la
-- anterior, como notas y fechas.
create or replace function public.proponer_ajustes_agente(
  p_token text,
  p_ramo text,
  p_ramo_key text,
  p_ajustes jsonb,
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
    raise exception 'Propuesta inválida: falta el ramo de los ajustes.';
  end if;
  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: di de dónde salió el dato.';
  end if;
  if jsonb_typeof(p_ajustes) <> 'object' or octet_length(p_ajustes::text) > 4096
     or not (p_ajustes ? 'decimas' or p_ajustes ? 'faltas') then
    raise exception 'Propuesta inválida: propón al menos décimas o faltas.';
  end if;
  if p_ajustes ? 'faltas' and (
       jsonb_typeof(p_ajustes->'faltas') <> 'number'
       or (p_ajustes->>'faltas')::numeric <> trunc((p_ajustes->>'faltas')::numeric)
       or (p_ajustes->>'faltas')::numeric not between 0 and 60) then
    raise exception 'Propuesta inválida: «faltas» es un entero de 0 a 60.';
  end if;
  if p_ajustes ? 'decimas' and (
       jsonb_typeof(p_ajustes->'decimas') <> 'array'
       or jsonb_array_length(p_ajustes->'decimas') not between 1 and 6
       or exists (
         select 1 from jsonb_array_elements(p_ajustes->'decimas') as d(valor)
         where jsonb_typeof(d.valor) <> 'object'
            or jsonb_typeof(d.valor->'id') <> 'string'
            or (d.valor->>'id') !~ '^[a-z0-9_-]{1,32}$'
            or jsonb_typeof(d.valor->'cantidad') <> 'number'
            or (d.valor->>'cantidad')::numeric <> trunc((d.valor->>'cantidad')::numeric)
            or (d.valor->>'cantidad')::numeric not between 0 and 60
       )) then
    raise exception 'Propuesta inválida: cada fila de décimas lleva el id de su regla y una cantidad entera de 0 a 60.';
  end if;

  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='ajustes' and ramo_key=trim(p_ramo_key);

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'ajustes',trim(p_ramo),trim(p_ramo_key),p_ajustes,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_programa_agente(text, text, text, jsonb, text) from public, authenticated;
revoke all on function public.proponer_ajustes_agente(text, text, text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_programa_agente(text, text, text, jsonb, text) to anon, authenticated;
grant execute on function public.proponer_ajustes_agente(text, text, text, jsonb, text) to anon, authenticated;
