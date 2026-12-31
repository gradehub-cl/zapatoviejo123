-- Opiniones y dificultad de ramos y profes para el agente de la persona (MCP).
-- Lucas, 2026-12-31: «que pueda hacer todo lo respecto a buscar ramos,
-- calificaciones, armar horarios».
--
-- REAPLICABLE. Se aplica con
-- `node bin/sql-produccion.js aplicar supabase/agente_opiniones.sql`.
-- Depende de agente_mcp.sql, ramo_dificultad.sql y las opiniones de ramos.
--
-- QUÉ RESUELVE. ramo_resumen_publico, ramos_dificultad_breve y
-- profesor_buscar_ramos piden sesión, y un agente no la tiene: trae su token. Esta
-- función valida el token y le entrega lo mismo que la persona ya ve en la app.
--
-- QUÉ NO CAMBIA. No toca esas funciones, ninguna tabla ni ningún dato. Los
-- pisos de cuentas, los profes ocultos y los topes siguen viviendo en ellas: acá
-- no se vuelve a contar nada. Nunca devuelve quién opinó. No permite calificar.
--
-- LA SESIÓN. auth.uid() se fija con el dueño del token solo durante estas
-- llamadas y se limpia antes de volver. La universidad sale de su cuenta, no
-- de la petición.
create or replace function public.agente_opiniones(p_token text, p_ramos text[] default null, p_profe text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid; v_tenant text; v_ramos text[]; v_claims text; v_sub text;
  v_opiniones jsonb := '[]'::jsonb; v_dificultad jsonb := '[]'::jsonb; v_profe jsonb := '[]'::jsonb;
begin
  select l.user_id into v_user from public.agent_links l where l.token = p_token and l.expires_at > now();
  if v_user is null then return null; end if;
  select u.data->>'tenant' into v_tenant from public.user_ramos u where u.user_id = v_user;
  if v_tenant is null then return jsonb_build_object('ramos', v_opiniones, 'dificultad', v_dificultad, 'profe', v_profe); end if;
  -- Hasta 12 ramos, el tope del armador.
  select array_agg(x.r) into v_ramos from (
    select distinct left(btrim(r), 200) as r from unnest(p_ramos) r where btrim(coalesce(r, '')) <> '' limit 12) x;

  v_claims := current_setting('request.jwt.claims', true);
  v_sub := current_setting('request.jwt.claim.sub', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true),
          set_config('request.jwt.claims', jsonb_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  if v_ramos is not null then
    select coalesce(jsonb_agg(jsonb_build_object('ramo', r, 'resumen', public.ramo_resumen_publico(v_tenant, r)) order by r), '[]'::jsonb)
      into v_opiniones from unnest(v_ramos) r;
    v_dificultad := public.ramos_dificultad_breve(v_tenant, v_ramos);
  end if;
  if char_length(btrim(coalesce(p_profe, ''))) >= 3 then
    select coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) into v_profe from public.profesor_buscar_ramos(v_tenant, p_profe) b;
  end if;
  perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true),
          set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  return jsonb_build_object('ramos', v_opiniones, 'dificultad', v_dificultad, 'profe', v_profe);
end;
$$;

revoke all on function public.agente_opiniones(text, text[], text) from public, anon, authenticated;
grant execute on function public.agente_opiniones(text, text[], text) to anon, authenticated;
