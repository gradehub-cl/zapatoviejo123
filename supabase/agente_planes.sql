-- El agente puede GUARDAR o EDITAR un plan de horario (Plan A a D). Lucas,
-- 2027-01-01: «que el agente pueda editar y guardar horarios».
--
-- REAPLICABLE. Se aplica con
-- `node bin/sql-produccion.js aplicar supabase/agente_planes.sql`, después de
-- `agente_clase_semestres.sql`.
--
-- QUÉ HACE. Suma el tipo `plan` a `agent_pauta_proposals` y una función que lo
-- deja pendiente. No toca `user_ramos`: la app lo guarda al abrirse, con aviso y
-- «Deshacer», y ahí mismo revisa que el plan no haya cambiado. Así no choca con
-- la sincronización. Una app anterior no conoce el tipo y no lo muestra.
--
-- QUÉ NO CAMBIA. Sin tabla nueva: misma RLS sin políticas y misma FK a auth.users
-- ON DELETE CASCADE. Retirar y listar son las funciones de siempre.
alter table public.agent_pauta_proposals drop constraint if exists agent_pauta_proposals_tipo_chk;
alter table public.agent_pauta_proposals
  add constraint agent_pauta_proposals_tipo_chk check (tipo in ('pauta','notas','fechas','ramos','programa','ajustes','horario','datos','ausencia','recorreccion','clase','semestres','plan'));

create or replace function public.guardar_plan_agente(p_token text, p_cambio jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_id uuid;
  v_plan jsonb := p_cambio->'plan';
begin
  select user_id into v_user
    from public.agent_links
   where token = p_token and expires_at > now();
  if v_user is null then raise exception 'La conexión ya no es válida. Vuelve a vincular el agente.'; end if;

  -- Cada condición en orden: jsonb_array_length falla si no es una lista.
  if jsonb_typeof(p_cambio) is distinct from 'object' or octet_length(p_cambio::text) > 24576
     or exists (select 1 from jsonb_object_keys(p_cambio) k where k not in ('plan','base','renombra'))
     or jsonb_typeof(v_plan) is distinct from 'object' then
    raise exception 'Propuesta inválida: falta el plan.';
  end if;
  if coalesce(v_plan->>'id','') !~ '^[A-Za-z0-9_-]{1,64}$'
     or length(trim(coalesce(v_plan->>'nombre',''))) not between 1 and 60
     or coalesce(v_plan->>'periodo','') !~ '^\d{4}-[12v]$'
     or jsonb_typeof(v_plan->'ramos') is distinct from 'array'
     or jsonb_typeof(v_plan->'bloques') is distinct from 'array' then
    raise exception 'Propuesta inválida: el plan no tiene la forma esperada.';
  end if;
  if jsonb_array_length(v_plan->'ramos') not between 1 and 8 or jsonb_array_length(v_plan->'bloques') not between 1 and 120 then
    raise exception 'Propuesta inválida: un plan lleva entre 1 y 8 ramos con horario.';
  end if;

  -- El mismo plan: lo nuevo reemplaza a lo que seguía pendiente.
  update public.agent_pauta_proposals
     set status='descartada', resolved_at=now()
   where user_id=v_user and status='pendiente' and tipo='plan' and ramo_key=v_plan->>'id';
  if (select count(*) from public.agent_pauta_proposals where user_id=v_user and status='pendiente' and tipo='plan') >= 4 then
    raise exception 'Propuesta inválida: ya hay 4 planes esperando. Retira uno con retirar_propuesta.';
  end if;

  insert into public.agent_pauta_proposals(user_id,tipo,ramo,ramo_key,evaluaciones,fuente)
  values(v_user,'plan',trim(v_plan->>'nombre'),v_plan->>'id',p_cambio,'Conversación con tu agente')
  returning id into v_id;
  update public.agent_links set last_used_at = now() where token = p_token;
  return v_id;
end;
$$;

revoke all on function public.guardar_plan_agente(text, jsonb) from public, authenticated;
grant execute on function public.guardar_plan_agente(text, jsonb) to anon, authenticated;
