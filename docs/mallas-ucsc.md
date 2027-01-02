# Carreras UCSC: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UCSC (Universidad Católica de la
Santísima Concepción) se podía elegir como institución pero no traía carreras:
quien la elegía escribía su carrera a mano. Ahora trae **36 carreras
declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision.ucsc.cl/carreras](https://admision.ucsc.cl/carreras/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (responde 200).
- `robots.txt` de admision.ucsc.cl, revisado el mismo día antes de leer: no
  nombra a Claude ni a otros agentes; para `*` solo cierra `/wp/wp-admin/`, así
  que `/carreras/` y las fichas quedan abiertas.
- SHA-256 del HTML leído: `4de4c1edb45f6fc67dbd55e83b8010587296de268884b35cdd31498c5684029f`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- La página dice «56 carreras encontrados» y las muestra todas en la primera
  carga: no hay paginación ni «cargar más». Son 56 tarjetas: 38 con ficha en
  `admision.ucsc.cl/carreras/<slug>/` y 18 que enlazan a `it.ucsc.cl`
  (Instituto Tecnológico UCSC).
- El filtro por facultad (`?career_facultad=28` a `35`) entrega 3 + 3 + 6 + 1 +
  10 + 2 + 7 + 6 = 38 carreras, sin repetidas: son exactamente las 38 fichas
  de admision.ucsc.cl. Las 18 del Instituto Tecnológico no salen en ningún filtro.
- Las 38 fichas responden 200 y su título coincide con el de la tarjeta.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas.
  Ninguno viene en mayúsculas sostenidas. La única excepción es «Ingeniería
  civil electrónica», que la tarjeta y el título de la ficha escriben en
  minúscula pero el texto de la misma ficha escribe «Ingeniería Civil
  Electrónica»: va con mayúscula inicial, como sus hermanas (Civil Eléctrica,
  Civil Industrial). No se agregaron alias.
- «Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias
  Sociales; Profesor de Educación Básica mención Educación Matemática y
  Ciencias Naturales» va entera y como una sola opción, porque es una sola
  tarjeta y una sola ficha. Si sus menciones resultan tener mallas distintas,
  la PR de esa malla separa la opción.
- **Sedes.** Casi todas se dictan solo en Concepción, Campus San Andrés
  (Derecho, en Campus Santo Domingo). El Bachillerato en Ciencias y
  Humanidades lista tres sedes (Campus San Andrés, Campus Santo Domingo y Sede
  Talcahuano) pero tiene **una sola ficha**, así que va una vez y sin sede en
  el nombre, como en la UV (#2480) y a diferencia de la UdeC (#2439), donde
  cada sede tiene ficha propia.
- **Fuera:**
  - Programa de Formación Pedagógica: pide título profesional o licenciatura
    (Ley 20.903); es un programa para profesionales.
  - Programa de Prosecución de Estudios en Educación de Párvulos: continuidad
    de estudios para titulados de carreras técnicas.
  - Las 18 carreras del Instituto Tecnológico UCSC (técnicos universitarios e
    ingenierías de ejecución, en Cañete, Chillán, Los Ángeles, Talcahuano y
    online): la página las lista, pero su ficha está en otro sitio
    (`it.ucsc.cl`) que no se leyó en esta PR. Si se agregan, va en una PR
    aparte que lea ese sitio y su `robots.txt`.
  - La página no lista postgrado ni vespertinos.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-ucsc.js` y la fuente de cada PDF.
- Quien estudia algo que no está sigue pudiendo escribir su carrera a mano, y
  una cuenta que ya la escribió a mano no cambia.

## Cuando se cargó la lista, sin malla

Todas las 36:

- Arquitectura
- Bachillerato en Ciencias y Humanidades
- Biología Marina
- Contador Auditor
- Derecho
- Dirección Audiovisual y Multimedia
- Educación de Párvulos
- Enfermería
- Ingeniería Civil
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil Geológica
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Comercial
- Ingeniería en Información y Control de Gestión
- Kinesiología
- Licenciatura en Ciencias Religiosas y Estudios Teológicos
- Licenciatura en Filosofía
- Licenciatura en Historia
- Medicina
- Nutrición y Dietética
- Odontología
- Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales; Profesor de Educación Básica mención Educación Matemática y Ciencias Naturales
- Pedagogía en Educación Diferencial
- Pedagogía en Educación Física
- Pedagogía en Educación Media en Biología y Ciencias Naturales
- Pedagogía en Educación Media en Inglés
- Pedagogía en Educación Media en Lenguaje y Comunicación
- Pedagogía en Educación Media en Matemática
- Periodismo
- Psicología
- Química Ambiental
- Química y Farmacia
- Tecnología Médica
- Trabajo Social

## Mallas cargadas el 2027-01-02

Transcritas con un script desde la ficha pública de cada carrera y revisadas por
semestre (cantidad de ramos, nombres raros, mayúsculas y tildes). La columna
«Fuera» dice qué casilleros no se cargaron: los que no nombran un curso
(electivos, optativos, formación general) y los repetidos («[rep]»), que van solo
la primera vez. No se cargaron créditos ni ponderaciones.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales; Profesor de Educación Básica mención Educación Matemática y Ciencias Naturales](https://www.ucsc.cl/carreras/) | `UCSC-PEDAGOGIA-EDUCACION-BASICA` | 5 de 10 | 29 | 4.°: Optativo de Profundización · Semestres comunes a las menciones; la mención se elige como otra opción. |
| [Pedagogía en Educación Básica mención Lenguaje, Comunicación y Ciencias Sociales](https://www.ucsc.cl/carreras/) | `UCSC-PEDAGOGIA-EDUCACION-BASICA-LENGUAJE-COMUNICACION-CIENCIAS-SOCIALES` | 10 de 10 | 53 | 4.°: Optativo de Profundización; 6.°: Integración del Saber [rep] |
| [Pedagogía en Educación Básica mención Matemática y Ciencias Naturales](https://www.ucsc.cl/carreras/) | `UCSC-PEDAGOGIA-EDUCACION-BASICA-MATEMATICA-CIENCIAS-NATURALES` | 10 de 10 | 53 | 4.°: Optativo de Profundización; 6.°: Integración del Saber [rep] |
| [Arquitectura](https://www.ucsc.cl/carreras/arquitectura/) | `UCSC-ARQUITECTURA` | 11 de 11 | 43 | 6.°: Integración del Saber [rep]; 7.°: Integración del Saber [rep]; 10.°: Optativo de Profundización, Optativo de Profundización; 11.°: Optativo de Profundización |
| [Bachillerato en Ciencias y Humanidades](https://www.ucsc.cl/carreras/bachillerato-en-ciencias-y-humanidades/) | `UCSC-BACHILLERATO-CIENCIAS-HUMANIDADES` | 4 de 4 | 11 | 2.°: Curso Carrera de Interés, Curso Carrera de Interés; 3.°: Cursos Carrera de Interés; 4.°: Cursos Carrera de Interés |
| [Biología Marina](https://www.ucsc.cl/carreras/biologia-marina/) | `UCSC-BIOLOGIA-MARINA` | 10 de 10 | 40 | 7.°: Optativo de Profundización, Integración del Saber [rep]; 8.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización; 9.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización |
| [Contador Auditor](https://www.ucsc.cl/carreras/contador-auditor/) | `UCSC-CONTADOR-AUDITOR` | 9 de 9 | 46 | 6.°: Integración del Saber [rep]; 7.°: Optativo de Profundización, Optativo de Profundización; 8.°: Optativo de Profundización, Optativo de Profundización |
| [Derecho](https://www.ucsc.cl/carreras/derecho/) | `UCSC-DERECHO` | 10 de 10 | 55 | 3.°: Integración del Saber [rep]; 9.°: Optativo de Profundización, Optativo de Profundización; 10.°: Optativo de Profundización, Optativo de Profundización, Práctica Profesional (Anual) [rep] |
| [Dirección Audiovisual y Multimedia](https://www.ucsc.cl/carreras/direccion-audiovisual-y-multimedia/) | `UCSC-DIRECCION-AUDIOVISUAL-MULTIMEDIA` | 9 de 9 | 43 | 7.°: Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep]; 8.°: Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep] |
| [Educación de Párvulos](https://www.ucsc.cl/carreras/educacion-de-parvulos/) | `UCSC-EDUCACION-PARVULOS` | 9 de 9 | 45 | 3.°: Integración del Saber [rep]; 4.°: Optativo de Profundización; 5.°: Optativo de Profundización; 6.°: Optativo de Profundización |
| [Educación de Párvulos mención en Inglés](https://www.ucsc.cl/carreras/educacion-de-parvulos/) | `UCSC-EDUCACION-PARVULOS-INGLES` | 9 de 9 | 49 | 3.°: Integración del Saber [rep] |
| [Enfermería](https://www.ucsc.cl/carreras/enfermeria/) | `UCSC-ENFERMERIA` | 10 de 10 | 49 | 4.°: Integración del Saber [rep]; 5.°: Integración del Saber [rep]; 6.°: Optativo I; 8.°: Optativo II, Optativo III |
| [Ingeniería Civil Eléctrica](https://www.ucsc.cl/carreras/ingenieria-civil-electrica/) | `UCSC-INGENIERIA-CIVIL-ELECTRICA` | 11 de 11 | 49 | 7.°: Integración del Saber [rep]; 8.°: Integración del Saber [rep]; 9.°: Optativo de Profundización; 10.°: Optativo de Profundización, Optativo de Profundización |
| [Ingeniería Civil Geológica](https://www.ucsc.cl/carreras/ingenieria-civil-geologica/) | `UCSC-INGENIERIA-CIVIL-GEOLOGICA` | 11 de 11 | 49 | 9.°: Optativo de Profundización, Integración del Saber [rep]; 10.°: Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep] |
| [Ingeniería Civil Industrial](https://www.ucsc.cl/carreras/ingenieria-civil-industrial/) | `UCSC-INGENIERIA-CIVIL-INDUSTRIAL` | 11 de 11 | 49 | 7.°: Integración del Saber [rep]; 8.°: Integración del Saber [rep]; 9.°: Optativo de Profundización, Optativo de Profundización; 10.°: Optativo de Profundización, Optativo de Profundización |
| [Ingeniería Civil Informática](https://www.ucsc.cl/carreras/ingenieria-civil-informatica/) | `UCSC-INGENIERIA-CIVIL-INFORMATICA` | 11 de 11 | 46 | 6.°: Integración del Saber [rep], Integración del Saber [rep]; 9.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Optativo de Profundización; 10.°: Optativo de Profundización, Optativo de Profundización |
| [Ingeniería Civil](https://www.ucsc.cl/carreras/ingenieria-civil/) | `UCSC-INGENIERIA-CIVIL` | 11 de 11 | 50 | 7.°: Integración del Saber [rep]; 8.°: Integración del Saber [rep]; 9.°: Optativo Profundización, Optativo Profundización; 10.°: Optativo de Profundización, Optativo de Profundización |
| [Ingeniería Comercial](https://www.ucsc.cl/carreras/ingenieria-comercial/) | `UCSC-INGENIERIA-COMERCIAL` | 10 de 10 | 49 | 7.°: Optativo de Profundización; 8.°: Integración del Saber [rep], Optativo de Profundización; 9.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Optativo de Profundización |
| [Ingeniería en Información y Control de Gestión](https://www.ucsc.cl/carreras/ingenieria-en-informacion-y-control-de-gestion/) | `UCSC-INGENIERIA-INFORMACION-CONTROL-GESTION` | 10 de 10 | 52 | 7.°: Optativo de Profundización; 8.°: Integración del Saber [rep], Optativo de Profundización; 9.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización |
| [Kinesiología](https://www.ucsc.cl/carreras/kinesiologia/) | `UCSC-KINESIOLOGIA` | 9 de 9 | 57 | 4.°: Integración del Saber [rep]; 8.°: Optativo de Profundización I, Optativo de Profundización II |
| [Licenciatura en Ciencias Religiosas y Estudios Teológicos](https://www.ucsc.cl/carreras/licenciatura-en-ciencias-religiosas-y-estudios-teologicos/) | `UCSC-LICENCIATURA-CIENCIAS-RELIGIOSAS-ESTUDIOS-TEOLOGICOS` | 10 de 10 | 56 | 8.°: Optativo de Profundización; 9.°: Integración del Saber [rep]; 10.°: Optativo de Profundización |
| [Licenciatura en Filosofía](https://www.ucsc.cl/carreras/licenciatura-en-filosofia/) | `UCSC-LICENCIATURA-FILOSOFIA` | 8 de 8 | 38 | 5.°: Optativo de Profundización; 6.°: Optativo de Profundización; 7.°: Optativo de Profundización; 8.°: Optativo de Profundización, Integración del Saber [rep] |
| [Licenciatura en Historia](https://www.ucsc.cl/carreras/licenciatura-en-historia/) | `UCSC-LICENCIATURA-HISTORIA` | 8 de 8 | 38 | 5.°: Optativo de Profundización, Optativo de Profundización; 6.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep]; 7.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización; 8.°: Optativo de Profundización, Integración del Saber [rep], Integración del Saber [rep] |
| [Medicina](https://www.ucsc.cl/carreras/medicina/) | `UCSC-MEDICINA` | 13 de 14 | 69 | 4.°: Integración del Saber [rep]; 5.°: Integración del Saber [rep]; 7.°: Optativo de Profundización; 8.°: Optativo de Profundización; 11.°: Internado de Optativo I; 13.°: Internado Optativo II · Los internados de 11.°-12.° y de 13.°-14.° van en el primer semestre de cada año. |
| [Nutrición y Dietética](https://www.ucsc.cl/carreras/nutricion-y-dietetica/) | `UCSC-NUTRICION-DIETETICA` | 10 de 10 | 50 | 5.°: Integración del Saber [rep]; 6.°: Optativo de Profundización; 7.°: Optativo de Profundización; 8.°: Optativo de Profundización |
| [Odontología](https://www.ucsc.cl/carreras/odontologia/) | `UCSC-ODONTOLOGIA` | 11 de 12 | 53 | 3.°: Integración del Saber [rep]; 4.°: Integración del Saber [rep]; 8.°: Clínica General Adultos [rep], Periodoncia [rep], Endodoncia [rep]; 9.°: Optativo de Profundización; 10.°: Clínica Integrada Persona Joven y Persona Mayor [rep], Odontología Pediátrica [rep], Optativo de Profundización; 12.°: Internado en Salud Familiar y Comunitaria [rep], Internado Clínico Asistencial [rep] |
| [Pedagogía en Educación Diferencial](https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/) | `UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL` | 4 de 9 | 25 | nada · Semestres comunes a las menciones; la mención se elige como otra opción. |
| [Pedagogía en Educación Diferencial mención Trastornos del Aprendizaje](https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/) | `UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL-TRASTORNOS-APRENDIZAJE` | 9 de 9 | 47 | 6.°: Optativo de Profundización; 7.°: Integración del Saber [rep]; 8.°: Optativo de Profundización |
| [Pedagogía en Educación Diferencial mención Trastornos del Lenguaje](https://www.ucsc.cl/carreras/pedagogia-en-educacion-diferencial/) | `UCSC-PEDAGOGIA-EDUCACION-DIFERENCIAL-TRASTORNOS-LENGUAJE` | 8 de 8 | 48 | 6.°: Optativo de Profundización; 7.°: Integración del Saber [rep]; 8.°: Optativo de Profundización |
| [Pedagogía en Educación Física](https://www.ucsc.cl/carreras/pedagogia-en-educacion-fisica/) | `UCSC-PEDAGOGIA-EDUCACION-FISICA` | 9 de 9 | 48 | 5.°: Integración del Saber [rep]; 6.°: Optativo de Profundización; 7.°: Optativo de Profundización |
| [Pedagogía en Educación Media en Biología y Ciencias Naturales](https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-biologia-y-ciencias-naturales/) | `UCSC-PEDAGOGIA-EDUCACION-MEDIA-BIOLOGIA-CIENCIAS-NATURALES` | 10 de 10 | 50 | 6.°: Optativo de Profundización; 8.°: Optativo de Profundización; 9.°: Integración del Saber [rep], Optativo de Profundización, Optativo de Profundización |
| [Pedagogía en Educación Media en Inglés](https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-ingles/) | `UCSC-PEDAGOGIA-EDUCACION-MEDIA-INGLES` | 10 de 10 | 50 | 4.°: Optativo de Profundización; 7.°: Optativo de Profundización; 9.°: Optativo de Profundización, Integración del Saber [rep] |
| [Pedagogía en Educación Media en Lenguaje y Comunicación](https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-lenguaje-y-comunicacion/) | `UCSC-PEDAGOGIA-EDUCACION-MEDIA-LENGUAJE-COMUNICACION` | 10 de 10 | 52 | 7.°: Optativo de Profundización; 8.°: Integración del Saber [rep]; 9.°: Optativo de Profundización |
| [Pedagogía en Educación Media en Matemática](https://www.ucsc.cl/carreras/pedagogia-en-educacion-media-en-matematica/) | `UCSC-PEDAGOGIA-EDUCACION-MEDIA-MATEMATICA` | 9 de 9 | 42 | 7.°: Optativo de Profundización; 8.°: Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep] |
| [Periodismo](https://www.ucsc.cl/carreras/periodismo/) | `UCSC-PERIODISMO` | 9 de 9 | 46 | 5.°: Integración del Saber [rep]; 7.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización; 8.°: Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Optativo de Profundización, Optativo de Profundización |
| [Psicología](https://www.ucsc.cl/carreras/psicologia/) | `UCSC-PSICOLOGIA` | 10 de 10 | 49 | 4.°: Integración del Saber [rep]; 5.°: Optativo de Profundización; 6.°: Optativo de Profundización |
| [Química Ambiental](https://www.ucsc.cl/carreras/quimica-ambiental/) | `UCSC-QUIMICA-AMBIENTAL` | 10 de 10 | 48 | 6.°: Integración de Saberes [rep]; 8.°: Optativo de Profundización, Optativo de Profundización; 9.°: Optativo de Profundización, Optativo de Profundización |
| [Química y Farmacia](https://www.ucsc.cl/carreras/quimica-y-farmacia/) | `UCSC-QUIMICA-FARMACIA` | 11 de 11 | 51 | 6.°: Integración del Saber [rep]; 7.°: Optativo de Profundización; 8.°: Optativo de Profundización, Integración del Saber [rep]; 10.°: Optativo de Profundización |
| [Tecnología Médica](https://www.ucsc.cl/carreras/tecnologia-medica/) | `UCSC-TECNOLOGIA-MEDICA` | 4 de 10 | 25 | nada · Semestres comunes a las menciones; la mención se elige como otra opción. |
| [Tecnología Médica mención Bioanálisis Clínico, Hematología y Medicina Transfusional](https://www.ucsc.cl/carreras/tecnologia-medica/) | `UCSC-TECNOLOGIA-MEDICA-BIOANALISIS-CLINICO-HEMATOLOGIA-MEDICINA-TRANSFUSIONAL` | 10 de 10 | 46 | 5.°: Integración del Saber [rep]; 8.°: Optativo de Profundización; 9.°: Optativo de Profundización, Optativo de Profundización, Integración del Saber [rep] |
| [Tecnología Médica mención Imagenología y Física Médica](https://www.ucsc.cl/carreras/tecnologia-medica/) | `UCSC-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA` | 10 de 10 | 47 | 6.°: Integración del Saber [rep]; 8.°: Optativo de Profundización; 9.°: Optativo de Profundización, Integración del Saber [rep], Optativo de Profundización |
| [Tecnología Médica mención Oftalmología y Optometría](https://www.ucsc.cl/carreras/tecnologia-medica/) | `UCSC-TECNOLOGIA-MEDICA-OFTALMOLOGIA-OPTOMETRIA` | 10 de 10 | 48 | 5.°: Integración del Saber [rep]; 8.°: Optativo de Profundización; 9.°: Optativo de Profundización, Integración del Saber [rep], Optativo de Profundización |
| [Trabajo Social](https://www.ucsc.cl/carreras/trabajo-social/) | `UCSC-TRABAJO-SOCIAL` | 10 de 10 | 46 | 5.°: Optativo de Profundización; 6.°: Optativo de Profundización; 7.°: Optativo de Profundización; 8.°: Optativo de Profundización, Integración del Saber [rep] |

## Siglas

Cargadas el 2027-01-02 desde el [Catálogo de Asignaturas UCSC](https://catalogoasignatura.ucsc.cl/index.php/control_main/buscador)
(público, sin `robots.txt`), una consulta por carrera: la lista completa y la de
ramos «con secciones programadas». 1.698 de 1.983 ramos tienen sigla.

- El catálogo guarda planes viejos y nuevos juntos, así que el mismo nombre puede
  tener varias siglas. Va la que tiene secciones programadas, si es una sola; si
  ninguna las tiene, va la única medida en créditos SCT. Si quedan dos o más, el
  ramo queda sin sigla.
- Las 24 con dos siglas programadas a la vez (por ejemplo «Práctica Pedagógica
  III» de Básica, ED1328C y ED1332C) quedan sin sigla.
- Los créditos no se cargan. Los prerrequisitos tampoco: la ficha de cada ramo
  tiene la sección, pero en los cinco revisados llega vacía.
- De paso se corrigieron tres mallas donde el título de un semestre había entrado
  como ramo («9° Semetre», «10°», «IX Semestre»): Trabajo Social, Kinesiología
  (llega a 10.°) y Diferencial mención Trastornos del Lenguaje (llega a 9.°).
  «Vida Universitaria» quedó una vez y sin la aclaración entre paréntesis.
