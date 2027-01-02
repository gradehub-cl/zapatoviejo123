# Carreras Universidad de La Frontera: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UFRO se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**45 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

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
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-ufro.js` y la fuente de cada PDF.
- Quien estudia algo que no está (las técnicas de Pucón, ingresos especiales,
  continuidad de estudios) sigue pudiendo escribir su carrera a mano. Una
  cuenta que ya la había escrito a mano no cambia.

## Cuando se cargó la lista, sin malla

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

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Sin malla:** Agronomía y Biotecnología, porque el texto de su PDF viene
  desordenado y no se puede asignar cada ramo a su semestre con seguridad.
- Los módulos de inglés que el PDF muestra sin créditos quedan fuera.
- Trabajo Social: la práctica profesional ocupa 9.° y 10.°, va una vez.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Pedagogía en Castellano y Comunicación](https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION.pdf) | `UFRO-PEDAGOGIA-CASTELLANO-COMUNICACION` | 10 de 10 | 53 | nada |
| [Bachillerato en Ciencias Sociales](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Bachillerato-en-Ciencias-Sociales.pdf) | `UFRO-BACHILLERATO-CIENCIAS-SOCIALES` | 4 de 4 | 16 | nada |
| [Pedagogía en Inglés](https://admision.ufro.cl/wp-content/uploads/2025/12/PEDAGOGIA-EN-INGLES-2026.pdf) | `UFRO-PEDAGOGIA-INGLES` | 10 de 10 | 41 | nada |
| [Trabajo Social](https://admision.ufro.cl/trabajo-social/) | `UFRO-TRABAJO-SOCIAL` | 9 de 10 | 33 | nada |
| [Periodismo](https://admision.ufro.cl/wp-content/uploads/2025/07/Malla-Periodismo-Universidad-de-La-Frontera-UFRO.pdf) | `UFRO-PERIODISMO` | 10 de 10 | 42 | nada |
| [Pedagogía en Educación Física, Deportes y Recreación](https://admision.ufro.cl/wp-content/uploads/2026/04/PEDAGOGIA-EN-EDUCACION-FISICA-DEPORTES-Y-RECREACION.pdf) | `UFRO-PEDAGOGIA-EDUCACION-FISICA-DEPORTES-RECREACION` | 10 de 10 | 48 | nada |
| [Pedagogía en Educación Diferencial](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Pedagogia-en-Educacion-Diferencial-Universidad-de-La-Frontera.pdf) | `UFRO-PEDAGOGIA-EDUCACION-DIFERENCIAL` | 10 de 10 | 39 | nada |
| [Derecho](https://admision.ufro.cl/wp-content/uploads/2026/12/DERECHO.pdf) | `UFRO-DERECHO` | 10 de 10 | 57 | nada |
| [Sociología](https://admision.ufro.cl/wp-content/uploads/2025/08/Malla-Carrera-Sociologia-Universidad-de-La-Frontera-2025.pdf) | `UFRO-SOCIOLOGIA` | 8 de 8 | 33 | nada |
| [Contador Público y Auditor](https://admision.ufro.cl/wp-content/uploads/2025/06/Malla-Contador-Publico-y-Auditor-Universidad-de-La-Frontera.pdf) | `UFRO-CONTADOR-PUBLICO-AUDITOR` | 10 de 10 | 48 | nada |
