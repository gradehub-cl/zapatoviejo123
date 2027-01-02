-- Dificultad real de un ramo según las notas finales de quienes lo cursaron
-- (Lucas, 2026-12-15). Comparación por semestre, por sección y por profesor,
-- y «cómo le fue a gente como tú»: quienes llegaron con un promedio parecido.
--
-- REAPLICABLE. Cloudflare Pages no ejecuta SQL: se aplica con
-- `node bin/sql-produccion.js aplicar supabase/ramo_dificultad.sql`.
-- Depende de profesores.sql y ramo_calificaciones.sql (profesor_normalizar,
-- profesor_coinciden, profesor_periodo_actual, ramo_docente_interno).
--
-- DE DÓNDE SALEN LAS NOTAS. No se le pide nada nuevo a la app: las notas
-- finales ya están en `user_ramos.data`, en los semestres archivados
-- (`historial[].ramos[]`): la nota oficial del portal si la anotó, la que puso
-- a mano en «semestres anteriores» (`avgOverride`) o la calculada al archivar
-- (`cierre.calculada`, ya redondeada como la U). Del semestre en curso solo
-- cuenta una nota oficial anotada: un promedio a medio camino no es una final.
-- Así sirve también con la app 1.0 y con todo lo que ya se archivó.
--
-- POR QUÉ UNA TABLA QUE SE REHACE UNA VEZ AL DÍA. Leer el JSON de todas las
-- cuentas en cada consulta sería caro; además, que el agregado cambie solo una
-- vez al día hace inútil mirar «antes y después» de que alguien archive su
-- semestre para despejarle la nota. Nadie lee la tabla desde el cliente.
--
-- PRIVACIDAD (revisión de seguridad 2026-12-14, «oráculo»): nada puede
-- permitir despejar una nota ajena.
--   1. Piso de DIEZ cuentas distintas en cada grupo publicado (ramo, semestre,
--      profesor, sección, tramo de promedio). Las opiniones usan cinco; una
--      nota es más sensible que una opinión. Bajo el piso el grupo no aparece,
--      y no se dice cuántos faltan.
--   2. Solo cuentan cuentas de 14 días o más y que no son de profesor, igual
--      que curso_posicion: una cuenta recién creada no entra al agregado.
--   3. Cifras gruesas: promedio a la décima, porcentajes de 5 en 5, el total
--      exacto solo del ramo entero. Ninguna RPC recibe una nota ni un promedio
--      del cliente, así que no hay nada que mover para preguntar de nuevo.
--   4. Un profesor oculto (profesor_ocultos) no aparece ni por nombre ni por
--      sección; sus notas sí suman al total del ramo, que no lo nombra.
--
-- ESCALA. Solo universidades con notas de 1 a 7. La USM usa 0 a 100 y queda
-- fuera hasta que el agregado sepa de escalas (ramo_finales_escala_valida).

create table if not exists public.ramo_finales (
  user_id    uuid not null references auth.users(id) on delete cascade,
  tenant     text not null,
  ramo_clave text not null,
  periodo    text not null check (periodo ~ '^20[0-9]{2}-[12v]$'),
  seccion    integer check (seccion between 1 and 999),
  nota       numeric(2,1) not null check (nota between 1.0 and 7.0),
  -- Promedio simple de sus finales ANTERIORES a este período, en la misma U.
  -- null con menos de tres ramos antes: no alcanza para decir «gente como tú».
  previo     numeric(3,2) check (previo between 1.0 and 7.0),
  primary key (user_id, tenant, ramo_clave, periodo)
);
create index if not exists ramo_finales_ramo_idx on public.ramo_finales (tenant, ramo_clave);
alter table public.ramo_finales enable row level security;
revoke all on public.ramo_finales from public, anon, authenticated;

-- UN RAMO, UNA CLAVE (medición en producción 2026-12-15). Los ramos agregados
-- antes de tener su sigla guardaron solo el nombre: Cálculo I quedaba en dos
-- grupos, 103 cuentas como «calculo i» y 38 como «mat1610», y el armador, que
-- pregunta por sigla, veía 38. Lo mismo en FEN (Métodos Matemáticos I: 67 y
-- 10). El nombre se traduce a la sigla con el mismo mapa que usa la app al
-- agregar un ramo (CREDITOS_UC y CREDITOS_FEN de src/data/creditos.js; un
-- test exige que esta lista sea igual) y, si no está ahí, con public.catalogo_uc
-- cuando el nombre tiene una sola sigla. Así «Cálculo I» sin sigla cuenta como
-- MAT1610, igual que en la app. Es dato del catálogo, no una regla de nota.
create table if not exists public.ramo_finales_alias (
  tenant text not null,
  nombre text not null,
  sigla  text not null,
  primary key (tenant, nombre)
);
alter table public.ramo_finales_alias enable row level security;
revoke all on public.ramo_finales_alias from public, anon, authenticated;
truncate public.ramo_finales_alias;
-- alias:inicio
insert into public.ramo_finales_alias (tenant, nombre, sigla) values
('uc','algebra lineal','mat1203'),
('uc','algebra lineal numerica','imt2111'),
('uc','analisis economico la experiencia chilena','eae1220'),
('uc','analisis estructural i','ice2114'),
('uc','analisis real','mat251i'),
('uc','analisis y diseno hidraulico','ich2124'),
('uc','antropologia y etica','med207a'),
('uc','aplicaciones matematicas para economia y negocios','eaf2010'),
('uc','arquitectura de computadores','iic2343'),
('uc','arquitectura de sistemas de software','iic2173'),
('uc','arquitectura sacra','ttf116'),
('uc','bases de datos','iic2413'),
('uc','bases de la practica profesional','med508a'),
('uc','bases fisicas de los procesos biologicos','bio152c'),
('uc','bases y fundamentos de la medicina i','med107a'),
('uc','bases y fundamentos de la medicina ii','med108a'),
('uc','bases y mecanismos de la enfermedad i','med214a'),
('uc','bases y mecanismos de la enfermedad ii','med310b'),
('uc','biologia de microorganismos','bio151e'),
('uc','bioquimica','qim117b'),
('uc','bioquimica y genetica molecular','bio228c'),
('uc','bioseparaciones','iiq2673'),
('uc','busquedas religiosas y cristianismo','ttf202'),
('uc','calculo cientifico i','mat2605'),
('uc','calculo i','mat1610'),
('uc','calculo ii','mat1620'),
('uc','calculo iii','mat1630'),
('uc','calidad del agua','ich2314'),
('uc','ciencia de los materiales','icm2403'),
('uc','circuitos electricos','iee2123'),
('uc','ciudad y paisaje i introduccion a la forma urbana y territorial','aqu0000'),
('uc','clinica i','med308a'),
('uc','clinica ii','med309a'),
('uc','clinica iii','med404a'),
('uc','competencia y mercado','eae2130'),
('uc','comportamiento organizacional','eaa1110'),
('uc','comunicaciones','iee2513'),
('uc','conocimiento cultura y tecnologia','iic2764'),
('uc','construccion de obras civiles','icc2424'),
('uc','contabilidad','eaa1210'),
('uc','contabilidad de costos','eaa2220'),
('uc','contabilidad gerencial','eaa2240'),
('uc','contabilidad y control de gestion','ics2613'),
('uc','control automatico','iee2613'),
('uc','control de sistemas mecanicos','icm2813'),
('uc','conversion de energia','icm2213'),
('uc','creer o no creer','ttf216'),
('uc','cristianismo y crisis ecologica','ttf222'),
('uc','desafios de la ingenieria','ing1004'),
('uc','dinamica','fis1514'),
('uc','dinamica de sistemas mecanicos','icm2803'),
('uc','dinamica y control de procesos','iiq2313'),
('uc','direccion de personas','eaa2110'),
('uc','diseno colaborativo en aic arquitectura ingenieria y construccion capstone','ing2983'),
('uc','diseno de procesos quimicos capstone','iiq2243'),
('uc','diseno de reactores','iiq2113'),
('uc','diseno de sistemas roboticos capstone','irb2002'),
('uc','diseno detallado de software','iic2113'),
('uc','diseno electrico capstone','iee2913'),
('uc','diseno en ingenieria biologica capstone','ibm2222'),
('uc','diseno en ingenieria biomedica i capstone','ibm2122'),
('uc','diseno en ingenieria biomedica ii capstone','ibm2123'),
('uc','diseno estructural','ice2403'),
('uc','diseno mecanico','icm2022'),
('uc','doctrina social de la iglesia','ttf207'),
('uc','econometria','eae2510'),
('uc','ecuaciones diferenciales','mat1640'),
('uc','el padrenuestro la oracion de jesus','ttf206'),
('uc','electricidad y magnetismo','fis1533'),
('uc','electronica','iee2413'),
('uc','empresas y legislacion','eaa2230'),
('uc','es necesaria la iglesia','ttf217'),
('uc','esperanza cristiana muerte y mas alla','ttf118'),
('uc','espiritualidad laical y cultura moderna','ttf213'),
('uc','estatica','ice2006'),
('uc','estrategia competitiva','eaa2420'),
('uc','estrategia de la organizacion','eaa2410'),
('uc','estratigrafia y procesos sedimentarios y volcanicos','ice2022'),
('uc','estructuras de acero','ice2533'),
('uc','estructuras de datos y algoritmos','iic2133'),
('uc','etica economia y empresa','eti209'),
('uc','evaluacion ambiental de proyectos capstone','ich2103'),
('uc','existencia humana y la busqueda de sentido','ttf219'),
('uc','experiencia creyente y secularismo','ttf210'),
('uc','fe y ciencia','ttf225'),
('uc','fe y razon una perspectiva historica','ttf208'),
('uc','fenomenos de transporte','iiq2003'),
('uc','filosofia para que','fil2001'),
('uc','fisicoquimica','iiq2043'),
('uc','fisiologia','bio135c'),
('uc','flujo en redes','ict2233'),
('uc','fundamentos de finanzas','eaa1220'),
('uc','fundamentos de geotecnia','ice2604'),
('uc','fundamentos de marketing','eaa2310'),
('uc','fundamentos de robotica','irb2001'),
('uc','geoestadistica','imm2033'),
('uc','geofisica general','ice2630'),
('uc','geologia de campo i capstone','ice2026'),
('uc','geologia de campo ii capstone','ice2027'),
('uc','geologia estructural y tectonica','ice2633'),
('uc','geologia y geodinamica andina','ice2024'),
('uc','geoquimica y petrogenesis','ice2025'),
('uc','hidrologia','ich2204'),
('uc','hormigon armado','ice2413'),
('uc','inferencia estadistica','eyp2114'),
('uc','ingenieria ambiental','ich2304'),
('uc','ingenieria antisismica','ice2703'),
('uc','ingenieria de construccion','icc2304'),
('uc','ingenieria de sistemas de transporte','ict2904'),
('uc','ingenieria de software','iic2143'),
('uc','ingenieria hidraulica','ich2114'),
('uc','ingenieria vial','icc2514'),
('uc','inmunologia y genetica','med208a'),
('uc','instalaciones en edificios','icc2312'),
('uc','integrado ciencias medicas i','med110a'),
('uc','integrado ciencias medicas ii','med209a'),
('uc','integrado ciencias medicas iii','med210a'),
('uc','integrado ciencias medicas iv','med311a'),
('uc','integrado ciencias medicas v','med312a'),
('uc','integrado ciencias medicas vi','med405a'),
('uc','integrado ciencias medicas vii','med406a'),
('uc','integrado ciencias medicas viii','med509a'),
('uc','integrado quirurgico','med407a'),
('uc','inteligencia artificial','iic2613'),
('uc','internado de dermatologia','med611a'),
('uc','internado de neuropsiquiatria clinica','med608a'),
('uc','internado de oftalmologia','med609a'),
('uc','internado de otorrinolaringologia','med607a'),
('uc','internado de profundizacion','med612a'),
('uc','internado medicina familiar','med605a'),
('uc','introduccion a la arquitectura','aqh0000'),
('uc','introduccion a la economia','ics1513'),
('uc','introduccion a la geologia fisica','ice2623'),
('uc','introduccion a la macroeconomia','eae1210'),
('uc','introduccion a la microeconomia','eae1110'),
('uc','introduccion a la programacion','iic1103'),
('uc','introduccion al algebra lineal','mat1279'),
('uc','investigacion innovacion y emprendimiento','ing2030'),
('uc','la belleza de la fragilidad humana','ttf109'),
('uc','la biblia de jesus','ttf036'),
('uc','laboratorio de dinamica','fis0154'),
('uc','laboratorio de electricidad y magnetismo','fis0153'),
('uc','laboratorio de electronica analogica y digital','iee2473'),
('uc','laboratorio de mediciones electricas','iee2183'),
('uc','laboratorio de termodinamica','fis0152'),
('uc','lectura contemporanea de la biblia','ttf218'),
('uc','macroeconomia i','eae2210'),
('uc','macroeconomia ii','eae2220'),
('uc','maquinas electricas','iee2213'),
('uc','marketing analytics','eaa2320'),
('uc','matematicas discretas','iic1253'),
('uc','materiales de ingenieria civil','icc2105'),
('uc','mecanica de fluidos','ich1104'),
('uc','mecanica de rocas para mineria','imm2083'),
('uc','mecanica de solidos','ice2313'),
('uc','mecanica de suelos','ice2614'),
('uc','medicina adulto','med409a'),
('uc','metodos bayesianos','eyp280i'),
('uc','metodos de optimizacion','ics2121'),
('uc','metodos geofisicos para ingenieria','ice2643'),
('uc','microeconomia','ics2523'),
('uc','microeconomia i','eae2110'),
('uc','microeconomia ii','eae2120'),
('uc','mineralogia y petrologia','ice2028'),
('uc','mineria a cielo abierto','imm2013'),
('uc','mineria subterranea','imm2043'),
('uc','mineria sustentable','imm2073'),
('uc','modelos de demanda de transporte','ict2213'),
('uc','modelos de procesos','iic2733'),
('uc','modelos de trafico','ict2223'),
('uc','modelos estocasticos','ics2123'),
('uc','morfologia i','med111a'),
('uc','morfologia iii','med213a'),
('uc','operaciones unitarias i','iiq2013'),
('uc','operaciones unitarias ii','iiq2023'),
('uc','optimizacion','ics1113'),
('uc','optimizacion honors','ics113h'),
('uc','organizacion y comportamiento en la empresa','ics2813'),
('uc','para pensar la muerte','ttf211'),
('uc','pediatria y cirugia infantil','med504b'),
('uc','planificacion y control de proyectos','icc2204'),
('uc','practica i','ing1001'),
('uc','practica social','eaf2500'),
('uc','principios de tratamiento de agua','ich2604'),
('uc','probabilidad y estadistica','eaa1510'),
('uc','probabilidades y estadistica','eyp1113'),
('uc','procesos de manufactura','icm2503'),
('uc','procesos metalurgicos','imm2053'),
('uc','procesos mineralurgicos','imm2023'),
('uc','procesos quimicos','iiq2133'),
('uc','procesos superficiales y peligros geologicos','ice2029'),
('uc','programacion avanzada','iic2233'),
('uc','proyecto de diseno estructural y geotecnico','ice2880'),
('uc','proyecto de diseno mecanico capstone','icm2026'),
('uc','proyecto de especialidad','iic2154'),
('uc','psicologia medica','med109a'),
('uc','quien es jesus de nazareth','ttf205'),
('uc','quimica organica fundamental','qim200'),
('uc','quimica para ingenieria','qim100e'),
('uc','razonamiento matematico','mat1033'),
('uc','recursos y exploracion geologica','ice2640'),
('uc','religion y politica','ttf226'),
('uc','residuos solidos y peligrosos','iiq2363'),
('uc','senales y sistemas','iee2103'),
('uc','sistemas de informacion','iic2713'),
('uc','sistemas digitales','iee2713'),
('uc','sistemas operativos y redes','iic2333'),
('uc','taller de formacion y representacion i','aqt0000'),
('uc','taller de ingenieria de transporte capstone','ict2154'),
('uc','taller de investigacion operativa capstone','ics2122'),
('uc','taller de matematicas aplicadas capstone','imt2116'),
('uc','taller de mejoramiento en ingenieria de construccion','icc2904'),
('uc','taller de obras hidraulicas','ich2574'),
('uc','taller de planificacion minera capstone','imm2583'),
('uc','tecnologias de informacion en construccion','icc2913'),
('uc','tecnologias y aplicaciones web','iic2513'),
('uc','teologia del cuerpo humano','ttf220'),
('uc','teologia feminista un signo de los tiempos','ttf232'),
('uc','teologia y ecologia','ttf215'),
('uc','teologia y literatura','ttf233'),
('uc','teoria de integracion','mat253i'),
('uc','teoria electromagnetica','iee2113'),
('uc','teoria financiera','eaa2210'),
('uc','termodinamica','fis1523'),
('uc','topografia y geoinformacion aplicada','icc2414'),
('uc','transferencia de calor','icm2223'),
('uc','virgen maria y feminismo dialogo o confrontacion','ttf115'),
('fen','comunicacion','com1005'),
('fen','comunicacion ii','com3005'),
('fen','contabilidad','con1005'),
('fen','contabilidad empresarial i','con3005'),
('fen','contabilidad empresarial ii','con3505'),
('fen','economia aplicada','mic2505'),
('fen','economia para los negocios','neg3005'),
('fen','estadistica i','mes2005'),
('fen','estadistica ii','mes2505'),
('fen','finanzas','fin2505'),
('fen','finanzas i','fin3505'),
('fen','finanzas ii','fin4505'),
('fen','gestion de personas','gep1505'),
('fen','gestion de personas i','gep3005'),
('fen','gestion de personas ii','gep4505'),
('fen','ingles iv','idi3506'),
('fen','introduccion a la macroeconomia','mac2005'),
('fen','introduccion a la microeconomia','mic1505'),
('fen','introduccion al pensamiento economico y politico','csh2005'),
('fen','marketing','mkt2005'),
('fen','marketing i','mkt3505'),
('fen','marketing ii','mkt4505'),
('fen','metodos cuantitativos','mec3005'),
('fen','metodos cuantitativos i','mec3005'),
('fen','metodos matematicos i','mem1005'),
('fen','metodos matematicos ii','mem1505'),
('fen','metodos matematicos iii','mem2005'),
('fen','metodos matematicos iv','mem2505'),
('fen','negocios i','neg3510'),
('fen','negocios ii','neg4005'),
('fen','negocios iii','neg4505'),
('fen','razonamiento basado en datos','gin2505'),
('fen','taller de negocios','neg3505'),
('fen','tecnologia y sistemas de informacion','gin1505');
-- alias:fin

create or replace function public.ramo_finales_piso()
returns integer language sql immutable set search_path = '' as $$ select 10; $$;

create or replace function public.ramo_finales_escala_valida(p_tenant text)
returns boolean language sql immutable set search_path = '' as $$
  select p_tenant is not null and p_tenant ~ '^[a-z]{2,12}$' and p_tenant <> 'usm' and p_tenant not like 'pe%';
$$;

-- «2026-1», «2026-2», «TAV 2027» o «Verano 2027» → código del servidor.
create or replace function public.ramo_finales_periodo(p_label text)
returns text language sql immutable set search_path = '' as $$
  select case
    when btrim(coalesce(p_label,'')) ~ '^[0-9]{4}\s*-\s*[12]$'
      then substr(btrim(p_label),1,4)||'-'||right(btrim(p_label),1)
    when btrim(coalesce(p_label,'')) ~* '^(tav|verano)\s+[0-9]{4}$'
      then right(btrim(p_label),4)||'-v'
    when btrim(coalesce(p_label,'')) ~ '^[0-9]{4}-v$' then btrim(p_label)
  end;
$$;

-- Orden cronológico: el verano de 2027 va entre 2026-2 y 2027-1.
create or replace function public.ramo_finales_orden(p_periodo text)
returns integer language sql immutable set search_path = '' as $$
  select substr(p_periodo,1,4)::int*3 + case right(p_periodo,1) when 'v' then 0 when '1' then 1 else 2 end;
$$;

-- Un número de 1 a 7 guardado como número JSON, o null.
create or replace function public.ramo_finales_numero(p jsonb)
returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p)='number' and (p::text)::numeric between 1.0 and 7.0
    then round((p::text)::numeric, 1) end;
$$;

-- La final de un ramo, con la misma prioridad que notaRamoParaResumen.
-- `p_archivado` falso: semestre en curso, solo vale la oficial anotada.
create or replace function public.ramo_finales_nota(r jsonb, p_archivado boolean)
returns numeric language sql immutable set search_path = '' as $$
  select coalesce(
    public.ramo_finales_numero(r->'notaOficial'),
    case when p_archivado and coalesce(r->>'cierreIncompleto','false') <> 'true' then coalesce(
      public.ramo_finales_numero(r->'avgOverride'),
      public.ramo_finales_numero(r->'cierre'->'calculada')) end);
$$;

-- La misma clave que claveCalificarRamo y ramo_calificacion_contexto (sigla,
-- ramoKey o nombre, normalizado), para que la hoja «Cómo es este ramo» lea
-- opiniones y notas con la misma llave. En UC la sigla del cierre (la del
-- catálogo) gana al ramoKey, que en ramos antiguos guardó el nombre.
create or replace function public.ramo_finales_clave(r jsonb)
returns text language sql immutable set search_path = '' as $$
  select nullif(public.profesor_normalizar(coalesce(nullif(r->>'sigla',''), nullif(r->'cierre'->>'sigla',''),
    nullif(r->'origen'->>'ramoKey',''), r->>'nombre')), '');
$$;

create or replace function public.ramo_finales_refrescar()
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  create temporary table if not exists ramo_finales_nuevas (like public.ramo_finales) on commit drop;
  truncate ramo_finales_nuevas;
  -- Nombre → sigla: primero el mapa de la app, después el catálogo UC (arriba).
  create temporary table if not exists ramo_finales_siglas (tenant text, nombre text, sigla text, primary key (tenant, nombre)) on commit drop;
  truncate ramo_finales_siglas;
  insert into ramo_finales_siglas select tenant, nombre, sigla from public.ramo_finales_alias;
  if to_regclass('public.catalogo_uc') is not null then
    execute 'insert into ramo_finales_siglas
      select ''uc'', public.profesor_normalizar(c.nombre), min(public.profesor_normalizar(c.sigla))
      from public.catalogo_uc c group by 2 having count(distinct c.sigla) = 1
      on conflict (tenant, nombre) do nothing';
  end if;
  insert into ramo_finales_nuevas (user_id, tenant, ramo_clave, periodo, seccion, nota, previo)
  with docs as materialized (
    select u.user_id, u.data from public.user_ramos u
    join auth.users au on au.id = u.user_id
    where au.created_at <= now() - interval '14 days'
      and coalesce(u.dato_tipo_cuenta, '') <> 'profesor'
  ),
  ramos as (
    select d.user_id, coalesce(nullif(r->'origen'->>'tenant',''), nullif(r->'cierre'->>'tenant',''), d.data->>'tenant') as tenant,
      r, public.ramo_finales_periodo(h->>'label') as periodo, true as archivado
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'historial')='array' then d.data->'historial' else '[]'::jsonb end) h,
      jsonb_array_elements(case when jsonb_typeof(h->'ramos')='array' then h->'ramos' else '[]'::jsonb end) r
    union all
    select d.user_id, d.data->>'tenant', r,
      case when r->>'periodo' ~ '^20[0-9]{2}-[12v]$' then r->>'periodo' else public.profesor_periodo_actual() end, false
    from docs d,
      jsonb_array_elements(case when jsonb_typeof(d.data->'ramos')='array' then d.data->'ramos' else '[]'::jsonb end) r
    where coalesce(nullif(r->'origen'->>'tenant',''), d.data->>'tenant') = d.data->>'tenant'
  ),
  finales as (
    -- Un ramo repetido en el mismo período (archivado y todavía en curso, o
    -- duplicado) cuenta una vez: gana el archivado.
    select distinct on (x.user_id, x.tenant, x.clave, x.periodo) x.*
    from (select ra.user_id, ra.tenant, case when public.ramo_finales_clave(ra.r) !~ '[0-9]'
              then coalesce((select m.sigla from ramo_finales_siglas m where m.tenant = ra.tenant and m.nombre = public.ramo_finales_clave(ra.r)),
                            public.ramo_finales_clave(ra.r))
              else public.ramo_finales_clave(ra.r) end as clave, ra.periodo,
            case when ra.r->>'seccion' ~ '^[0-9]{1,3}$' and (ra.r->>'seccion')::int between 1 and 999
              then (ra.r->>'seccion')::int end as seccion,
            public.ramo_finales_nota(ra.r, ra.archivado) as nota, ra.archivado
          from ramos ra) x
    where x.nota is not null and x.clave is not null and x.periodo is not null
      and public.ramo_finales_escala_valida(x.tenant)
      -- Un período futuro es una errata: a lo más el verano que viene.
      and public.ramo_finales_orden(x.periodo) <= public.ramo_finales_orden(public.profesor_periodo_actual()) + 1
    order by x.user_id, x.tenant, x.clave, x.periodo, x.archivado desc
  )
  select f.user_id, f.tenant, f.clave, f.periodo, f.seccion, f.nota,
    (select case when count(*) >= 3 then round(avg(a.nota), 2) end
     from finales a where a.user_id = f.user_id and a.tenant = f.tenant
       and public.ramo_finales_orden(a.periodo) < public.ramo_finales_orden(f.periodo))
  from finales f;

  -- Se reemplaza entera en una transacción: quien consulta ve la de ayer o la
  -- de hoy, nunca una a medias. Lo que alguien borró de su cuenta sale acá.
  delete from public.ramo_finales;
  insert into public.ramo_finales select * from ramo_finales_nuevas;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Un grupo de notas: total, promedio, cuántos aprueban, en qué tramo quedan y
-- cuánto se alejan de su propio promedio. Bajo el piso, null.
create or replace function public.ramo_finales_bloque(p_filas jsonb, p_con_detalle boolean default false)
returns jsonb language sql immutable set search_path = '' as $$
  with f as materialized (
    select x->>'u' as u, (x->>'nota')::numeric as nota, nullif(x->>'previo','')::numeric as previo
    from jsonb_array_elements(case when jsonb_typeof(p_filas)='array' then p_filas else '[]'::jsonb end) x
  ),
  conprevio as (select * from f where previo is not null)
  select case when (select count(distinct u) from f) < public.ramo_finales_piso() then null else
    jsonb_build_object(
      'total', (select count(*) from f),
      'promedio', (select round(avg(nota), 1) from f),
      'aprueban', (select (round(20.0 * count(*) filter (where nota >= 4.0) / count(*)) * 5)::int from f),
      -- Cuánto sacan respecto de su propio promedio de antes: la dificultad
      -- descontando quién lo toma. Solo si hay piso entre quienes traen previo.
      'diferencia', (select case when count(distinct u) >= public.ramo_finales_piso()
                       then round(avg(nota - previo), 1) end from conprevio))
    || case when not p_con_detalle then '{}'::jsonb else jsonb_build_object(
      'tramos', (select jsonb_agg(jsonb_build_object('tramo', t.id,
          'pct', (round(20.0 * (select count(*) from f where nota >= t.desde and nota < t.hasta) / (select count(*) from f)) * 5)::int)
          order by t.id)
        from (values (1, 1.0, 4.0), (2, 4.0, 5.0), (3, 5.0, 6.0), (4, 6.0, 7.01)) t(id, desde, hasta)))
    end
  end;
$$;

-- La hoja «Cómo es este ramo». Todo lo publicado pasa por ramo_finales_bloque.
create or replace function public.ramo_dificultad(p_tenant text, p_ramo_clave text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tenant text := lower(btrim(coalesce(p_tenant, '')));
  v_clave text := public.profesor_normalizar(p_ramo_clave);
  resultado jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not public.ramo_finales_escala_valida(v_tenant) or char_length(v_clave) not between 1 and 200 then
    return jsonb_build_object('disponible', false);
  end if;
  with filas as materialized (
    select f.* from public.ramo_finales f where f.tenant = v_tenant and f.ramo_clave = v_clave
  ),
  contextos as materialized (
    select c.seccion, c.periodo, public.ramo_docente_interno(v_tenant, v_clave, c.seccion, c.periodo) as docente
    from (select distinct seccion, periodo from filas where seccion is not null) c
  ),
  con_docente as materialized (
    select x.*, case when not x.oculto then x.docente_interno end as docente
    from (select f.*, c.docente as docente_interno, c.docente is not null and exists (
            select 1 from public.profesor_ocultos o where o.tenant = v_tenant and public.profesor_coinciden(o.nombre, c.docente)) as oculto
          from filas f left join contextos c on c.seccion = f.seccion and c.periodo = f.periodo) x
  ),
  general as (
    select public.ramo_finales_bloque((select jsonb_agg(jsonb_build_object('u', user_id, 'nota', nota, 'previo', previo)) from filas), true) as b
  ),
  -- Cada fila cae en una llave por familia: semestre, profesor, sección y
  -- tramo de promedio previo. Tramos fijos: nadie elige el corte, así que no
  -- se puede mover para aislar a una persona. La app marca el tramo de quien
  -- mira. La sección de un profesor oculto queda sin llave.
  por_familia as materialized (
    select d.user_id, d.nota, d.previo, d.periodo, d.seccion, d.docente, v.familia, v.llave
    from con_docente d cross join lateral (values
      ('periodos', d.periodo),
      ('docentes', public.profesor_normalizar(d.docente)),
      ('secciones', case when d.seccion is not null and not d.oculto then d.periodo || '#' || d.seccion end),
      ('como_tu', case when d.previo is null then null when d.previo < 5.0 then '1' when d.previo < 5.5 then '2'
                       when d.previo < 6.0 then '3' else '4' end)) v(familia, llave)
  ),
  grupos as materialized (
    select g.familia, g.llave, min(g.periodo) as periodo, min(g.seccion) as seccion, min(g.docente) as docente,
      public.ramo_finales_bloque(jsonb_agg(jsonb_build_object('u', g.user_id, 'nota', g.nota, 'previo', g.previo))) as b
    from por_familia g where g.llave is not null group by g.familia, g.llave
  ),
  -- CONTRA LA RESTA. Si el ramo tiene 11 personas y un profesor muestra 10,
  -- la undécima se despeja restando. Una familia se publica solo si lo que
  -- queda fuera de sus grupos visibles es nadie o al menos el piso.
  familias as (
    select f.familia from (select distinct familia from por_familia) f
    where (select count(distinct r.user_id) from por_familia r
           where r.familia = f.familia and not exists (
             select 1 from grupos g where g.familia = r.familia and g.llave = r.llave and g.b is not null))
          not between 1 and public.ramo_finales_piso() - 1
  ),
  visibles as (
    select g.* from grupos g where g.b is not null and g.familia in (select familia from familias)
  )
  select case when (select b from general) is null then jsonb_build_object('disponible', false)
  else jsonb_build_object('disponible', true) || (select b from general) || jsonb_build_object(
    'periodos', (select coalesce(jsonb_agg(jsonb_build_object('periodo', periodo) || b
                  order by public.ramo_finales_orden(periodo) desc), '[]'::jsonb) from visibles where familia = 'periodos'),
    'docentes', (select coalesce(jsonb_agg(jsonb_build_object('nombre', docente) || b order by docente), '[]'::jsonb)
                 from visibles where familia = 'docentes'),
    'secciones', (select coalesce(jsonb_agg(jsonb_build_object('periodo', periodo, 'seccion', seccion, 'docente', docente) || b
                  order by public.ramo_finales_orden(periodo) desc, seccion), '[]'::jsonb) from visibles where familia = 'secciones'),
    'como_tu', (select coalesce(jsonb_agg(jsonb_build_object('tramo', llave::int) || b order by llave), '[]'::jsonb)
                from visibles where familia = 'como_tu'))
  end into resultado;
  return resultado;
end;
$$;

-- Lo breve, para varios ramos a la vez (la lista del armador): promedio,
-- cuántos aprueban y la diferencia. Hasta 30 claves por llamada.
create or replace function public.ramos_dificultad_breve(p_tenant text, p_claves text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_tenant text := lower(btrim(coalesce(p_tenant, ''))); resultado jsonb;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if not public.ramo_finales_escala_valida(v_tenant) or p_claves is null or cardinality(p_claves) > 30 then
    return '[]'::jsonb;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('clave', x.pedida) || x.b), '[]'::jsonb) into resultado
  from (
    select c.pedida, public.ramo_finales_bloque((select jsonb_agg(jsonb_build_object('u', f.user_id, 'nota', f.nota, 'previo', f.previo))
      from public.ramo_finales f where f.tenant = v_tenant and f.ramo_clave = c.clave)) as b
    from (select distinct p as pedida, public.profesor_normalizar(p) as clave from unnest(p_claves) p
          where char_length(public.profesor_normalizar(p)) between 1 and 200) c
  ) x where x.b is not null;
  return resultado;
end;
$$;

revoke all on function public.ramo_finales_piso() from public, anon, authenticated;
revoke all on function public.ramo_finales_escala_valida(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_periodo(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_orden(text) from public, anon, authenticated;
revoke all on function public.ramo_finales_numero(jsonb) from public, anon, authenticated;
revoke all on function public.ramo_finales_nota(jsonb, boolean) from public, anon, authenticated;
revoke all on function public.ramo_finales_clave(jsonb) from public, anon, authenticated;
revoke all on function public.ramo_finales_refrescar() from public, anon, authenticated;
revoke all on function public.ramo_finales_bloque(jsonb, boolean) from public, anon, authenticated;
revoke all on function public.ramo_dificultad(text, text) from public, anon, authenticated;
revoke all on function public.ramos_dificultad_breve(text, text[]) from public, anon, authenticated;
grant execute on function public.ramo_dificultad(text, text) to authenticated;
grant execute on function public.ramos_dificultad_breve(text, text[]) to authenticated;

-- Primera carga, y después todos los días a las 5:00 de Chile (8:00 UTC).
-- Nombre estable: reaplicar actualiza el trabajo en vez de duplicarlo.
select public.ramo_finales_refrescar();
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('gradehub-ramo-finales', '0 8 * * *', 'select public.ramo_finales_refrescar()');
  else
    raise notice 'pg_cron no está activo: ramo_finales no se va a refrescar sola (Database → Extensions).';
  end if;
end $$;
