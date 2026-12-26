# Carreras Universidad de La Frontera: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UFRO se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**45 carreras declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.ufro.cl/carreras-temuco](https://admision.ufro.cl/carreras-temuco/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (respondió 200).
- SHA-256 del HTML leído: `036339ebc8d8f5cb9f66b935ec74f9400dc05b6a7e9d0100c536e8415b7d27ca`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt` de admision.ufro.cl (leído el mismo día): `User-agent: *` con
  `Disallow:` vacío, o sea, permite todo. No nombra a Claude ni a otros agentes.
- La página enlaza 49 direcciones de carrera (`admision.ufro.cl/<slug>/`). Se
  bajó cada ficha el mismo día: 46 responden 200 y 3 dan 404. Las 46 que
  responden son 45 carreras, porque Contador Público y Auditor sale dos veces.

## Criterio

- Una opción por cada carrera que la página enlaza **y cuya ficha propia
  responde 200**. El nombre es el título de la ficha (la ficha lo pone en
  mayúsculas en el encabezado y con mayúscula inicial en el `<title>`; va el
  del `<title>` sin « - Admisión UFRO 2027», como en las demás listas). No se
  agregaron alias.
- **Contador Público y Auditor** aparece con dos direcciones,
  `/contador-publico-y-auditor/` y
  `/facultad-de-ciencias-juridicas-y-empresariales/contador-publico-y-auditor/`,
  con la misma ficha. Va una sola vez.
- **Pedagogía en Ciencias Mención Biología, Química o Física** va como una sola
  opción, con el nombre de su ficha: la ficha es una sola para las tres menciones.
- **Plan Común Ingeniería Civil** va aparte de las ingenierías civiles porque la
  página la enlaza como una carrera más, con ficha propia. Ingeniería Civil
  (sin especialidad) también tiene ficha propia y va aparte.
- **Sedes y jornadas.** La página es la de las carreras de Temuco; ninguna ficha
  separa jornadas ni sedes, así que no van en el nombre.
- **Quedan fuera** y siguen escribiéndose a mano:
  - Las tres técnicas del campus Pucón que la página todavía enlaza bajo
    «Carreras técnicas campus Pucón», porque su ficha da 404 el 2026-12-25:
    «Técnico Guía de Turismo Aventura» (`/tecnico-superior-guia-turismo-aventura/`),
    «Técnico Superior en Turismo» (`/tecnico-superior-en-turismo/`) y «Técnico
    Universitario en Enfermería» (`/tecnico-universitario-en-enfermeria/`). El
    encabezado de esa sección enlaza `/carreras-tecnicas-campus-pucon/`, que
    también da 404. **Las técnicas del campus Pucón no tienen hoy una página
    oficial que las liste**, y por eso no se completaron con otra fuente.
  - Lo que la página enlaza y no es carrera: las facultades
    (`/facultad-de-ciencias-agropecuarias-y-medioambiente/`,
    `/facultad-de-ciencias-juridicas-y-empresariales/`,
    `/facultad-de-educacion-ciencias-sociales-y-humanidades/`,
    `/facultad-de-ingenieria-y-ciencias/`, `/facultad-de-medicina/`,
    `/facultad-de-odontologia/`), admisión regular y especial, el calendario
    del proceso, aranceles y matrículas, becas y beneficios, Casa Abierta,
    información institucional y orientación vocacional.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-ufro.js` y la fuente de cada PDF.
- Quien estudia algo que no está (las técnicas de Pucón, ingresos especiales,
  continuidad de estudios) sigue pudiendo escribir su carrera a mano. Una
  cuenta que ya la había escrito a mano no cambia.

## Todavía sin malla

Todas las 45:

- Agronomía
- Biotecnología
- Ingeniería en Recursos Naturales
- Medicina Veterinaria
- Contador Público y Auditor
- Derecho
- Ingeniería Comercial
- Bachillerato en Ciencias Sociales
- Pedagogía en Castellano y Comunicación
- Pedagogía en Ciencias Mención Biología, Química o Física
- Pedagogía en Educación Diferencial
- Pedagogía en Educación Física, Deportes y Recreación
- Pedagogía en Historia, Geografía y Educación Cívica
- Pedagogía en Inglés
- Pedagogía en Matemática
- Periodismo
- Psicología
- Sociología
- Trabajo Social
- Bioquímica
- Ingeniería Civil
- Ingeniería Civil Ambiental
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Biotecnología
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Civil Física
- Ingeniería Civil Matemática
- Ingeniería Civil Mecánica
- Ingeniería Civil Química
- Ingeniería Civil Telemática
- Ingeniería en Construcción
- Ingeniería Informática
- Plan Común Ingeniería Civil
- Enfermería
- Fonoaudiología
- Kinesiología
- Medicina
- Nutrición y Dietética
- Obstetricia y Puericultura
- Química y Farmacia
- Tecnología Médica
- Terapia Ocupacional
- Odontología
