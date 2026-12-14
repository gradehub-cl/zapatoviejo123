-- Cómo vas respecto de la gente que tiene tu mismo ramo.
--
-- APLÍCALO UNA VEZ en el SQL Editor de Supabase ANTES de mergear el PR que
-- llama a estas RPC. Cloudflare Pages despliega los archivos estáticos, pero no
-- ejecuta migraciones de Supabase por sí sola.
--
-- QUÉ VE EL ESTUDIANTE. Su lugar entre quienes cursan el mismo ramo: "vas mejor
-- que el 70%". Nunca un nombre, nunca una nota ajena, nunca cuántos están sobre
-- él por separado.
--
-- POR QUÉ EL PROMEDIO LO MANDA EL CLIENTE Y NO SE CALCULA ACÁ. Calcular el
-- promedio de un ramo no es sumar y dividir: hay ponderaciones, casillas
-- eximidas, laboratorios vinculados y notas puestas a mano. Esa fórmula ya vive
-- en `ramoAvg` y acaba de costarnos un bug por tenerla duplicada en el
-- simulador, donde el mismo semestre daba 6,03 en una pantalla y 6,22 en otra.
-- Reescribirla en SQL garantiza que las dos versiones se separen. El cliente
-- manda el número que el estudiante ya ve, y acá solo se comparan números.
--
-- LA IDENTIDAD ES LA SIGLA, igual que en catalog_consensus: "Dinámica" de
-- Física y "Dinámica" de Ingeniería son ramos distintos y no deben mezclarse.
-- Por eso solo participan los ramos que traen sigla del catálogo.
--
-- LAS VARIABLES SE LLAMAN v_* A PROPÓSITO. La primera versión las llamó `tenant`
-- y `sigla`, igual que las columnas, y PL/pgSQL no resuelve esa ambigüedad: la
-- función abortaba entera y PostgREST devolvía 400 sin que se viera por qué.
--
-- EL MÍNIMO DE CINCO NO ES DECORATIVO. Con dos personas, el agregado deja de
-- ser anónimo: si conoces al otro, le despejas la nota. Con cinco hay margen.
-- La función devuelve `null` bajo ese piso, y no dice cuántos faltan para
-- llegar: ese número también es información sobre quiénes están.

create table if not exists public.curso_notas (
  user_id    uuid not null references auth.users(id) on delete cascade,
  tenant     text not null,
  ramo_sigla text not null,
  promedio   numeric not null check (promedio >= 1.0 and promedio <= 7.0),
  updated_at timestamptz not null default now(),
  primary key (user_id, tenant, ramo_sigla)
);

-- Sin este índice, cada consulta recorre la tabla entera para juntar un curso.
create index if not exists curso_notas_ramo_idx
  on public.curso_notas (tenant, ramo_sigla);

alter table public.curso_notas enable row level security;

-- ¿Pasó el ramo? (2026-12-11, para el muro en vivo de la landing). `estado`
-- es lo que la app ve del ramo: 'abierto', o cerrado (nota de acta o todo
-- evaluado) y 'aprobado' o 'reprobado' con las reglas del programa.
-- `estado_at` es cuándo lo VIMOS pasar de abierto a cerrado: queda null si la
-- primera vez que llega ya venía cerrado, para no anunciar como recién pasado
-- a quien terminó hace semanas. Nullable y sin valor por defecto: las filas y
-- las apps de antes siguen igual.
alter table public.curso_notas
  add column if not exists estado text check (estado in ('abierto', 'aprobado', 'reprobado')),
  add column if not exists estado_at timestamptz;

-- Tipo de cuenta en su propia columna (2026-12-11). Saber si alguien es
-- profesor con `data->>'tipoCuenta'` obliga a descomprimir su JSON entero
-- (~14 KB promedio), y curso_posicion lo hacía con cada compañero del curso en
-- cada llamada: era el segundo mayor gasto de la base. La columna se calcula
-- sola desde `data` al escribir, así que no hay que mantenerla ni migrar nada;
-- `data` sigue siendo la fuente. Reaplicable: `if not exists`.
alter table public.user_ramos
  add column if not exists dato_tipo_cuenta text
  generated always as (data->>'tipoCuenta') stored;

-- Contra el «oráculo» (revisión de seguridad 2026-12-14). Quien puede mover su
-- propio promedio a voluntad y preguntar su posición después de cada cambio
-- hace una búsqueda binaria sobre las notas ajenas: con 3 cuentas falsas más
-- la suya, en un ramo donde el único otro es un compañero, le despeja la nota
-- exacta. Dos frenos, sin cambiar lo que ve un estudiante normal:
--   1. El promedio guardado cambia a lo más 6 veces cada 24 horas por ramo
--      (`cambios`, `cambios_desde`). La app solo lo manda cuando cambió una
--      nota, así que una persona real casi nunca llega al tope; si llega, la
--      fila queda con el valor anterior hasta que se abra la ventana.
--   2. En curso_posicion, el mínimo de cinco y el porcentaje cuentan solo
--      cuentas con 14 días o más (y correo confirmado). Una cuenta recién
--      creada ve su posición, pero no cuenta para la de los demás.
alter table public.curso_notas
  add column if not exists cambios smallint not null default 0,
  add column if not exists cambios_desde timestamptz;

-- Nadie lee esta tabla desde el cliente. Las dos funciones de abajo son la
-- única puerta, y ninguna devuelve una nota que no sea la de quien pregunta.
revoke all on public.curso_notas from anon, authenticated;

-- El estudiante deja su propio promedio de un ramo. Solo el suyo: `auth.uid()`
-- no es un parámetro, así que no hay forma de escribir por otro.
-- La firma de tres argumentos se borra: si conviviera con la de cuatro, una
-- llamada con tres sería ambigua. Las apps viejas siguen llamando con tres y
-- caen en esta, con `p_estado` null (no cambia lo que ya se sabía).
drop function if exists public.curso_nota_set(text, text, numeric);
create or replace function public.curso_nota_set(
  p_tenant text,
  p_sigla text,
  p_promedio numeric,
  p_estado text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_sigla text := nullif(upper(trim(p_sigla)), '');
  v_tenant text := nullif(lower(trim(p_tenant)), '');
  -- Un valor que no conocemos se ignora, igual que si no viniera.
  v_estado text := case when p_estado in ('abierto', 'aprobado', 'reprobado') then p_estado end;
begin
  if uid is null then
    raise exception 'hay que haber iniciado sesión';
  end if;
  if exists (select 1 from public.user_ramos ur
             where ur.user_id = uid and ur.dato_tipo_cuenta = 'profesor') then
    return;   -- una cuenta solo profesor no vuelve a publicar promedios
  end if;
  if v_sigla is null or v_tenant is null then
    return;   -- un ramo sin sigla no participa: no se puede saber cuál es
  end if;
  if p_promedio is null then
    -- El ramo se borró o se quedó sin notas: sale del curso en vez de
    -- quedarse congelado en su última nota.
    delete from public.curso_notas
      where user_id = uid and tenant = v_tenant and ramo_sigla = v_sigla;
    return;
  end if;
  if p_promedio < 1.0 or p_promedio > 7.0 then
    return;   -- fuera de escala: se ignora en vez de ensuciar el agregado
  end if;

  insert into public.curso_notas (user_id, tenant, ramo_sigla, promedio, updated_at, estado, cambios, cambios_desde)
  values (uid, v_tenant, v_sigla, round(p_promedio, 2), now(), v_estado, 1, now())
  on conflict (user_id, tenant, ramo_sigla)
    do update set
      -- Tope de 6 cambios de promedio por 24 horas (ver arriba). Un envío con
      -- el mismo número no gasta cambios; pasado el tope se conserva el anterior.
      promedio = case
        when excluded.promedio = curso_notas.promedio then curso_notas.promedio
        when curso_notas.cambios_desde is null or curso_notas.cambios_desde <= now() - interval '24 hours'
          or curso_notas.cambios < 6 then excluded.promedio
        else curso_notas.promedio end,
      cambios = case
        when excluded.promedio = curso_notas.promedio then curso_notas.cambios
        when curso_notas.cambios_desde is null or curso_notas.cambios_desde <= now() - interval '24 hours' then 1
        else least(curso_notas.cambios + 1, 6) end,
      cambios_desde = case
        when excluded.promedio = curso_notas.promedio then curso_notas.cambios_desde
        when curso_notas.cambios_desde is null or curso_notas.cambios_desde <= now() - interval '24 hours' then now()
        else curso_notas.cambios_desde end,
      updated_at = now(),
      estado = coalesce(excluded.estado, curso_notas.estado),
      estado_at = case
        when excluded.estado in ('aprobado', 'reprobado') and curso_notas.estado = 'abierto' then now()
        when excluded.estado = 'abierto' then null
        else curso_notas.estado_at end;
end;
$$;

-- Devuelve el lugar de quien llama entre los de su mismo ramo.
--
-- `mejor_que` es el porcentaje de compañeros con una nota MENOR O IGUAL que la
-- suya. Se redondea a entero: un decimal acá, con pocos participantes, permite
-- deducir cuántos son y de ahí tirar del hilo.
--
-- LOS EMPATES CUENTAN A FAVOR. Hasta el 2026-09-24 contaba solo los
-- estrictamente menores, y un 7 en un curso donde medio curso tenía 7 salía
-- "por sobre el 44%": cierto, pero se leía como que la mitad le ganaba, y nadie
-- le ganaba. La columna conserva el nombre para no cambiar el tipo de retorno.
--
-- SOLO CUENTAN LAS FILAS AL DÍA (2026-09-29). Hasta ese arreglo el cliente no
-- mandaba el null de un ramo borrado ni de un semestre archivado, y esas filas
-- quedaron congeladas para siempre: el cliente ya no las conoce, así que nunca
-- las va a sacar. Cada vez que alguien abre Estadísticas se reescriben sus
-- filas vigentes (`updated_at = now()`); una fila que lleva 30 días sin
-- tocarse es de un ramo que ya no está o de alguien que dejó de mirar, y en
-- los dos casos no representa al curso de hoy. No se borra nada: si esa
-- persona vuelve, su fila revive sola.
-- ponytail: ventana fija de 30 días; si hace falta, bajarla o volverla parámetro.
--
-- REAPLICAR: el tipo de retorno no cambió, así que `create or replace` basta.
create or replace function public.curso_posicion(
  p_tenant text,
  p_sigla text
)
returns table (total integer, mejor_que integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_sigla text := nullif(upper(trim(p_sigla)), '');
  v_tenant text := nullif(lower(trim(p_tenant)), '');
  mi numeric;
  n integer;
  debajo_o_igual integer;
begin
  if uid is null or v_sigla is null or v_tenant is null or exists (
    select 1 from public.user_ramos ur
    where ur.user_id = uid and ur.dato_tipo_cuenta = 'profesor') then
    return;
  end if;

  select promedio into mi from public.curso_notas
    where user_id = uid and tenant = v_tenant and ramo_sigla = v_sigla
      and updated_at > now() - interval '30 days';
  if mi is null then
    return;   -- no participa de este ramo: no hay con qué ubicarlo
  end if;

  -- El total y cuántos quedan en su nota o bajo ella salen de una sola pasada
  -- (2026-11-26). Si un compañero es profesor se lee de `dato_tipo_cuenta`, sin
  -- abrir su JSON (2026-12-11).
  -- `<=` incluye a quien pregunta: por eso se le resta uno.
  -- Solo compañeros con cuenta de 14 días o más y correo confirmado (freno 2
  -- contra el oráculo, ver arriba). Quien pregunta se suma aparte.
  select count(*) + 1, count(*) filter (where cn.promedio <= mi)
    into n, debajo_o_igual
    from public.curso_notas cn
    join auth.users au on au.id = cn.user_id
    where cn.tenant = v_tenant and cn.ramo_sigla = v_sigla
      and cn.user_id <> uid
      and cn.updated_at > now() - interval '30 days'
      and au.created_at <= now() - interval '14 days'
      and au.email_confirmed_at is not null
      and not exists (select 1 from public.user_ramos ur
                      where ur.user_id = cn.user_id and ur.dato_tipo_cuenta = 'profesor');

  -- Cinco contándose a sí mismo: cuatro compañeros no alcanzan para que el
  -- agregado sea anónimo.
  if n < 5 then
    return;
  end if;

  total := n;
  mejor_que := round(100.0 * debajo_o_igual / nullif(n - 1, 0));
  return next;
end;
$$;

-- `anon` va aparte de `public`: Supabase se lo otorga por defecto a cada función.
revoke all on function public.curso_nota_set(text, text, numeric, text) from public, anon;
revoke all on function public.curso_posicion(text, text) from public, anon;
grant execute on function public.curso_nota_set(text, text, numeric, text) to authenticated;
grant execute on function public.curso_posicion(text, text) to authenticated;
