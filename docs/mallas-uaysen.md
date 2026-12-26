# Carreras Universidad de Aysén: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la U. de Aysén (`uay`) se podía elegir
como institución pero no traía carreras: quien la elegía escribía su carrera a
mano. Ahora trae **14 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: la portada de [admision.uaysen.cl](https://admision.uaysen.cl/),
  sección con `id="nuestras-carreras"`, leída el 2026-12-25 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac (200).
- SHA-256 del HTML leído: `a63e8af44e7d6157489273d59bee861e925e8b0533bb7d88c88b3fffd8956cf4`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Releída el 2026-12-26 antes de abrir la PR (mismo `curl`, 200; mismos
  `robots.txt`): SHA-256 `6084d531423f70e27e99a6f6cfa83e085b4b49f1babe27f65a285a2170c056ab`,
  las mismas 15 fichas y los mismos títulos.
- La sección tiene dos bloques de tarjetas, cada uno enlazado a su ficha en
  `uaysen.cl/departamentos/<departamento>/<carrera>/`:
  - «Nuevas Carreras Admisión 2027»: Tecnología Médica mención Imagenología y
    Física Médica y el Programa de Formación Pedagógica.
  - «Nuestras carreras»: 13 tarjetas.
  - Las tarjetas salen dos veces en el HTML (una versión por tamaño de
    pantalla); se contaron sin repetir: 15 fichas distintas.
- `robots.txt`, revisados antes de leer, el mismo día:
  - `admision.uaysen.cl/robots.txt` (200): bloque Yoast con `User-agent: *` y
    `Disallow:` vacío. No cierra nada ni nombra a Claude.
  - `uaysen.cl/robots.txt` (200): archivo vacío (0 bytes). No cierra nada.
- Se abrieron las 15 fichas (todas 200). El título de cada ficha (`<h1>` y
  `<title>`) es igual al de su tarjeta; no hubo que corregir ningún nombre.

## Criterio

- Una opción por ficha de carrera; el nombre es el de la tarjeta, comprobado
  contra el título de la ficha. No se agregaron alias.
- **Fuera:** el «Programa de Formación Pedagógica para Profesionales y/o
  Licenciados/as», porque es para quien ya tiene un título o licenciatura, no
  una carrera de ingreso. En la sección no aparecen postgrados ni educación
  continua.
- El orden es el de la página: primero la carrera nueva 2027, después las 13.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su archivo de
  mallas y la fuente de cada documento.
- Quien estudia algo que no está sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

Todas las 14. Cada ficha tiene un botón «Malla curricular y requisitos →
Descargar» que lleva a un archivo en Google Drive (no se abrió en esta PR; es
el punto de partida de la PR de mallas):

| Carrera | Ficha (`uaysen.cl/departamentos/…`) | ¿Publica malla? |
|---|---|---|
| Tecnología Médica mención Imagenología y Física Médica | `ciencias-de-la-salud/tecnologia-medica-mencion-imagenologia-y-fisica-medica/` | Sí, enlace a Drive |
| Enfermería | `ciencias-de-la-salud/enfermeria/` | Sí, enlace a Drive |
| Obstetricia | `ciencias-de-la-salud/obstetricia/` | Sí, enlace a Drive |
| Terapia Ocupacional | `ciencias-de-la-salud/terapia-ocupacional/` | Sí, enlace a Drive |
| Ingeniería Forestal | `ciencias-naturales-y-tecnologia/ingenieria-forestal/` | Sí, enlace a Drive |
| Agronomía | `ciencias-naturales-y-tecnologia/agronomia/` | Sí, enlace a Drive |
| Ingeniería Civil Industrial | `ciencias-naturales-y-tecnologia/ingenieria-civil-industrial/` | Sí, enlace a Drive |
| Ingeniería Civil Informática | `ciencias-naturales-y-tecnologia/ingenieria-civil-informatica/` | Sí, enlace a Drive |
| Ingeniería Civil en Energías Renovables | `ciencias-naturales-y-tecnologia/ingenieria-civil-en-energias-renovables/` | Sí, enlace a Drive |
| Trabajo Social | `ciencias-sociales-y-humanidades/trabajo-social/` | Sí, enlace a Drive |
| Psicología | `ciencias-sociales-y-humanidades/psicologia/` | Sí, enlace a Drive |
| Ingeniería Comercial | `ciencias-sociales-y-humanidades/ingenieria-comercial/` | Sí, enlace a Drive |
| Derecho | `ciencias-sociales-y-humanidades/derecho/` | Sí, enlace a Drive |
| Administración Pública | `ciencias-sociales-y-humanidades/administracion-publica/` | Sí, enlace a Drive |

Ojo para esa PR: la miniatura de la malla en algunas fichas es de otra carrera
(Administración Pública, Derecho e Ingeniería Civil en Energías Renovables usan
la de Trabajo Social; Ingeniería Forestal, la de Terapia Ocupacional). Hay que
confirmar que cada archivo de Drive corresponde a su carrera antes de usarlo.
