# Carreras Universidad Alberto Hurtado: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UAH se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**36 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Portada: [admision.uahurtado.cl](https://admision.uahurtado.cl/), el sitio de
  admisión 2027 de la UAH (su `canonical`; es donde llevan las carreras de
  pregrado de `www.uahurtado.cl`), y las fichas a las que enlaza, de la forma
  `admision.uahurtado.cl/carreras/<slug>/`. Bajadas el 2026-12-25 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac.
- La portada enlaza a **50 fichas**, las mismas 50 que se habían bajado antes
  esa noche; todas se dejaron leer.
- SHA-256 de la portada leída: `bcca87748ce03d1e432966282811ba9dbc55a2e196e8d5bfba7119d4188a01c5`.
  SHA-256 de la lista `shasum -a 256 *.html` de las 50 fichas:
  `9b9352a3cfbc50c999c86fb4260c71ba289c51348886b1a7709db171820a5783`
  (el sitio cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- `robots.txt` (de `www.uahurtado.cl` y de `admision.uahurtado.cl`): solo
  `User-agent: *` / `Disallow: /wp-admin/`. Las páginas leídas están permitidas.

## Criterio

- El nombre es **el `<h1>` de la ficha, tal cual**, con sus mayúsculas (la
  ficha escribe «Ingeniería en Gestión de la Innovación y emprendimiento 100%
  Online», con minúscula), no el `<title>` ni el slug. Por eso va «Bachillerato
  en Filosofía» y no «Bachillerato en Filosofía y Humanidades», que es su
  título. No se agregaron alias. El orden es el de la portada.
- **Una opción por ficha.** Las 36 que entran dicen «Modalidad: Presencial» y
  cada una tiene una sola ficha, sin sedes ni jornadas separadas, así que van
  una vez y sin sede ni jornada en el nombre.
- Entran el Plan Común de Ingeniería Civil (aparte de las dos ingenierías
  civiles), los dos bachilleratos y las tres Interpretación Superior.
- **Quedan fuera las que piden un título previo**, porque no son una carrera
  que se estudie al salir del colegio:
  - (b) las que dicen «continuidad», «para TNS», «para técnicos» o «para
    profesionales» en su `<h1>`, `<title>` o slug (8):
    - Contador Público Auditor, continuidad de estudios (`contador-publico-auditor-cev-campb`: `<h1>` y `<title>`)
    - Ingeniería Civil Industrial 100% Online (`ingenieria-civil-industrial-100-online`: `<title>` «… para técnicos y profesionales»)
    - Ingeniería Civil Industrial, para TNS (`ingenieria-civil-industrial-tns-continuidad`: `<h1>`, `<title>` y slug)
    - Ingeniería Civil en Informática, para TNS (`ingenieria-civil-informatica-tns-continuidad`: `<h1>`, `<title>` y slug)
    - Ingeniería Comercial 100% Online, continuidad de estudios (`ingenieria-comercial-cev-campb`: `<h1>` y `<title>`)
    - Ingeniería en Gestión Comercial y Marketing 100% Online (`ingenieria-en-gestion-comercial-y-marketing-continuidad-de-estudios`: slug)
    - Ingeniería en Gestión Financiera 100% Online (`ingenieria-en-gestion-financiera-continuidad-de-estudios`: slug)
    - Pedagogía para Profesionales (`pedagogia-para-profesionales-continuidad-de-estudios`: `<h1>`, `<title>` y slug)
  - (c) las otras seis «100% Online», por lo que dice «Requisitos para
    postular a la UAH» en su ficha (6):
    - Administración Pública 100% online: pide título profesional de
      ingeniero/a en ejecución, título técnico de nivel superior, título
      profesional de otra área o, para estudios incompletos, al menos 180
      créditos SCT aprobados.
    - Ingeniería en Gestión de Empresas 100% Online, Ingeniería en Gestión de
      la Innovación y emprendimiento 100% Online, Ingeniería en Gestión de
      Personas 100% Online, Ingeniería en Gestión Logística 100% Online e
      Ingeniería en Gestión y Analítica de Datos 100% Online: las cinco piden
      «estar titulado o licenciado de una carrera profesional» o «titulado de
      una carrera técnica de nivel superior»; por admisión especial, una
      carrera profesional afín inconclusa.
    Ninguna de las seis admite egresados de enseñanza media, así que quedan
    fuera por la misma razón que las de (b).
- 50 fichas − 8 − 6 = **36**.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uah.js` y la fuente de cada PDF.
- Quien estudia algo que no está (las 14 de arriba, por ejemplo) sigue
  pudiendo escribir su carrera a mano. Una cuenta que ya la escribió no cambia.

## Cuando se cargó la lista, sin malla

Todas las 36:

- Administración Pública
- Antropología
- Geografía
- Periodismo
- Sociología
- Trabajo Social
- Arqueología
- Ciencia Política y Relaciones Internacionales
- Pedagogía en Biología y Ciencias Naturales
- Pedagogía en Educación Diferencial
- Educación Parvularia
- Pedagogía en Matemática
- Pedagogía en Educación Básica
- Pedagogía en Inglés
- Ingeniería Comercial
- Contador Público Auditor
- Gestión de Información, Bibliotecología y Archivística
- Licenciatura en Filosofía
- Licenciatura en Historia
- Licenciatura en Lengua y Literatura
- Licenciatura en Teoría e Historia del Arte
- Pedagogía en Artes Visuales
- Pedagogía en Filosofía
- Pedagogía en Historia y Ciencias Sociales
- Pedagogía en Lengua Castellana y Comunicación
- Pedagogía en Música
- Interpretación Superior en Música Antigua
- Interpretación Superior en Dirección Coral
- Interpretación Superior Mención Canto
- Bachillerato en Filosofía
- Bachillerato en Humanidades
- Ingeniería Civil Plan Común conducente a Ingeniería Civil en Informática e Ingeniería Civil Industrial
- Ingeniería Civil Industrial
- Ingeniería Civil en Informática
- Derecho
- Psicología

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Ingeniería Comercial** publica un plan por mención. La opción original trae los
  semestres comunes (1.° a 4.°) y cada mención va en su propia opción.
- **Ciencia Política y Relaciones Internacionales:** quedan fuera los cursos con
  asterisco, que dependen de la especialización.
- **Sin malla:** Bachillerato en Filosofía, cuyo PDF no marca los semestres.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Bachillerato en Humanidades](https://admision.uahurtado.cl/wp-content/uploads/2023/03/04112024_BACH_humanidades-2025.pdf) | `UAH-BACHILLERATO-HUMANIDADES` | 4 de 4 | 16 | nada |
| [Contador Público Auditor](https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_Contador_Publico_Auditor_AD24_2.pdf) | `UAH-CONTADOR-PUBLICO-AUDITOR` | 8 de 8 | 45 | nada |
| [Antropología](https://admision.uahurtado.cl/wp-content/uploads/2023/03/06-antropologia.pdf) | `UAH-ANTROPOLOGIA` | 10 de 10 | 42 | nada |
| [Trabajo Social](https://admision.uahurtado.cl/wp-content/uploads/2023/03/12-trabajo-social.pdf) | `UAH-TRABAJO-SOCIAL` | 10 de 10 | 40 | nada |
| [Psicología](https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_psicologia_AD24_2.pdf) | `UAH-PSICOLOGIA` | 10 de 10 | 45 | nada |
| [Interpretación Superior en Dirección Coral](https://admision.uahurtado.cl/wp-content/uploads/2023/03/UAH_Interpretacion-Superior-en-Direccion-Coral_ad24.pdf) | `UAH-INTERPRETACION-SUPERIOR-DIRECCION-CORAL` | 10 de 10 | 52 | 8.°: Solfeo Superior I [rep] |
| [Derecho](https://admision.uahurtado.cl/wp-content/uploads/2023/03/uah_Derecho_ad24_2.pdf) | `UAH-DERECHO` | 10 de 10 | 53 | nada |
| [Pedagogía en Lengua Castellana y Comunicación](https://admision.uahurtado.cl/wp-content/uploads/2023/03/20-pedagogia-en-lengua-castellana-y-comunicacion.pdf) | `UAH-PEDAGOGIA-LENGUA-CASTELLANA-COMUNICACION` | 10 de 10 | 46 | nada |
| [Ciencia Política y Relaciones Internacionales](https://admision.uahurtado.cl/wp-content/uploads/2023/03/09-ciencia-politica-y-relaciones-internacionales.pdf) | `UAH-CIENCIA-POLITICA-RELACIONES-INTERNACIONALES` | 10 de 10 | 39 | nada |
| [Licenciatura en Teoría e Historia del Arte](https://admision.uahurtado.cl/wp-content/uploads/2023/03/01-licenciatura-en-teoria-e-historia-del-arte.pdf) | `UAH-LICENCIATURA-TEORIA-HISTORIA-ARTE` | 8 de 8 | 40 | nada |
| [Ingeniería Comercial](https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf) | `UAH-INGENIERIA-COMERCIAL` | 4 de 10 | 23 | nada · solo los semestres comunes; desde 5.° cambia según la mención |
| [Ingeniería Comercial mención Administración](https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf) | `UAH-INGENIERIA-COMERCIAL-ADM` | 10 de 10 | 50 | nada |
| [Ingeniería Comercial mención Economía](https://admision.uahurtado.cl/wp-content/uploads/2023/03/Ingenieria-Comercial-mencion-Economia-y-Administracion.pdf) | `UAH-INGENIERIA-COMERCIAL-ECO` | 10 de 10 | 50 | nada |
