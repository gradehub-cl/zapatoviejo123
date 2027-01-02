# Carreras Universidad de Talca: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UTalca se podía elegir como
institución pero no traía carreras: quien la elegía escribía su carrera a mano.
Ahora trae **44 carreras declarables (40 de pregrado y 4 técnicas), ninguna con
malla** (las mallas llegaron después: ver «Mallas cargadas»).

## De dónde sale

- Páginas, leídas el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac
  (las dos respondieron 200):
  - [admision.utalca.cl/carreras-pregrado](https://admision.utalca.cl/carreras-pregrado/):
    40 tarjetas.
    SHA-256 del HTML: `d954901f982d62883312d6660b7a7f8dfabb8d70a1f25921f575b9b3914d8e28`.
  - [admision.utalca.cl/carreras-tecnicas](https://admision.utalca.cl/carreras-tecnicas/):
    4 tarjetas.
    SHA-256 del HTML: `91a5356c56006f443a79867bcf3a7f2f8aa97c86620a5c0296e6e4642cd27d5c`.
  - Las páginas cambian con cualquier edición: el hash dice qué versión se
    leyó, no sirve para comparar.
- `robots.txt` (revisado antes de leer, el mismo día): solo trae `User-agent: *`
  con un `Disallow:` vacío y el sitemap. No nombra a Claude ni cierra ninguna
  ruta.
- Cada carrera es una tarjeta con su título (`<h5>`), su campus debajo y un
  enlace a su ficha (`/carreras/<slug>/`). Pregrado: 40 tarjetas y 40 fichas
  distintas. Técnicas: 4 tarjetas y 4 fichas distintas. Las 44 fichas
  respondieron 200, así que la lista y las fichas cierran.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas, sus
  comas y sus «mención» («Pedagogía en Educación General Básica, mención
  Inglés»; «Pedagogía en Educación Parvularia mención en Inglés»). Ningún título
  venía en mayúsculas, así que no hubo que cambiar ninguna. El único retoque:
  la tarjeta de «Ingeniería  Civil en  Bioinformática» trae dos espacios
  dobles, que quedan en uno. Lo que va debajo del título (el campus) no entra al
  nombre. No se agregaron alias.
- «Interpretación y Formación Musical» va con ese nombre aunque su ficha se
  llame `licenciatura-en-interpretacion-y-formacion-musical-especializada`:
  manda el título de la tarjeta.
- Las menciones de Pedagogía (Alemán, Inglés) son carreras distintas en la
  página, cada una con su ficha y su campus (Santiago - EPA o Linares), así que
  van separadas.
- **Sedes.** Ingeniería Civil Industrial e Ingeniería Civil Plan Común se dictan
  en «Campus Lircay y Campus Curicó», pero cada una tiene **una sola ficha**
  para los dos campus. Como en la UV (#2480) y a diferencia de la UdeC (#2439),
  donde cada sede tiene ficha propia, aquí no hay base para separarlas: van una
  vez y sin campus en el nombre. Si una malla resulta distinta por campus, la PR
  de esa malla separa la opción. Las demás se dictan en un solo campus (Lircay,
  Curicó, Pehuenche, Linares, Santiago - EPA o Colchagua).
- **Técnicas.** Las 4 de `/carreras-tecnicas/` (Campus Colchagua) tienen ficha
  propia en `/carreras/<slug>/`, igual que las de pregrado, así que entran.
- **Fuera:** las 4 de `/carreras-para-profesionales/` (Ingeniería Civil
  Industrial mención Gestión Industrial para Titulados, Pedagogía en Educación
  Parvularia mención Inclusión y los dos programas de formación pedagógica),
  que son programas para titulados con otra admisión, y el postgrado. La página
  de pregrado no lista vespertinos ni continuidad de estudios aparte.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-utal.js` y la fuente de cada PDF.
- Quien estudia algo que no está (programas para profesionales, ingresos
  especiales, postgrado) sigue pudiendo escribir su carrera a mano.

## Cuando se cargó la lista, sin malla

Todas las 44:

- Administración Pública
- Agronomía
- Arquitectura
- Auditoría e Ingeniería en Control de Gestión
- Bioquímica
- Contador Público y Auditor
- Derecho
- Diseño
- Enfermería
- Fonoaudiología
- Ingeniería Civil en Bioinformática
- Ingeniería Civil de Minas
- Ingeniería Civil Eléctrica
- Ingeniería Civil en Computación
- Ingeniería Civil en Obras Civiles
- Ingeniería Civil en Sistemas Inteligentes y Videojuegos
- Ingeniería Civil Industrial
- Ingeniería Civil Mecánica
- Ingeniería Civil Mecatrónica
- Ingeniería Civil Plan Común
- Ingeniería Comercial
- Ingeniería en Informática Empresarial
- Interpretación y Formación Musical
- Kinesiología
- Medicina
- Nutrición y Dietética
- Obstetricia y Puericultura
- Odontología
- Pedagogía en Educación General Básica con mención en Alemán
- Pedagogía en Educación General Básica, mención Inglés
- Pedagogía en Educación Media en Alemán
- Pedagogía en Educación Media en Biología y Química
- Pedagogía en Educación Media en Inglés
- Pedagogía en Educación Media en Matemática y Física
- Pedagogía en Educación Parvularia con mención en Alemán
- Pedagogía en Educación Parvularia mención en Inglés
- Psicología
- Química y Farmacia
- Tecnología Médica
- Terapia Ocupacional
- Técnico Superior en Administración
- Técnico Superior en Turismo Enológico
- Técnico Superior en Vinificación y Enología
- Técnico Superior en Viticultura

## Mallas cargadas el 2027-01-02

Transcritas con un script desde la ficha pública de cada carrera y revisadas por
semestre (cantidad de ramos, nombres raros, mayúsculas y tildes). La columna
«Fuera» dice qué casilleros no se cargaron: los que no nombran un curso
(electivos, optativos, formación general) y los repetidos («[rep]»), que van solo
la primera vez. No se cargaron créditos ni ponderaciones.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Administración Pública](https://admision.utalca.cl/carreras/administracion-publica/) | `UTAL-ADMINISTRACION-PUBLICA` | 10 de 10 | 42 | 6.°: Electivo 1; 7.°: Electivo 2; 9.°: Electivo 3, Electivo 4; 10.°: Electivo 5 |
| [Agronomía](https://admision.utalca.cl/carreras/agronomia/) | `UTAL-AGRONOMIA` | 10 de 10 | 41 | 3.°: Electivo 1; 6.°: Electivo 2; 9.°: Electivo Disciplinar I, Electivo Disciplinar II, Electivo Disciplinar III, Electivo Disciplinar IV, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Arquitectura](https://admision.utalca.cl/carreras/arquitectura/) | `UTAL-ARQUITECTURA` | 11 de 12 | 31 | 3.°: Electivo 1; 5.°: Electivo 2; 8.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 · Los módulos que duran más de un semestre van en el primero. |
| [Auditoría e Ingeniería en Control de Gestión](https://admision.utalca.cl/carreras/auditoria-e-ingenieria-en-control-de-gestion/) | `UTAL-AUDITORIA-INGENIERIA-CONTROL-GESTION` | 10 de 10 | 62 | 6.°: Electivo 1, Electivo 2; 7.°: Electivo 3, Electivo 4; 8.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Bioquímica](https://admision.utalca.cl/carreras/bioquimica/) | `UTAL-BIOQUIMICA` | 10 de 10 | 45 | 3.°: Electivo 1; 5.°: Electivo 2; 6.°: Electivo 3, Electivo 4; 7.°: Electivo 5; 9.°: Electivo Disciplinar 1, Electivo Disciplinar 2; 10.°: Electivo Disciplinar 3, Electivo Disciplinar 4 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Contador Público y Auditor](https://admision.utalca.cl/carreras/contador-publico-y-auditor/) | `UTAL-CONTADOR-PUBLICO-AUDITOR` | 8 de 8 | 51 | 6.°: Electivo 1, Electivo 2; 7.°: Electivo 3, Electivo 4; 8.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Derecho](https://admision.utalca.cl/carreras/derecho/) | `UTAL-DERECHO` | 10 de 10 | 44 | 3.°: Electivo 1, Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 8.°: Electivo 5; 10.°: Electivo Disciplinar · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Diseño](https://admision.utalca.cl/carreras/diseno/) | `UTAL-DISENO` | 10 de 10 | 37 | 7.°: Electivo Disciplinar, Electivo Disciplinar, Electivo Disciplinar, Electivo 1, Electivo 2; 8.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 |
| [Enfermería](https://admision.utalca.cl/carreras/enfermeria/) | `UTAL-ENFERMERIA` | 9 de 10 | 35 | 3.°: Electivo I; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero. |
| [Fonoaudiología](https://admision.utalca.cl/carreras/fonoaudiologia/) | `UTAL-FONOAUDIOLOGIA` | 10 de 10 | 46 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5; 9.°: Electivo Disciplinar I; 10.°: Electivo Disciplinar II, Electivo Disciplinar III · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Ingeniería Civil de Minas](https://admision.utalca.cl/carreras/ingenieria-civil-de-minas/) | `UTAL-INGENIERIA-CIVIL-MINAS` | 10 de 10 | 43 | 5.°: Electivo 1; 6.°: Electivo 2; 7.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5, Electivo Disciplinar |
| [Ingeniería Civil Eléctrica](https://admision.utalca.cl/carreras/ingenieria-civil-electrica/) | `UTAL-INGENIERIA-CIVIL-ELECTRICA` | 10 de 10 | 43 | 8.°: Electivo 1, Electivo 2; 9.°: Electivo 3, Electivo 4; 10.°: Electivo 5 |
| [Ingeniería Civil en Bioinformática](https://admision.utalca.cl/carreras/ingenieria-civil-en-bioinformatica/) | `UTAL-INGENIERIA-CIVIL-BIOINFORMATICA` | 10 de 10 | 41 | 6.°: Electivo 1; 7.°: Electivo 2; 8.°: Electivo 3; 9.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil en Computación](https://admision.utalca.cl/carreras/ingenieria-civil-en-computacion/) | `UTAL-INGENIERIA-CIVIL-COMPUTACION` | 10 de 10 | 44 | 6.°: Electivo 1; 7.°: Electivo 2; 8.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 |
| [Ingeniería Civil en Obras Civiles](https://admision.utalca.cl/carreras/ingenieria-civil-en-obras-civiles/) | `UTAL-INGENIERIA-CIVIL-OBRAS-CIVILES` | 10 de 10 | 45 | 8.°: Electivo 1; 9.°: Electivo 2, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil en Sistemas Inteligentes y Videojuegos](https://admision.utalca.cl/carreras/ingenieria-civil-en-sistemas-inteligentes-y-videojuegos/) | `UTAL-INGENIERIA-CIVIL-SISTEMAS-INTELIGENTES-VIDEOJUEGOS` | 10 de 10 | 45 | 8.°: Electivo 1; 9.°: Electivo 2, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil Industrial](https://admision.utalca.cl/carreras/ingenieria-civil-industrial/) | `UTAL-INGENIERIA-CIVIL-INDUSTRIAL` | 10 de 10 | 45 | 8.°: Electivo 1; 9.°: Electivo 2, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil Mecánica](https://admision.utalca.cl/carreras/ingenieria-civil-mecanica/) | `UTAL-INGENIERIA-CIVIL-MECANICA` | 10 de 10 | 45 | 8.°: Electivo 1; 9.°: Electivo 2, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil Mecatrónica](https://admision.utalca.cl/carreras/ingenieria-civil-mecatronica/) | `UTAL-INGENIERIA-CIVIL-MECATRONICA` | 10 de 10 | 44 | 8.°: Electivo 1; 9.°: Electivo 2, Electivo 3; 10.°: Electivo 4, Electivo 5 |
| [Ingeniería Civil Plan Común](https://admision.utalca.cl/carreras/ingenieria-civil-plan-comun/) | `UTAL-INGENIERIA-CIVIL-PLAN-COMUN` | 2 de 2 | 10 | nada |
| [Ingeniería Comercial](https://admision.utalca.cl/carreras/ingenieria-comercial/) | `UTAL-INGENIERIA-COMERCIAL` | 10 de 10 | 58 | 8.°: Electivo 1; 9.°: Electivo Disciplinar I, Electivo Disciplinar II, Electivo Disciplinar III, Electivo 2, Electivo 3; 10.°: Electivo Disciplinar IV, Electivo 4, Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Ingeniería en Informática Empresarial](https://admision.utalca.cl/carreras/ingenieria-en-informatica-empresarial/) | `UTAL-INGENIERIA-INFORMATICA-EMPRESARIAL` | 10 de 10 | 54 | 7.°: Electivo Disciplinar I, Electivo Disciplinar II, Electivo Disciplinar III, Electivo 1, Electivo 2; 8.°: Electivo 3; 9.°: Electivo Disciplinar IV, Electivo 4, Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Kinesiología](https://admision.utalca.cl/carreras/kinesiologia/) | `UTAL-KINESIOLOGIA` | 10 de 10 | 42 | 3.°: Electivo 1; 4.°: Electivo 2; 6.°: Electivo 3; 9.°: Electivo 4, Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero. |
| [Medicina](https://admision.utalca.cl/carreras/medicina/) | `UTAL-MEDICINA` | 11 de 14 | 57 | 6.°: Electivo 1; 7.°: Electivo 2, Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 · Los módulos que duran más de un semestre van en el primero. |
| [Nutrición y Dietética](https://admision.utalca.cl/carreras/nutricion-y-dietetica/) | `UTAL-NUTRICION-DIETETICA` | 9 de 10 | 43 | 5.°: Electivo I; 6.°: Electivo 2; 7.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero. |
| [Obstetricia y Puericultura](https://admision.utalca.cl/carreras/obstetricia-y-puericultura/) | `UTAL-OBSTETRICIA-PUERICULTURA` | 9 de 10 | 39 | 3.°: Electivo 1; 4.°: Electivo 2; 6.°: Electivo 3; 7.°: Electivo 4; 8.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero. |
| [Odontología](https://admision.utalca.cl/carreras/odontologia/) | `UTAL-ODONTOLOGIA` | 10 de 10 | 31 | 3.°: Electivo I; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5; 9.°: Electivo Disciplinar, Electivo Disciplinar, Electivo Disciplinar, Electivo Disciplinar, Electivo Disciplinar · Los módulos que duran más de un semestre van en el primero. |
| [Pedagogía en Educación General Básica con mención en Alemán](https://admision.utalca.cl/carreras/pedagogia-en-educacion-general-basica-con-mencion-en-aleman/) | `UTAL-PEDAGOGIA-EDUCACION-GENERAL-BASICA-ALEMAN` | 10 de 10 | 47 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 |
| [Pedagogía en Educación General Básica, mención Inglés](https://admision.utalca.cl/carreras/pedagogia-en-educacion-general-basica-mencion-ingles/) | `UTAL-PEDAGOGIA-EDUCACION-GENERAL-BASICA-INGLES` | 10 de 10 | 43 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 |
| [Pedagogía en Educación Media en Alemán](https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-aleman/) | `UTAL-PEDAGOGIA-EDUCACION-MEDIA-ALEMAN` | 10 de 10 | 42 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 |
| [Pedagogía en Educación Media en Biología y Química](https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-biologia-y-quimica/) | `UTAL-PEDAGOGIA-EDUCACION-MEDIA-BIOLOGIA-QUIMICA` | 10 de 10 | 50 | 3.°: Electivo 1; 5.°: Electivo 2; 7.°: Electivo 3; 9.°: Electivo 4, Electivo 5 |
| [Pedagogía en Educación Media en Inglés](https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-ingles/) | `UTAL-PEDAGOGIA-EDUCACION-MEDIA-INGLES` | 10 de 10 | 39 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 |
| [Pedagogía en Educación Media en Matemática y Física](https://admision.utalca.cl/carreras/pedagogia-en-educacion-media-en-matematica-y-fisica/) | `UTAL-PEDAGOGIA-EDUCACION-MEDIA-MATEMATICA-FISICA` | 10 de 10 | 51 | 6.°: Electivo 1; 7.°: Electivo 2; 8.°: Electivo 3; 9.°: Electivo 4; 10.°: Electivo 5 |
| [Pedagogía en Educación Parvularia con mención en Alemán](https://admision.utalca.cl/carreras/pedagogia-en-educacion-parvularia-con-mencion-en-aleman/) | `UTAL-PEDAGOGIA-EDUCACION-PARVULARIA-ALEMAN` | 10 de 10 | 45 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 |
| [Pedagogía en Educación Parvularia mención en Inglés](https://admision.utalca.cl/carreras/pedagogia-en-educacion-parvularia-mencion-en-ingles/) | `UTAL-PEDAGOGIA-EDUCACION-PARVULARIA-INGLES` | 10 de 10 | 42 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 9.°: Electivo 5 |
| [Psicología](https://admision.utalca.cl/carreras/psicologia/) | `UTAL-PSICOLOGIA` | 10 de 10 | 46 | 6.°: Electivo 1; 7.°: Electivo 2; 9.°: Electivo Profesional, Electivo 3, Electivo 4; 10.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Química y Farmacia](https://admision.utalca.cl/carreras/quimica-y-farmacia/) | `UTAL-QUIMICA-FARMACIA` | 10 de 10 | 47 | 6.°: Electivo 1, Electivo 2; 7.°: Electivo 3, Electivo 4; 8.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. Los módulos que duran más de un semestre van en el primero. |
| [Técnico Superior en Administración](https://admision.utalca.cl/carreras/tecnico-superior-en-administracion/) | `UTAL-TECNICO-SUPERIOR-ADMINISTRACION` | 5 de 5 | 29 | 4.°: Electivo I, Electivo II · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Técnico Superior en Turismo Enológico](https://admision.utalca.cl/carreras/tecnico-superior-en-turismo-enologico/) | `UTAL-TECNICO-SUPERIOR-TURISMO-ENOLOGICO` | 5 de 5 | 29 | 4.°: Electivo I, Electivo II · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Técnico Superior en Vinificación y Enología](https://admision.utalca.cl/carreras/tecnico-superior-en-vinificacion-y-enologia/) | `UTAL-TECNICO-SUPERIOR-VINIFICACION-ENOLOGIA` | 5 de 5 | 29 | 4.°: Electivo I, Electivo II · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Técnico Superior en Viticultura](https://admision.utalca.cl/carreras/tecnico-superior-en-viticultura/) | `UTAL-TECNICO-SUPERIOR-VITICULTURA` | 5 de 5 | 29 | 4.°: Electivo I, Electivo II · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Tecnología Médica](https://admision.utalca.cl/carreras/tecnologia-medica/) | `UTAL-TECNOLOGIA-MEDICA` | 10 de 10 | 43 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
| [Terapia Ocupacional](https://admision.utalca.cl/carreras/terapia-ocupacional/) | `UTAL-TERAPIA-OCUPACIONAL` | 10 de 10 | 46 | 3.°: Electivo 1; 4.°: Electivo 2; 5.°: Electivo 3; 6.°: Electivo 4; 7.°: Electivo 5 · Tiene años por trimestres: el primero va en el semestre impar y los otros dos en el par. |
