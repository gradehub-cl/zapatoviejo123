-- Boleta impresa del stand (ferias novatas, marzo 2027). Lucas, 2026-12-20.
--
-- Quien entra por el QR del pendón (gradehub.cl/?stand=<feria>) recibe en
-- Inicio un número de 4 cifras. En el stand, Admin › Stand busca ese número e
-- imprime la boleta: ramos del semestre, créditos y la meta de cada ramo.
--
-- Reaplicable y aditivo: crea una tabla nueva y funciones. Sin este SQL la app
-- no muestra número (la llamada falla y la tarjeta lo dice) y nada más cambia.
-- Requiere supabase/administradores.sql (admin.exigir_administrador).
--
-- Privacidad: la tabla guarda solo lo que se imprime (nombre de pila con la
-- inicial del apellido, universidad, carrera, ramos con créditos y metas). Sin
-- correo ni notas. Nadie la lee directo: estudiantes y admins pasan por
-- funciones. Al borrar la cuenta, la fila se va con ella (ON DELETE CASCADE).
-- El premio lo decide el servidor al crear la fila y la persona no lo ve
-- hasta que su boleta sale impresa.

begin;

create table if not exists public.stand_boletas (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  feria       text not null check (feria ~ '^[a-z0-9-]{1,40}$'),
  codigo      text not null check (codigo ~ '^[0-9]{4}$'),
  datos       jsonb not null check (jsonb_typeof(datos) = 'object' and octet_length(datos::text) <= 8000),
  premio      boolean not null default false,
  validacion  text check (validacion is null or validacion ~ '^P-[0-9]+-[A-Z2-9]{2}$'),
  premio_entregado_at timestamptz,
  impresiones integer not null default 0,
  impresa_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, feria)
);
create index if not exists stand_boletas_codigo_idx on public.stand_boletas (codigo, created_at desc);
alter table public.stand_boletas enable row level security;
revoke all on public.stand_boletas from public, anon, authenticated;

-- La persona pide (o actualiza) su boleta de esa feria. El número no cambia
-- aunque mande los ramos de nuevo. Un número no se repite entre las boletas de
-- las últimas 24 horas, de cualquier feria.
-- Premio: cada boleta n.º múltiplo de 100 y, al azar, 1 de cada 50.
create or replace function public.stand_pedir_boleta(p_feria text, p_datos jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_fila public.stand_boletas%rowtype;
  v_codigo text;
  v_intentos int := 0;
  v_premio boolean;
begin
  if v_uid is null then raise exception 'Inicia sesión para sacar tu número.'; end if;
  if p_feria is null or p_feria !~ '^[a-z0-9-]{1,40}$' then raise exception 'Ese enlace del stand no es válido.'; end if;
  if p_datos is null or jsonb_typeof(p_datos) <> 'object' or octet_length(p_datos::text) > 8000
     or jsonb_typeof(p_datos -> 'ramos') is distinct from 'array' then
    raise exception 'No pudimos leer tus ramos.';
  end if;

  select * into v_fila from public.stand_boletas where user_id = v_uid and feria = p_feria;
  if found then
    update public.stand_boletas set datos = p_datos, updated_at = now() where id = v_fila.id;
    return jsonb_build_object('codigo', v_fila.codigo, 'numero', v_fila.id);
  end if;

  -- Tope por cuenta: unas pocas ferias, no un generador de números.
  if (select count(*) from public.stand_boletas where user_id = v_uid) >= 10 then
    raise exception 'Ya sacaste varias boletas. Pide ayuda en el stand.';
  end if;

  loop
    v_intentos := v_intentos + 1;
    v_codigo := lpad((floor(random() * 10000))::int::text, 4, '0');
    exit when not exists (select 1 from public.stand_boletas
                          where codigo = v_codigo and created_at > now() - interval '24 hours');
    if v_intentos > 50 then raise exception 'El stand está lleno de números. Intenta en un minuto.'; end if;
  end loop;

  insert into public.stand_boletas (user_id, feria, codigo, datos)
  values (v_uid, p_feria, v_codigo, p_datos)
  returning * into v_fila;

  v_premio := v_fila.id % 100 = 0 or random() < 0.02;
  if v_premio then
    update public.stand_boletas
       set premio = true,
           validacion = 'P-' || v_fila.id || '-' ||
             substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1) ||
             substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1)
     where id = v_fila.id;
  end if;
  return jsonb_build_object('codigo', v_fila.codigo, 'numero', v_fila.id);
end; $$;
revoke all on function public.stand_pedir_boleta(text, jsonb) from public, anon;
grant execute on function public.stand_pedir_boleta(text, jsonb) to authenticated;

-- El stand busca un número de las últimas 24 horas. Solo admins con segundo factor.
create or replace function public.admin_stand_boleta(p_codigo text)
returns jsonb language plpgsql stable security definer set search_path = public, admin as $$
declare v public.stand_boletas%rowtype;
begin
  perform admin.exigir_administrador();
  if p_codigo is null or p_codigo !~ '^[0-9]{4}$' then return null; end if;
  select * into v from public.stand_boletas
   where codigo = p_codigo and created_at > now() - interval '24 hours'
   order by created_at desc limit 1;
  if not found then return null; end if;
  return jsonb_build_object('id', v.id, 'numero', v.id, 'feria', v.feria, 'datos', v.datos,
    'premio', v.premio, 'validacion', v.validacion, 'premio_entregado', v.premio_entregado_at is not null,
    'impresiones', v.impresiones, 'created_at', v.created_at);
end; $$;
revoke all on function public.admin_stand_boleta(text) from public, anon;
grant execute on function public.admin_stand_boleta(text) to authenticated;

create or replace function public.admin_stand_marcar_impresa(p_id bigint)
returns integer language plpgsql volatile security definer set search_path = public, admin as $$
declare v_n integer;
begin
  perform admin.exigir_administrador();
  update public.stand_boletas set impresiones = impresiones + 1, impresa_at = now()
   where id = p_id returning impresiones into v_n;
  return v_n;
end; $$;
revoke all on function public.admin_stand_marcar_impresa(bigint) from public, anon;
grant execute on function public.admin_stand_marcar_impresa(bigint) to authenticated;

-- Entregar el premio: el código impreso en la boleta. Una sola vez.
create or replace function public.admin_stand_entregar_premio(p_validacion text)
returns jsonb language plpgsql volatile security definer set search_path = public, admin as $$
declare v public.stand_boletas%rowtype;
begin
  perform admin.exigir_administrador();
  select * into v from public.stand_boletas where premio and validacion = upper(trim(p_validacion));
  if not found then return jsonb_build_object('estado', 'no-existe'); end if;
  if v.premio_entregado_at is not null then
    return jsonb_build_object('estado', 'ya-entregado', 'numero', v.id, 'entregado_at', v.premio_entregado_at);
  end if;
  update public.stand_boletas set premio_entregado_at = now() where id = v.id;
  return jsonb_build_object('estado', 'entregado', 'numero', v.id);
end; $$;
revoke all on function public.admin_stand_entregar_premio(text) from public, anon;
grant execute on function public.admin_stand_entregar_premio(text) to authenticated;

-- Cifras del día para la cabecera del stand.
create or replace function public.admin_stand_resumen()
returns jsonb language plpgsql stable security definer set search_path = public, admin as $$
begin
  perform admin.exigir_administrador();
  return jsonb_build_object(
    'hoy',       (select count(*) from public.stand_boletas where created_at > now() - interval '24 hours'),
    'impresas',  (select count(*) from public.stand_boletas where created_at > now() - interval '24 hours' and impresiones > 0),
    'premios',   (select count(*) from public.stand_boletas where created_at > now() - interval '24 hours' and premio),
    'entregados',(select count(*) from public.stand_boletas where created_at > now() - interval '24 hours' and premio_entregado_at is not null),
    'total',     (select count(*) from public.stand_boletas));
end; $$;
revoke all on function public.admin_stand_resumen() from public, anon;
grant execute on function public.admin_stand_resumen() to authenticated;

commit;
