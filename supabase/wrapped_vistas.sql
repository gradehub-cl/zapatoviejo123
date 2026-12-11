-- Quién vio el Wrapped (Lucas, 2026-12-10: «revisa cuánta gente lo ha visto»).
--
-- Hasta ahora solo iba a Google Analytics, que sin cookies cuenta aperturas y
-- no personas. Esto guarda UNA fila por cuenta y por semestre del Wrapped:
-- cuándo lo abrió por primera y última vez, cuántas veces, hasta qué pantalla
-- llegó, si lo terminó, si lo compartió y desde qué app (iOS o Android). Nada
-- del contenido: ni notas, ni ramos, ni promedios.
--
-- - Nadie la lee desde la app: sin políticas y sin permisos de tabla. Se
--   escribe solo con registrar_wrapped(), que usa auth.uid().
-- - Se borra con la cuenta (ON DELETE CASCADE a auth.users) y a los 13 meses,
--   igual que visitas_diarias.
-- - El equipo la ve agregada en admin.wrapped_resumen, en el SQL Editor o con
--   `node bin/sql-produccion.js consultar "select * from admin.wrapped_resumen"`.
-- - La app solo llama si la persona no apagó las estadísticas de uso en Ajustes.
--
-- Aditivo y reaplicable. Aplicar ANTES de mergear el cliente que lo llama (si
-- falta, la llamada falla en silencio y no rompe nada).
begin;

create schema if not exists admin;

create table if not exists public.wrapped_vistas (
  user_id     uuid not null references auth.users(id) on delete cascade,
  periodo     text not null check (periodo ~ '^[0-9]{4}-[1-3]$'),
  primera     timestamptz not null default now(),
  ultima      timestamptz not null default now(),
  aperturas   integer not null default 1 check (aperturas >= 1),
  pantallas   smallint not null default 0 check (pantallas between 0 and 60),
  llego_a     smallint not null default 0 check (llego_a between 0 and 60),
  completo    boolean not null default false,
  compartio   boolean not null default false,
  plataforma  text check (plataforma in ('ios', 'android', 'web')),
  primary key (user_id, periodo)
);
create index if not exists wrapped_vistas_periodo_idx on public.wrapped_vistas (periodo, primera);

alter table public.wrapped_vistas enable row level security;
revoke all on public.wrapped_vistas from public, anon, authenticated;

-- p_evento: 'abrir' (cuenta una apertura), 'avance' (llegó a la pantalla
-- p_llego_a de p_pantallas) o 'compartir'. Lo que ya se logró no retrocede: si
-- en otra apertura llega menos lejos, se queda el máximo.
create or replace function public.registrar_wrapped(
  p_periodo text, p_evento text, p_llego_a integer default 0,
  p_pantallas integer default 0, p_plataforma text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  pant smallint := least(greatest(coalesce(p_pantallas, 0), 0), 60);
  llego smallint := least(greatest(coalesce(p_llego_a, 0), 0), 60);
  plat text := case when p_plataforma in ('ios', 'android', 'web') then p_plataforma end;
begin
  if uid is null or p_periodo is null or p_periodo !~ '^[0-9]{4}-[1-3]$'
     or p_evento not in ('abrir', 'avance', 'compartir') then
    return;
  end if;
  if pant > 0 then llego := least(llego, pant); end if;
  insert into public.wrapped_vistas as w (user_id, periodo, pantallas, llego_a, completo, compartio, plataforma)
  values (uid, p_periodo, pant, llego, pant > 0 and llego >= pant, p_evento = 'compartir', plat)
  on conflict (user_id, periodo) do update set
    ultima     = now(),
    aperturas  = w.aperturas + (case when p_evento = 'abrir' then 1 else 0 end),
    pantallas  = greatest(w.pantallas, excluded.pantallas),
    llego_a    = greatest(w.llego_a, excluded.llego_a),
    completo   = w.completo or excluded.completo,
    compartio  = w.compartio or excluded.compartio,
    plataforma = coalesce(excluded.plataforma, w.plataforma);
  delete from public.wrapped_vistas where ultima < now() - interval '13 months';
end;
$$;
revoke all on function public.registrar_wrapped(text, text, integer, integer, text) from public, anon, authenticated;
grant execute on function public.registrar_wrapped(text, text, integer, integer, text) to authenticated;

-- Por semestre y plataforma ('todas' = total): personas que lo abrieron, que lo
-- terminaron y que lo compartieron, y cuántas lo abrieron hoy (día de Chile).
create or replace view admin.wrapped_resumen as
select periodo,
       case when grouping(plataforma) = 1 then 'todas' else coalesce(plataforma, 'sin dato') end as plataforma,
       count(*) as personas,
       count(*) filter (where completo) as terminaron,
       count(*) filter (where compartio) as compartieron,
       count(*) filter (where (primera at time zone 'America/Santiago')::date
                              = (now() at time zone 'America/Santiago')::date) as nuevas_hoy,
       sum(aperturas) as aperturas
from public.wrapped_vistas
group by periodo, rollup (plataforma);
revoke all on admin.wrapped_resumen from public, anon, authenticated;

commit;
