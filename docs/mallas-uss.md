# Mallas Universidad San Sebastián: fuentes y decisiones

Revisión del 2026-12-14. Antes la USS se podía elegir como institución pero no
traía carreras: se escribía el nombre y los ramos a mano. Ahora trae **36
opciones declarables, 31 con malla** (1419 ramos). Odontología se sumó el
2026-12-20 y Medicina el 2026-12-21, las dos leídas a mano.

## De dónde sale

La lista es la de admisión 2027 en [admision.uss.cl/carreras](https://admision.uss.cl/carreras)
(33 carreras). Tecnología Médica se declara por mención (las 4 que nombra su
ficha); solo la de Imagenología y Física Médica tiene malla publicada. Cada
ficha enlaza un PDF «Malla curricular» en `cdn.uss.cl/mallas/`. Los PDF se
bajaron con `curl` desde el Mac y se leyeron con `pdftotext -bbox`: cada palabra
va a la columna del encabezado «N Semestre» más cercano y las palabras se
juntan en casilleros por cercanía vertical.

## Criterio

- **Fuera:** Electivo I/II/III (Formación Integral o Formación e Identidad),
  Electivo/Optativo de Profundización, Electivo disciplinar, Práctica
  Profesional (I/II) suelta, Práctica Inicial suelta, Práctica y Proyecto
  Profesional, Taller en Empresa, Proyecto/Memoria de Título, Taller de
  Titulación, Actividad Integradora de Titulación y la «Vía de Titulación».
- **Quedan:** prácticas con nombre (Práctica I: 1° y 2° básico, Práctica
  Profesional Neurológica, Práctica de Intervención Focalizada…), internados,
  Clínica Jurídica, Actividad de Licenciatura, Taller de Grado y los ramos
  sello (Antropología, Ética, Persona y Sociedad, Gestión Personal y
  Habilidades para la Vida, Gestión de Carrera y Desarrollo Profesional).
- Un ramo repetido va solo la primera vez. `semestres` es la cantidad de
  columnas del PDF, aunque la última quede vacía tras sacar la práctica.
- Erratas corregidas: Validaciaón, Teenangers, Incial, Etica, Clinica,
  Politicas, Psicologia, Tecnologia y «Representación Il».
- 10° semestre de Ingeniería Civil, Civil Industrial, Civil Informática, Civil
  en Minas y Geología: el PDF imprime el ramo disciplinar encima de la leyenda
  de la vía de titulación; se leyó a mano (Planificación y Control de la
  Construcción, Gestión de Talento Humano, Transformación Digital y Gobierno
  TI, Gestión de Proyectos y Contratos en Minería, Geología Andina y
  Geopatrimonio).
- Odontología se leyó a mano el 2026-12-20, columna por columna mirando la
  página 2 del PDF: sí trae «SEMESTRE 1» a «SEMESTRE 12» (agrupados en años
  01–06 y tres ciclos), pero con otra maqueta, y el lector automático no la
  calzó; el texto extraído sale por filas y mezcla columnas. Fuera «Electivo
  I/II/III: Formación Integral», «Electivo de Formación Continua I/II» y los
  dos «Hito evaluativo integrativo» (la franja vertical entre ciclos, no son
  ramos). Quedan el Internado Clínico Asistencial, Proyecto de Investigación
  Aplicada y Proyecto de Salud Comunitaria. Los tres ramos de gestión van con
  las mayúsculas de la mayoría de las mallas USS (el PDF trae dos en
  minúscula). El 12.° trae un solo ramo: es lo que dice el PDF.
- Medicina se leyó a mano el 2026-12-21, columna por columna mirando la página
  2 del PDF (PDFKit): trae «SEMESTRE 1» a «SEMESTRE 14» (años 01–07, tres
  ciclos), con la misma maqueta de Odontología. Fuera los cuatro «Electivo de
  Formación Integral I–IV» (en 4.°, 5.° y 6.°), las barras «LICENCIADO/A EN
  MEDICINA» y «TÍTULO PROFESIONAL DE MÉDICO/A CIRUJANO/A», los rótulos de
  ciclo y la nota sobre semestre alterno de las asignaturas clínicas. Quedan
  los internados, Integración ABP I/II, Razonamiento Médico - Clínico I–IV,
  Estrategias para el Aprendizaje, Antropología y Ética. Se respeta la
  escritura del PDF: «Físico - Matemáticas» y «Médico - Clínico» con guion
  entre espacios, «Ginecología-Obstetricia» sin. El 4.° trae cuatro ramos: es
  lo que dice el PDF. **Decisión abierta (Lucas/Martín):** «Internado Electivo
  I» (12.°) e «Internado Electivo II» (13.°) quedan porque son casilleros de
  internado con nombre; si se tratan como electivos y se sacan, Medicina queda
  en 60 ramos.

## Sin malla

- Bachillerato en Ciencias de la Salud: el PDF es una lámina con las carreras
  de destino; dura 2 semestres y sus ramos quedan mezclados con el texto.
- Licenciatura en Literatura: la ficha no enlaza malla.
- Tecnología Médica, menciones Laboratorio Clínico, Morfofisiopatología y
  Oftalmología: la USS publica una sola malla (Imagenología).
- La USS tiene más carreras que las de esta lista (vespertinas, sedes
  regionales con otra oferta); se pueden escribir a mano.

## Fuentes

| Carrera | Clave | Ramos | Sem. | SHA-256 del PDF |
|---|---|---:|---:|---|
| [Administración en Ecoturismo](https://cdn.uss.cl/mallas/malla-administracion-ecoturismo-uss.pdf) | `USS-ADMINISTRACION-EN-ECOTURISMO` | 39 | 8 | `074f8774513d9ef9…` |
| [Administración Pública](https://cdn.uss.cl/mallas/malla-administracion-publica-uss.pdf) | `USS-ADMINISTRACION-PUBLICA` | 42 | 10 | `3222cec5e604f4d7…` |
| [Animación Digital](https://cdn.uss.cl/mallas/malla-animacion-digital-uss.pdf) | `USS-ANIMACION-DIGITAL` | 40 | 10 | `a2c8fc2d5c2a2fb2…` |
| [Arquitectura](https://cdn.uss.cl/mallas/malla-arquitectura-uss.pdf) | `USS-ARQUITECTURA` | 41 | 11 | `5a72ef9252490657…` |
| [Bioquímica](https://cdn.uss.cl/mallas/malla-bioquimica-uss.pdf) | `USS-BIOQUIMICA` | 43 | 10 | `b1f7b26cc0519391…` |
| [Derecho](https://cdn.uss.cl/mallas/malla-derecho-uss.pdf) | `USS-DERECHO` | 48 | 10 | `894c77a82fa0c926…` |
| [Enfermería](https://cdn.uss.cl/mallas/malla-enfermeria-uss.pdf) | `USS-ENFERMERIA` | 45 | 10 | `541ea57e85f6a9c6…` |
| [Fonoaudiología](https://cdn.uss.cl/mallas/malla-fonoaudiologia-uss.pdf) | `USS-FONOAUDIOLOGIA` | 46 | 10 | `00dd788330465242…` |
| [Geología](https://cdn.uss.cl/mallas/malla-geologia-uss.pdf) | `USS-GEOLOGIA` | 45 | 10 | `a097016e5037327b…` |
| [Ingeniería Civil](https://cdn.uss.cl/mallas/malla-ingenieria-civil-uss.pdf) | `USS-INGENIERIA-CIVIL` | 46 | 10 | `16b5f4bf374a5677…` |
| [Ingeniería Civil Eléctrica](https://cdn.uss.cl/mallas/malla-ingenieria-civil-electrica-uss.pdf) | `USS-INGENIERIA-CIVIL-ELECTRICA` | 45 | 10 | `71681a4a2be82335…` |
| [Ingeniería Civil en Minas](https://cdn.uss.cl/mallas/malla-ingenieria-civil-minas-uss.pdf) | `USS-INGENIERIA-CIVIL-EN-MINAS` | 46 | 10 | `28d96c8d81f0064f…` |
| [Ingeniería Civil Industrial](https://cdn.uss.cl/mallas/malla-ingenieria-civil-industrial-uss.pdf) | `USS-INGENIERIA-CIVIL-INDUSTRIAL` | 45 | 10 | `b2d78b50225e8e7d…` |
| [Ingeniería Civil Informática](https://cdn.uss.cl/mallas/malla-ingenieria-civil-informatica-uss.pdf) | `USS-INGENIERIA-CIVIL-INFORMATICA` | 45 | 10 | `4bba8d864985b28f…` |
| [Ingeniería Civil Mecánica](https://cdn.uss.cl/mallas/malla-ingenieria-civil-mecanica-uss.pdf) | `USS-INGENIERIA-CIVIL-MECANICA` | 45 | 10 | `53e8a79a6b628935…` |
| [Ingeniería Comercial](https://cdn.uss.cl/mallas/malla-ingenieria-comercial-uss.pdf) | `USS-INGENIERIA-COMERCIAL` | 44 | 10 | `0bf230b18847bc71…` |
| [Kinesiología](https://cdn.uss.cl/mallas/malla-kinesiologia-uss.pdf) | `USS-KINESIOLOGIA` | 46 | 10 | `664c7e4347b703ab…` |
| [Licenciatura en Arte y Conservación del Patrimonio](https://cdn.uss.cl/mallas/malla-licenciatura-arte-y-conservacion-uss.pdf) | `USS-LICENCIATURA-EN-ARTE-Y-CONSERVACION-DEL-PATRIMONIO` | 41 | 8 | `2c1e273a9761dcb0…` |
| [Licenciatura en Ciencias de la Actividad Física](https://cdn.uss.cl/mallas/malla-licenciatura-ciencias-de-la-actividad-fisica-uss.pdf) | `USS-LICENCIATURA-EN-CIENCIAS-DE-LA-ACTIVIDAD-FISICA` | 40 | 8 | `ee77238d32f06937…` |
| [Medicina](https://cdn.uss.cl/mallas/malla-medicina-uss.pdf) | `USS-MEDICINA` | 62 | 14 | `4128126d2de068d7…` |
| [Medicina Veterinaria](https://cdn.uss.cl/mallas/malla-medicina-veterinaria-uss.pdf) | `USS-MEDICINA-VETERINARIA` | 49 | 10 | `ec741e2e5e29c10b…` |
| [Nutrición y Dietética](https://cdn.uss.cl/mallas/malla-nutricion-dietetica-uss.pdf) | `USS-NUTRICION-Y-DIETETICA` | 47 | 10 | `0eb8348ef2412b86…` |
| [Obstetricia](https://cdn.uss.cl/mallas/malla-obstetricia-uss.pdf) | `USS-OBSTETRICIA` | 45 | 10 | `1155421e2d41e850…` |
| [Odontología](https://cdn.uss.cl/mallas/malla-odontologia-uss.pdf) | `USS-ODONTOLOGIA` | 58 | 12 | `c218e1a907104702…` |
| [Pedagogía en Educación Básica](https://cdn.uss.cl/mallas/malla-educacion-basica-uss.pdf) | `USS-PEDAGOGIA-EN-EDUCACION-BASICA` | 48 | 10 | `60bd95497dc1e47b…` |
| [Pedagogía en Educación Diferencial](https://cdn.uss.cl/mallas/malla-educacion-diferencial-uss.pdf) | `USS-PEDAGOGIA-EN-EDUCACION-DIFERENCIAL` | 49 | 10 | `3abdd8d3fd323321…` |
| [Pedagogía en Inglés](https://cdn.uss.cl/mallas/malla-educacion-ingles-uss.pdf) | `USS-PEDAGOGIA-EN-INGLES` | 48 | 10 | `253b4f83477c856d…` |
| [Psicología](https://cdn.uss.cl/mallas/malla-psicologia-uss.pdf) | `USS-PSICOLOGIA` | 43 | 10 | `b9fa543ba01ebeef…` |
| [Química y Farmacia](https://cdn.uss.cl/mallas/malla-quimica-farmacia-uss.pdf) | `USS-QUIMICA-Y-FARMACIA` | 47 | 10 | `391ffb9b8fa56f33…` |
| [Tecnología Médica, mención Imagenología y Física Médica](https://cdn.uss.cl/mallas/malla-tecnologia-medica-uss.pdf) | `USS-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA-Y-FISICA-MEDICA` | 46 | 10 | `2f2b761452fae6b3…` |
| [Terapia Ocupacional](https://cdn.uss.cl/mallas/malla-terapia-ocupacional-uss.pdf) | `USS-TERAPIA-OCUPACIONAL` | 45 | 10 | `1c8ed5ff9d9f0400…` |
