-- Consultas de solo lectura para el SQL Editor de administración.
-- Ejecutar cada bloque por separado y exportar su resultado como JSON.
-- No instala funciones ni modifica perfiles, reportes o fechas.
-- Los nombres de universidad salen de TENANTS (src/data/universidades.js):
-- al sumar una universidad, actualizar las dos listas (lo exige
-- tests/consultas-reportes.test.js).

-- 1. Pautas compartidas: conserva las columnas del export existente y agrega
-- al final carrera_mostrada y carrera_fuente.
-- universidad sale del tenant DEL REPORTE, no del nombre histórico del perfil
-- ni de la universidad actual de la cuenta.
-- carrera es la histórica del reporte (desde #935 los reportes nuevos la
-- guardan en null). carrera_mostrada usa la histórica si está; si falta y el
-- perfil actual es de la misma universidad del reporte, usa la carrera
-- declarada en el perfil, marcada como «Carrera actual del perfil». Si la
-- universidad no coincide, queda sin informar. No escribe nada.
-- Ordena por la última actualización (una edición reciente sube) y conserva
-- created_at como fecha original del envío.
with
  universidades(tenant, nombre) as (
    -- Generado de TENANTS (src/data/universidades.js); el test lo compara.
    values
      ('fen', 'U. de Chile'),
      ('uc', 'U. Católica'),
      ('uai', 'U. Adolfo Ibáñez'),
      ('uandes', 'U. de los Andes'),
      ('udd', 'U. del Desarrollo'),
      ('udp', 'U. Diego Portales'),
      ('unab', 'U. Andrés Bello'),
      ('uach', 'U. Austral de Chile'),
      ('uac', 'U. de Aconcagua'),
      ('uah', 'U. Alberto Hurtado'),
      ('uahc', 'U. Academia de Humanismo Cristiano'),
      ('uda', 'U. de Atacama'),
      ('uay', 'U. de Aysén'),
      ('uautonoma', 'U. Autónoma de Chile'),
      ('ubo', 'U. Bernardo O’Higgins'),
      ('ubio', 'U. del Bío-Bío'),
      ('ubolivariana', 'U. Bolivariana'),
      ('ucen', 'U. Central de Chile'),
      ('ucm', 'U. Católica del Maule'),
      ('ucn', 'U. Católica del Norte'),
      ('ucsc', 'U. Católica de la Santísima Concepción'),
      ('ucsh', 'U. Católica Cardenal Raúl Silva Henríquez'),
      ('uct', 'U. Católica de Temuco'),
      ('udec', 'U. de Concepción'),
      ('udalba', 'U. del Alba'),
      ('udla', 'U. de Las Américas'),
      ('uft', 'U. Finis Terrae'),
      ('ufro', 'U. de La Frontera'),
      ('ugm', 'U. Gabriela Mistral'),
      ('ula', 'U. de Los Lagos'),
      ('ulaleones', 'U. Los Leones'),
      ('ulrep', 'U. La República'),
      ('umag', 'U. de Magallanes'),
      ('umayor', 'U. Mayor'),
      ('umc', 'U. Miguel de Cervantes'),
      ('umce', 'U. Metropolitana de Ciencias de la Educación'),
      ('unach', 'U. Adventista de Chile'),
      ('uniacc', 'U. de Artes, Ciencias y Comunicación'),
      ('unap', 'U. Arturo Prat'),
      ('uoh', 'U. de O’Higgins'),
      ('upla', 'U. de Playa Ancha de Ciencias de la Educación'),
      ('pucv', 'Pontificia Universidad Católica de Valparaíso'),
      ('usach', 'U. de Santiago de Chile'),
      ('usek', 'U. SEK'),
      ('userena', 'U. de La Serena'),
      ('usm', 'U. Técnica Federico Santa María'),
      ('uss', 'U. San Sebastián'),
      ('ust', 'U. Santo Tomás'),
      ('uta', 'U. de Tarapacá'),
      ('utal', 'U. de Talca'),
      ('utem', 'U. Tecnológica Metropolitana'),
      ('uantof', 'U. de Antofagasta'),
      ('uv', 'U. de Valparaíso'),
      ('uvm', 'U. de Viña del Mar'),
      ('duoc', 'Duoc UC'),
      ('inacap', 'INACAP'),
      ('aiep', 'IP AIEP'),
      ('ipst', 'IP Santo Tomás'),
      ('ipchile', 'IP Chile'),
      ('iacc', 'IP IACC'),
      ('pepucp', 'Pontificia Universidad Católica del Perú'),
      ('peulima', 'U. de Lima'),
      ('peup', 'U. del Pacífico'),
      ('peutp', 'U. Tecnológica del Perú'),
      ('peupc', 'U. Peruana de Ciencias Aplicadas'),
      ('otra', 'Otra institución')
  )
select
  cr.id,
  cr.created_at,
  cr.updated_at,
  cr.user_id,
  p.nombre,
  u.nombre as universidad,
  cr.tenant,
  cr.carrera,
  cr.ramo,
  cr.ramo_sigla,
  cr.ramo_norm,
  cr.nota,
  cr.estructura,
  case
    when nullif(trim(cr.carrera), '') is not null then cr.carrera
    when p.universidad = cr.tenant then nullif(trim(p.carrera), '')
  end as carrera_mostrada,
  case
    when nullif(trim(cr.carrera), '') is not null then 'Carrera del reporte'
    when p.universidad = cr.tenant and nullif(trim(p.carrera), '') is not null
      then 'Carrera actual del perfil'
  end as carrera_fuente
from public.catalog_reports as cr
left join public.profiles as p
  on p.id = cr.user_id
left join universidades as u -- Un tenant desconocido no permite afirmar una universidad.
  on u.tenant = cr.tenant
order by coalesce(cr.updated_at, cr.created_at) desc, cr.created_at desc, cr.id;

-- 2. Diferencias con el programa: los mensajes de Admin > Usuarios.
-- Son otra tabla, no las pautas compartidas de la consulta anterior.
-- La bandeja muestra los últimos 50, sin estado leído/pendiente/resuelto:
-- volver a ver uno no significa que se haya enviado de nuevo.
-- created_at es la fecha original; fecha_envio_chile facilita leerla sin
-- confundir UTC con el día local. No se filtra por «hoy» ni por updated_at.
with
  universidades(tenant, nombre) as (
    -- Generado de TENANTS (src/data/universidades.js); el test lo compara.
    values
      ('fen', 'U. de Chile'),
      ('uc', 'U. Católica'),
      ('uai', 'U. Adolfo Ibáñez'),
      ('uandes', 'U. de los Andes'),
      ('udd', 'U. del Desarrollo'),
      ('udp', 'U. Diego Portales'),
      ('unab', 'U. Andrés Bello'),
      ('uach', 'U. Austral de Chile'),
      ('uac', 'U. de Aconcagua'),
      ('uah', 'U. Alberto Hurtado'),
      ('uahc', 'U. Academia de Humanismo Cristiano'),
      ('uda', 'U. de Atacama'),
      ('uay', 'U. de Aysén'),
      ('uautonoma', 'U. Autónoma de Chile'),
      ('ubo', 'U. Bernardo O’Higgins'),
      ('ubio', 'U. del Bío-Bío'),
      ('ubolivariana', 'U. Bolivariana'),
      ('ucen', 'U. Central de Chile'),
      ('ucm', 'U. Católica del Maule'),
      ('ucn', 'U. Católica del Norte'),
      ('ucsc', 'U. Católica de la Santísima Concepción'),
      ('ucsh', 'U. Católica Cardenal Raúl Silva Henríquez'),
      ('uct', 'U. Católica de Temuco'),
      ('udec', 'U. de Concepción'),
      ('udalba', 'U. del Alba'),
      ('udla', 'U. de Las Américas'),
      ('uft', 'U. Finis Terrae'),
      ('ufro', 'U. de La Frontera'),
      ('ugm', 'U. Gabriela Mistral'),
      ('ula', 'U. de Los Lagos'),
      ('ulaleones', 'U. Los Leones'),
      ('ulrep', 'U. La República'),
      ('umag', 'U. de Magallanes'),
      ('umayor', 'U. Mayor'),
      ('umc', 'U. Miguel de Cervantes'),
      ('umce', 'U. Metropolitana de Ciencias de la Educación'),
      ('unach', 'U. Adventista de Chile'),
      ('uniacc', 'U. de Artes, Ciencias y Comunicación'),
      ('unap', 'U. Arturo Prat'),
      ('uoh', 'U. de O’Higgins'),
      ('upla', 'U. de Playa Ancha de Ciencias de la Educación'),
      ('pucv', 'Pontificia Universidad Católica de Valparaíso'),
      ('usach', 'U. de Santiago de Chile'),
      ('usek', 'U. SEK'),
      ('userena', 'U. de La Serena'),
      ('usm', 'U. Técnica Federico Santa María'),
      ('uss', 'U. San Sebastián'),
      ('ust', 'U. Santo Tomás'),
      ('uta', 'U. de Tarapacá'),
      ('utal', 'U. de Talca'),
      ('utem', 'U. Tecnológica Metropolitana'),
      ('uantof', 'U. de Antofagasta'),
      ('uv', 'U. de Valparaíso'),
      ('uvm', 'U. de Viña del Mar'),
      ('duoc', 'Duoc UC'),
      ('inacap', 'INACAP'),
      ('aiep', 'IP AIEP'),
      ('ipst', 'IP Santo Tomás'),
      ('ipchile', 'IP Chile'),
      ('iacc', 'IP IACC'),
      ('pepucp', 'Pontificia Universidad Católica del Perú'),
      ('peulima', 'U. de Lima'),
      ('peup', 'U. del Pacífico'),
      ('peutp', 'U. Tecnológica del Perú'),
      ('peupc', 'U. Peruana de Ciencias Aplicadas'),
      ('otra', 'Otra institución')
  )
select
  rp.id,
  rp.created_at,
  rp.created_at at time zone 'America/Santiago' as fecha_envio_chile,
  u.nombre as universidad,
  rp.tenant,
  rp.carrera,
  rp.ramo,
  rp.evaluacion,
  rp.descripcion
from public.reportes_programa as rp
left join universidades as u
  on u.tenant = rp.tenant
order by rp.created_at desc, rp.id
limit 50;
