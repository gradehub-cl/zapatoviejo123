-- Un agente puede PROPONER dos cosas más (#1444):
--   clase      un cambio de UNA clase un día (suspendida, otra sala u otra hora);
--              la app lo guarda como «Cambiar solo este día».
--   semestres  semestres ya cerrados con la nota final de cada ramo; la app los
--              revisa en la misma hoja que «Cargar tus semestres anteriores».
-- Aplícalo después de `agente_ausencia_recorreccion.sql` y ANTES de mergear el
-- PR. Es reaplicable. Sin tabla nueva (misma `agent_pauta_proposals`, RLS sin
-- políticas, FK a auth.users ON DELETE CASCADE). Nada toca `user_ramos`: la
-- persona decide en la app. Una app anterior no conoce estos tipos.

alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes','horario','datos','ausencia','recorreccion','clase','semestres'));

create or replace function public.proponer_cambio_clase_agente(
  p_token text,
  p_ramo text,
  p_ramo_key text,
  p_cambio jsonb,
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
  v_hora constant text := '^([01][0-9]|2[0-3]):[0-5][0-9]$';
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
    raise exception 'Propuesta inválida: di de dónde salió el cambio.';
  end if;
  if jsonb_typeof(p_cambio) <> 'object' or octet_length(p_cambio::text) > 1024
     or exists (select 1 from jsonb_object_keys(p_cambio) k where k not in ('fecha','inicio','suspendida','sala','nuevoInicio','nuevoFin'))
     or coalesce(p_cambio->>'fecha','') !~ '^\d{4}-\d{2}-\d{2}$'
     or coalesce(p_cambio->>'inicio','') !~ v_hora
     or (p_cambio ? 'suspendida' and p_cambio->'suspendida' <> 'true'::jsonb)
     or (p_cambio ? 'sala' and (jsonb_typeof(p_cambio->'sala') <> 'string' or length(trim(p_cambio->>'sala')) not between 1 and 100))
     or ((p_cambio ? 'nuevoInicio' or p_cambio ? 'nuevoFin') and (coalesce(p_cambio->>'nuevoInicio','') !~ v_hora
          or coalesce(p_cambio->>'nuevoFin','') !~ v_hora or (p_cambio->>'nuevoFin') <= (p_cambio->>'nuevoInicio')))
     or (p_cambio ? 'suspendida' and (p_cambio ? 'sala' or p_cambio ? 'nuevoInicio'))
     or not (p_cambio ? 'suspendida' or p_cambio ? 'sala' or p_cambio ? 'nuevoInicio') then
    raise exception 'Propuesta inválida: indica la fecha, la hora de la clase y si se suspende, la sala nueva o la hora nueva.';
  end if;

  -- El mismo día y la misma clase: la nueva reemplaza a la pendiente.
  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='clase' and ramo_key=trim(p_ramo_key)
     and evaluaciones->>'fecha'=p_cambio->>'fecha' and evaluaciones->>'inicio'=p_cambio->>'inicio';

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'clase',trim(p_ramo),trim(p_ramo_key),p_cambio,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_cambio_clase_agente(text, text, text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_cambio_clase_agente(text, text, text, jsonb, text) to anon, authenticated;

create or replace function public.proponer_semestres_agente(
  p_token text,
  p_semestres jsonb,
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

  if length(trim(coalesce(p_fuente,''))) not between 1 and 500 then
    raise exception 'Propuesta inválida: di de dónde salieron las notas.';
  end if;
  if jsonb_typeof(p_semestres) <> 'array'
     or jsonb_array_length(p_semestres) not between 1 and 16
     or octet_length(p_semestres::text) > 32768
     or exists (
       select 1 from jsonb_array_elements(p_semestres) s(v)
       where jsonb_typeof(s.v) <> 'object'
          or jsonb_typeof(s.v->'anio') <> 'number' or (s.v->>'anio')::numeric not between 2000 and 2100
          or coalesce(s.v->>'periodo','') not in ('1','2','v')
          or jsonb_typeof(s.v->'ramos') <> 'array' or jsonb_array_length(s.v->'ramos') not between 1 and 15
          or exists (
            select 1 from jsonb_array_elements(s.v->'ramos') r(v)
            where jsonb_typeof(r.v) <> 'object'
               or exists (select 1 from jsonb_object_keys(r.v) k where k not in ('nombre','sigla','creditos','nota'))
               or jsonb_typeof(r.v->'nombre') <> 'string' or length(trim(r.v->>'nombre')) not between 1 and 160
               or jsonb_typeof(r.v->'nota') <> 'number' or (r.v->>'nota')::numeric not between 1 and 7
               or (r.v ? 'sigla' and (jsonb_typeof(r.v->'sigla') <> 'string' or length(r.v->>'sigla') not between 2 and 20))
               or (r.v ? 'creditos' and (jsonb_typeof(r.v->'creditos') <> 'number' or (r.v->>'creditos')::numeric not between 0 and 60))
          )
     ) then
    raise exception 'Propuesta inválida: cada semestre lleva año, periodo (1, 2 o verano) y de 1 a 15 ramos con nombre y nota de 1 a 7.';
  end if;

  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='semestres';

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'semestres','Semestres anteriores','historial',p_semestres,trim(p_fuente))
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.proponer_semestres_agente(text, jsonb, text) from public, authenticated;
grant execute on function public.proponer_semestres_agente(text, jsonb, text) to anon, authenticated;
