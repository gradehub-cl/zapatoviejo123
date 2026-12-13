-- Historial de versiones del respaldo (informe web, mejora 17).
--
-- Hasta hoy `user_ramos` guardaba UNA fila por persona y cada subida la
-- reemplazaba entera. Si una copia mala llegaba a subir (un dispositivo con
-- datos viejos, un bug de fusión, un estado vacío que se coló), lo anterior
-- dejaba de existir: no había a qué volver. Anytype perdió datos así en 2026.
--
-- Ahora, ANTES de reemplazar `data`, un trigger guarda la versión anterior en
-- `user_ramos_versiones`:
--   · 'periodica': si la última versión guardada tiene más de 24 horas.
--   · 'achica': si la nueva copia trae menos ramos o menos semestres en el
--     historial que la anterior (lo que más se parece a una pérdida), con un
--     mínimo de 10 minutos entre dos de estas.
-- Se conservan las últimas 5 por persona: ~una semana de días con uso más los
-- borrados recientes. Las más viejas se borran en el mismo trigger.
--
-- Nunca bloquea la escritura: si guardar la versión falla, se avisa con un
-- warning sin datos y la subida sigue (igual que notas_tipicas).
--
-- Privacidad: es la misma información que ya está en `user_ramos.data`, de la
-- misma persona, y se va con la cuenta (FK a auth.users ON DELETE CASCADE,
-- ver eliminar_mi_cuenta.sql). Cada persona puede leer solo las suyas (para
-- poder restaurarlas desde la app más adelante); nadie puede escribirlas desde
-- el cliente.
--
-- Reaplicable. Restaurar a mano, mientras no exista el botón en la app:
--   select id, guardada_en, motivo, jsonb_array_length(coalesce(data->'ramos','[]'))
--   from public.user_ramos_versiones where user_id = '<uuid>' order by guardada_en desc;
-- y copiar la `data` elegida a user_ramos con un `_rev` mayor al actual.

begin;

create table if not exists public.user_ramos_versiones (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  data         jsonb not null,
  guardada_en  timestamptz not null default now(),
  motivo       text not null check (motivo in ('periodica', 'achica'))
);
create index if not exists user_ramos_versiones_usuario
  on public.user_ramos_versiones (user_id, guardada_en desc);

alter table public.user_ramos_versiones enable row level security;
revoke all on public.user_ramos_versiones from public, anon, authenticated;
grant select on public.user_ramos_versiones to authenticated;
drop policy if exists "ver mis versiones" on public.user_ramos_versiones;
create policy "ver mis versiones" on public.user_ramos_versiones
  for select to authenticated using (user_id = (select auth.uid()));

-- Cuántos ramos y semestres trae una copia (lo que mide «achicarse»).
create or replace function public.user_ramos_tamano(p jsonb)
returns integer language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p->'ramos') = 'array' then jsonb_array_length(p->'ramos') else 0 end
       + case when jsonb_typeof(p->'historial') = 'array' then jsonb_array_length(p->'historial') else 0 end;
$$;

create or replace function public.user_ramos_guardar_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ultima timestamptz;
  ultima_achica timestamptz;
  motivo text;
begin
  if old.data is null or old.data = new.data then
    return new;
  end if;
  begin
    select max(v.guardada_en), max(v.guardada_en) filter (where v.motivo = 'achica')
      into ultima, ultima_achica
      from public.user_ramos_versiones v where v.user_id = old.user_id;
    if public.user_ramos_tamano(new.data) < public.user_ramos_tamano(old.data)
       and (ultima_achica is null or ultima_achica < now() - interval '10 minutes') then
      motivo := 'achica';
    elsif ultima is null or ultima < now() - interval '24 hours' then
      motivo := 'periodica';
    end if;
    if motivo is not null then
      insert into public.user_ramos_versiones (user_id, data, motivo)
        values (old.user_id, old.data, motivo);
      delete from public.user_ramos_versiones v
        where v.user_id = old.user_id
          and v.id not in (select x.id from public.user_ramos_versiones x
                           where x.user_id = old.user_id
                           order by x.guardada_en desc, x.id desc limit 5);
    end if;
  exception when others then
    -- Mensaje fijo: SQLERRM puede traer valores del JSON.
    raise warning 'user_id=% sqlstate=% mensaje=%', old.user_id, sqlstate, 'versión del respaldo omitida por error interno';
  end;
  return new;
end;
$$;
revoke all on function public.user_ramos_guardar_version() from public, anon, authenticated;

drop trigger if exists guardar_version_respaldo on public.user_ramos;
create trigger guardar_version_respaldo
  before update of data on public.user_ramos
  for each row execute function public.user_ramos_guardar_version();

commit;
