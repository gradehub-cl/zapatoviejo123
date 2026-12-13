-- Aplicar después de programas_enviados.sql. Reaplicable.
begin;

-- Registra el intento aunque se borre el PDF o se pierda la respuesta del
-- proveedor. Al borrar al dueño se elimina su propuesta privada en la otra tabla.
create table if not exists public.programas_lecturas(
 tenant text not null,
 sigla text not null,
 periodo text not null,
 seccion integer not null check(seccion between 0 and 999),
 programa_id uuid unique references public.programas_enviados(id) on delete set null,
 reclamo uuid not null unique default gen_random_uuid(),
 estado text not null default 'procesando' check(estado in ('procesando','listo','revision')),
 solicitada_at timestamptz not null default now(),
 lectura_local boolean not null default false,
 publicada jsonb,
 primary key(tenant,sigla,periodo,seccion),
 foreign key(tenant,sigla,periodo) references public.programas_alcances(tenant,sigla,periodo)
);
-- Medición (11-12-2026): tiempo, tokens y uso por la persona. Aditivo.
alter table public.programas_lecturas add column if not exists terminada_at timestamptz;
alter table public.programas_lecturas add column if not exists via text check(via in ('estudiante','admin','local'));
alter table public.programas_lecturas add column if not exists medicion jsonb check(medicion is null or (jsonb_typeof(medicion)='object' and octet_length(medicion::text)<=2000));
alter table public.programas_lecturas add column if not exists vista_at timestamptz;
alter table public.programas_lecturas add column if not exists editor_at timestamptz;
alter table public.programas_lecturas add column if not exists guardada_at timestamptz;
alter table public.programas_lecturas add column if not exists editada boolean;
create index if not exists programas_lecturas_fecha on public.programas_lecturas(solicitada_at) where not lectura_local;
alter table public.programas_lecturas enable row level security;
revoke all on public.programas_lecturas from public,anon,authenticated;

-- Resultado privado. No se concede SELECT de toda la tabla de envíos para esta
-- columna: solo se entrega por RPC al dueño, a revisión o tras publicación.
create table if not exists public.programas_propuestas(
 programa_id uuid primary key references public.programas_enviados(id) on delete cascade,
 propuesta jsonb not null check(jsonb_typeof(propuesta)='object' and octet_length(propuesta::text)<=24000)
);
alter table public.programas_propuestas enable row level security;
revoke all on public.programas_propuestas from public,anon,authenticated;

-- Desde el 11-12-2026 (Lucas) la lectura parte sola cuando quien sube el PDF
-- autoriza a Anthropic: no espera a un Admin. Los topes no cambian: 5 envíos
-- al mes por estudiante y solo ramos sin programa, sugerencia ni consenso
-- (enviar_programa), una lectura por envío y alcance, cupo mensual global y
-- medida de tokens antes de pagar (functions/programa-sugerir.js).
create or replace function public.programa_ia_puede_leer(p_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and (public.programas_es_admin() or exists(
  select 1 from public.programas_enviados e where e.id=p_id and e.user_id=auth.uid() and e.autoriza_ia));
$$;
-- Un ramo sin sigla (U sin catálogo) usa una clave propia del envío: su lectura
-- queda privada para quien la subió y no tapa a nadie más.
create or replace function public.programa_ia_clave(p_id uuid,p_sigla text)
returns text language sql immutable set search_path='' as $$
 select coalesce(p_sigla,'_'||upper(substr(replace(p_id::text,'-',''),1,20)));
$$;
create or replace function public.programa_ia_archivo(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.programa_ia_puede_leer(p_id) then raise exception 'Sin acceso' using errcode='42501'; end if;
 return (select jsonb_build_object('ruta',e.ruta,'sigla',e.sigla,'periodo',e.periodo,'seccion',e.seccion,
   'paginas',e.paginas,'bytes',e.bytes,'sha256',e.sha256,'autoriza_ia',e.autoriza_ia,
   -- El alcance ya registrado manda; si no hay, con sección se lee solo esa sección.
   'coordinado',coalesce(a.coordinado,e.sigla is null or e.seccion is null))
   from public.programas_enviados e
   left join public.programas_alcances a on a.tenant=e.tenant and a.sigla=e.sigla and a.periodo=e.periodo
   where e.id=p_id and e.estado='pendiente');
end;
$$;

create or replace function public.programa_ia_reservar(p_id uuid,p_coordinado boolean,p_cupo integer,p_local boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 p public.programas_enviados%rowtype; a public.programas_alcances%rowtype;
 alcance integer; reclamo_id uuid;
 mes timestamptz:=date_trunc('month',now() at time zone 'America/Santiago') at time zone 'America/Santiago';
begin
 if not public.programa_ia_puede_leer(p_id) then raise exception 'Sin acceso' using errcode='42501'; end if;
 -- La lectura local (pdf.js) la confirma solo un Admin.
 if p_local and not public.programas_es_admin() then raise exception 'Sin acceso' using errcode='42501'; end if;
 if p_local is null or (not p_local and (p_cupo is null or p_cupo not between 1 and 1000)) then return jsonb_build_object('estado','cupo'); end if;
 select * into p from public.programas_enviados where id=p_id;
 if not found then return jsonb_build_object('estado','no_disponible'); end if;
 -- Quien no es Admin no elige el alcance: manda el registrado y, si no hay,
 -- con sección se lee solo esa sección.
 if not public.programas_es_admin() then
  p_coordinado:=coalesce((select x.coordinado from public.programas_alcances x where x.tenant=p.tenant and x.sigla=p.sigla and x.periodo=p.periodo),p.seccion is null);
 end if;
 if p.sigla is null then p_coordinado:=true; end if;
 if (not p_local and not p.autoriza_ia) or p_coordinado is null or (not p_coordinado and p.seccion is null) then return jsonb_build_object('estado','datos'); end if;
 p.sigla:=public.programa_ia_clave(p.id,p.sigla);
 perform pg_advisory_xact_lock(hashtextextended('programa-curso:'||p.tenant||':'||p.sigla||':'||p.periodo,0));
 perform 1 from public.programas_enviados where id=p_id and estado='pendiente' for update;
 if not found then return jsonb_build_object('estado','no_disponible'); end if;
 insert into public.programas_alcances(tenant,sigla,periodo,coordinado)
 values(p.tenant,p.sigla,p.periodo,p_coordinado) on conflict do nothing;
 select * into a from public.programas_alcances where tenant=p.tenant and sigla=p.sigla and periodo=p.periodo;
 if a.coordinado<>p_coordinado then return jsonb_build_object('estado','alcance'); end if;
 alcance:=case when a.coordinado then 0 else p.seccion end;
 if alcance is null then return jsonb_build_object('estado','datos'); end if;
 if alcance=any(a.secciones_catalogo) then return jsonb_build_object('estado','publicado'); end if;
 if exists(select 1 from public.programas_lecturas l where l.tenant=p.tenant and l.sigla=p.sigla and l.periodo=p.periodo and l.seccion=alcance)
  then return jsonb_build_object('estado','reservado'); end if;

 -- Cupo compartido por todos los moderadores y ramos. Incluye fallos
 -- ambiguos: un corte de red puede haber sido cobrado por el proveedor.
 if not p_local then
  perform pg_advisory_xact_lock(hashtextextended('programas-ia-mes:'||mes::date::text,0));
  if (select count(*) from public.programas_lecturas where not lectura_local and solicitada_at>=mes)>=p_cupo
   then return jsonb_build_object('estado','cupo'); end if;
 end if;
 insert into public.programas_lecturas(tenant,sigla,periodo,seccion,programa_id,lectura_local,via)
 values(p.tenant,p.sigla,p.periodo,alcance,p.id,p_local,
  case when p_local then 'local' when public.programas_es_admin() then 'admin' else 'estudiante' end)
 on conflict do nothing returning reclamo into reclamo_id;
 if reclamo_id is null then return jsonb_build_object('estado','reservado'); end if;
 return jsonb_build_object('estado','procesar','reclamo',reclamo_id);
end;
$$;

drop function if exists public.programa_ia_finalizar(uuid,jsonb);
create or replace function public.programa_ia_finalizar(p_reclamo uuid,p_propuesta jsonb,p_medicion jsonb default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare programa uuid;
begin
 -- El dueño solo cierra su propia lectura. Su propuesta queda privada para él
 -- y compartirla con otros sigue pasando por un Admin (programa_ia_publicar).
 if not public.programas_es_admin() and not exists(select 1 from public.programas_lecturas l
   join public.programas_enviados e on e.id=l.programa_id
   where l.reclamo=p_reclamo and e.user_id=auth.uid() and not l.lectura_local)
  then raise exception 'Sin acceso' using errcode='42501'; end if;
 -- Mismo orden que el borrado de la cuenta: primero el envío, después la lectura.
 select e.id into programa from public.programas_lecturas l
 join public.programas_enviados e on e.id=l.programa_id
 where l.reclamo=p_reclamo and e.estado='pendiente' for update of e;
 update public.programas_lecturas set estado=case when p_propuesta is null or programa is null then 'revision' else 'listo' end,
  terminada_at=now(),
  medicion=case when jsonb_typeof(p_medicion)='object' and octet_length(p_medicion::text)<=2000 then p_medicion end
 where reclamo=p_reclamo and estado='procesando';
 if not found then return false; end if;
 if p_propuesta is not null and programa is not null then
   insert into public.programas_propuestas(programa_id,propuesta) values(programa,p_propuesta);
 end if;
 return true;
end;
$$;

create or replace function public.programa_ia_vista(p_tenant text,p_sigla text,p_periodo text,p_seccion integer)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((
  select jsonb_build_object(
   'estado',case when l.publicada is not null then 'publicado'
     when pp.propuesta is not null and (e.user_id=auth.uid() or public.programas_es_admin()) then 'listo'
     when l.estado='revision' or e.id is null
       or (l.estado='procesando' and l.solicitada_at<now()-interval '5 minutes') then 'revision'
     when l.estado='procesando' and e.user_id=auth.uid() then 'procesando'
     else 'pendiente' end,
   'propuesta',coalesce(l.publicada,case when e.user_id=auth.uid() or public.programas_es_admin() then pp.propuesta end)
  )||case when public.programas_es_admin() then jsonb_build_object('programa_id',l.programa_id) else '{}'::jsonb end
  from public.programas_alcances a join public.programas_lecturas l using(tenant,sigla,periodo)
  left join public.programas_enviados e on e.id=l.programa_id and e.estado<>'descartado'
  left join public.programas_propuestas pp on pp.programa_id=e.id
  where auth.uid() is not null and a.tenant=p_tenant and a.sigla=upper(btrim(p_sigla)) and a.periodo=p_periodo
    and l.seccion=case when a.coordinado then 0 else p_seccion end
 ),'{}'::jsonb);
$$;

-- Para un ramo sin sigla, la ficha consulta por el envío propio.
create or replace function public.programa_ia_vista_envio(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((select public.programa_ia_vista(e.tenant,public.programa_ia_clave(e.id,e.sigla),e.periodo,e.seccion)
  from public.programas_enviados e where e.id=p_id and (e.user_id=auth.uid() or public.programas_es_admin())),'{}'::jsonb);
$$;
-- Qué hizo la persona con su propuesta: la abrió, la llevó al editor o la
-- guardó (y si la cambió antes). Solo el dueño y solo hacia adelante.
create or replace function public.programa_ia_uso(p_id uuid,p_evento text,p_editada boolean default null)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_evento is null or p_evento not in ('vista','editor','guardada') then return false; end if;
 update public.programas_lecturas l set
  vista_at=coalesce(l.vista_at,now()),
  editor_at=case when p_evento in ('editor','guardada') then coalesce(l.editor_at,now()) else l.editor_at end,
  guardada_at=case when p_evento='guardada' then coalesce(l.guardada_at,now()) else l.guardada_at end,
  editada=case when p_evento='guardada' and l.guardada_at is null then p_editada else l.editada end
 from public.programas_enviados e
 where l.programa_id=p_id and e.id=l.programa_id and e.user_id=auth.uid() and l.estado='listo';
 return found;
end;
$$;

-- Compartir la propuesta es independiente de marcar un envío publicado a mano.
create or replace function public.programa_ia_publicar(p_id uuid,p_motivo text)
returns boolean language plpgsql security definer set search_path='' as $$
declare candidata jsonb;
begin
 if not public.programas_es_admin() then raise exception 'Sin acceso' using errcode='42501'; end if;
 select propuesta into candidata from public.programas_propuestas where programa_id=p_id and propuesta->'importable'='true'::jsonb;
 if candidata is null then return false; end if;
 if not public.admin_revisar_programa(p_id,'publicado',p_motivo) then return false; end if;
 update public.programas_lecturas set publicada=candidata where programa_id=p_id and estado='listo';
 if not found then raise exception 'Falta la lectura del programa'; end if;
 return true;
end;
$$;

revoke all on function public.programa_ia_archivo(uuid),public.programa_ia_reservar(uuid,boolean,integer,boolean),public.programa_ia_finalizar(uuid,jsonb,jsonb),
 public.programa_ia_vista(text,text,text,integer),public.programa_ia_publicar(uuid,text),public.programa_ia_vista_envio(uuid),
 public.programa_ia_uso(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.programa_ia_archivo(uuid),public.programa_ia_reservar(uuid,boolean,integer,boolean),public.programa_ia_finalizar(uuid,jsonb,jsonb),
 public.programa_ia_vista(text,text,text,integer),public.programa_ia_publicar(uuid,text),public.programa_ia_vista_envio(uuid),
 public.programa_ia_uso(uuid,text,boolean) to authenticated;
revoke all on function public.programa_ia_puede_leer(uuid),public.programa_ia_clave(uuid,text) from public,anon,authenticated;
commit;
