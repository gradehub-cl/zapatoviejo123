-- Notas privadas del profesor sobre cada alumno (Plan Alumnos fase 2, aprobado
-- por Lucas el 2026-12-13 con «dale con todo»). Un texto corto por conexión:
-- qué vieron en la última clase, qué reforzar. Solo lo ve y lo cambia el
-- profesor; el alumno nunca lo recibe por ninguna RPC.
--
-- Va colgada de la conexión: si el alumno deja de compartir, si el profesor lo
-- quita o si cualquiera de las dos cuentas se borra, la nota se borra con ella
-- (FK en cascada). Reaplicable. Depende de profesor_alumnos.sql.

create unique index if not exists profesor_alumnos_propietarios_idx on public.profesor_alumnos(id, tutor_id, alumno_id);

create table if not exists public.profesor_alumnos_notas (
  conexion_id uuid primary key,
  tutor_id    uuid not null references auth.users(id) on delete cascade,
  alumno_id   uuid not null references auth.users(id) on delete cascade,
  texto       text not null check (char_length(texto) between 1 and 2000),
  updated_at  timestamptz not null default now(),
  foreign key (conexion_id, tutor_id, alumno_id)
    references public.profesor_alumnos(id, tutor_id, alumno_id) on delete cascade
);
create index if not exists profesor_alumnos_notas_tutor_idx on public.profesor_alumnos_notas (tutor_id);
alter table public.profesor_alumnos_notas enable row level security;
-- Sin políticas: solo se entra por las dos funciones de abajo.
revoke all on public.profesor_alumnos_notas from public, anon, authenticated;

create or replace function public.mis_notas_alumnos()
returns table (id uuid, texto text, updated_at timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'hay que haber iniciado sesión';
  end if;
  if not public.panel_alumnos_activo(auth.uid()) then
    return;
  end if;
  return query
  select n.conexion_id, n.texto, n.updated_at
  from public.profesor_alumnos_notas n
  where n.tutor_id = auth.uid();
end;
$$;

-- Vacío borra la nota. Devuelve cuándo quedó guardada (null si se borró).
create or replace function public.guardar_nota_alumno(p_id uuid, p_texto text)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  pa public.profesor_alumnos;
  limpio text := btrim(coalesce(p_texto, ''));
  cuando timestamptz;
begin
  if uid is null then
    raise exception 'hay que haber iniciado sesión';
  end if;
  if not public.panel_alumnos_activo(uid) then
    raise exception 'solo un profesor aprobado guarda notas de sus alumnos';
  end if;
  select * into pa from public.profesor_alumnos where id = p_id and tutor_id = uid;
  if not found then
    raise exception 'ese alumno ya no comparte contigo';
  end if;
  if char_length(limpio) > 2000 then
    raise exception 'la nota puede tener hasta 2000 caracteres';
  end if;
  if limpio = '' then
    delete from public.profesor_alumnos_notas where conexion_id = pa.id;
    return null;
  end if;
  insert into public.profesor_alumnos_notas (conexion_id, tutor_id, alumno_id, texto, updated_at)
  values (pa.id, pa.tutor_id, pa.alumno_id, limpio, now())
  on conflict (conexion_id) do update set texto = excluded.texto, updated_at = excluded.updated_at
  returning updated_at into cuando;
  return cuando;
end;
$$;

revoke all on function public.mis_notas_alumnos() from public, anon;
revoke all on function public.guardar_nota_alumno(uuid, text) from public, anon;
grant execute on function public.mis_notas_alumnos() to authenticated;
grant execute on function public.guardar_nota_alumno(uuid, text) to authenticated;
