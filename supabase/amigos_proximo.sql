-- Amigos en el mismo ramo del próximo semestre (Lucas, 2026-12-20).
--
-- APLÍCALO DESPUÉS de amigos.sql. Se puede correr dos veces. No crea tablas
-- ni guarda nada: solo lee. Si no está aplicado, el armador no muestra amigos
-- (la app trata el error como «sin datos»), así que el orden con el merge no
-- rompe nada.
--
-- QUÉ ES: en «Arma tu próximo semestre», bajo cada ramo elegido sale
-- «Cata y Juan lo tienen en su plan» y, en la sección, «Cata va en esta
-- sección». Sale de los planes guardados del armador (horariosGuardados en
-- user_ramos.data, Plan A a D), del período que se está armando.
--
-- PRIVACIDAD
--   - Solo amigos ACEPTADOS, de tu misma universidad, que comparten su
--     horario con amigos (amigos_ajustes.comparte_horario, el mismo
--     interruptor de Amigos; por defecto encendido, como amigos_horarios).
--   - Nunca alguien con quien haya un bloqueo, en cualquier dirección.
--   - De cada plan solo la sigla y la sección. Nunca NRC, nombre del plan,
--     notas, ramos de este semestre ni nada más del JSON.
--   - Devuelve username y nombre (lo que ya muestra mis_amistades), nunca
--     user_id ni correo.
begin;

create or replace function public.amigos_proximo(p_periodo text)
returns table(username text, nombre text, ramos jsonb)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.amigos_exigir_sesion();
begin
  if p_periodo is null or p_periodo !~ '^\d{4}-[12v]$' then return; end if;
  return query
  select x.username, x.nombre, x.ramos from (
    select u.username, p.nombre,
           (select jsonb_agg(distinct jsonb_build_object(
                     'sigla', left(r ->> 'sigla', 60),
                     'seccion', case when jsonb_typeof(r -> 'seccion') = 'number' then r -> 'seccion' end))
              from jsonb_array_elements(case when jsonb_typeof(d.data -> 'horariosGuardados') = 'array'
                                             then d.data -> 'horariosGuardados' else '[]'::jsonb end) g
             cross join lateral jsonb_array_elements(case when jsonb_typeof(g -> 'ramos') = 'array'
                                                          then g -> 'ramos' else '[]'::jsonb end) r
             where jsonb_typeof(g) = 'object' and jsonb_typeof(r) = 'object'
               and g ->> 'periodo' = p_periodo and coalesce(r ->> 'sigla', '') <> '') ramos
      from public.amistades a
      join public.usernames u on u.user_id = case when a.de = uid then a.para else a.de end
      left join public.profiles p on p.id = u.user_id
      left join public.user_ramos d on d.user_id = u.user_id
     where (a.de = uid or a.para = uid) and a.estado = 'aceptada'
       and public.amigos_misma_u(uid, u.user_id)
       and coalesce((select s.comparte_horario from public.amigos_ajustes s where s.user_id = u.user_id), true)
       and not exists (select 1 from public.amigos_bloqueos b
                        where (b.user_id = uid and b.bloqueado = u.user_id)
                           or (b.user_id = u.user_id and b.bloqueado = uid))
  ) x
  where x.ramos is not null;
end;
$$;
revoke all on function public.amigos_proximo(text) from public, anon;
grant execute on function public.amigos_proximo(text) to authenticated;

commit;
