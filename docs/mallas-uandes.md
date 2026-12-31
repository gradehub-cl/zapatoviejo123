# Mallas Universidad de los Andes: fuentes y revisión

Las 40 opciones del bloque `uandes:` de `src/data/carreras.js` tienen malla en
`mallas-uandes.js`. Se cargaron el 2026-10-03 desde `admision.uandes.cl` (más
Arquitectura, Obstetricia y los tres planes 2027, que entraron después), pero
hasta ahora no había registro de qué documento se leyó. Este archivo lo deja:
enlace, fecha y SHA-256 de cada documento, revisado el **2026-12-26** contra lo
cargado. Si la UAndes cambia un PDF, el SHA-256 deja de calzar.

## De dónde sale

- **Lista:** [admision.uandes.cl/carreras](https://admision.uandes.cl/carreras),
  bajada el 2026-12-26. Enlaza 26 fichas `/carreras/area-…/…`, 8 de
  bachillerato (`/carreras/programas-de-bachillerato/…`) y
  `/administracion-de-servicios`. También enlaza «Derecho e Historia», que no es
  una opción de `uandes:` y queda fuera.
- **Documento:** cada ficha enlaza la malla (`/docs/default-source/carreras/…`).
  Se bajó con `curl`, uno por segundo, y se calculó su SHA-256. Los documentos
  no están en el repo.
- **robots.txt (2026-12-26):** `admision.uandes.cl/robots.txt` da 404, así que
  no cierra nada. `www.uandes.cl/robots.txt` solo tiene `Disallow: /wp-admin/` y
  `Disallow: /comunicaciones/` (más `Allow: /wp-admin/admin-ajax.php`) y no
  nombra a ningún bot. No se leyó nada de esas rutas.
- **Tipos:** 17 documentos traen texto. Los otros 18 son imagen: 13 PDF sin capa
  de texto (Ingeniería Comercial, Arquitectura, las cinco ingenierías civiles y
  seis bachilleratos), Ciencia Política y Sociología en `.jpg`, y Párvulos y
  las dos Pedagogías, que son JPEG aunque la URL termine en `.pdf`. En octubre,
  las ingenierías se leían como PDF con texto; hoy son imagen.
- **Cómo se comparó:** en el Mac no hay `pdftotext`. Los PDF con texto se leyeron
  con PDFKit, con la posición de cada línea (como en `docs/mallas-uchile.md`):
  cada línea va a su columna según la x, y las líneas que están cerca en
  vertical forman un casillero. Después se comparó cada casillero, por semestre,
  con lo cargado (sin tildes ni mayúsculas). Las imágenes se pasaron a 4000 px y
  se miraron columna por columna junto a lo cargado. El OCR de Vision solo
  sirvió para encontrar diferencias; el resultado sale de mirar la imagen.

## Criterio

Es el del encabezado de `mallas-uandes.js`: fuera los casilleros que no nombran
un curso (Electivo, Optativo, Minor, Mención o «Curso de Mención N», PEG,
Especialización I–VIII, Asignatura Optativa de Profundización) y los hitos que
no son ramos (Hito evaluativo, Examen de grado, Defensa de proyecto, Práctica
operativa o inicial dibujada como barra, Licenciatura y Título). Tampoco son
diferencias las erratas que el archivo ya corrige («Númericos», «Maviso de
Datos», «Factcheking», «Exámen de Grado»), «Teología 1/2» como «Teología I/II»,
el envoltorio de «PEG / Teología I», «PEG Teológico (Teología III)» y «Teología
Profundizada HUM310», ni la opción con nombre en los casilleros «X / Seminario
Optativo Humanidades». Las marcas «(*)» («se puede convalidar») y «Nueva» no son
parte del nombre.

Diferencias del lector que no son cambios:

- **Derecho:** la capa de texto dice «Derech Civil III» (falta la o), pero en el
  dibujo dice «Derecho».
- **Enfermería, Odontología, Kinesiología, International Business, Marketing:**
  el texto pega el último ramo a la barra vertical que está al lado
  («… LICENCIATURA», «… OPERATIVE INTERSHIP», «… HITO EVALUATIVO»).
- **Bachillerato de Medicina, Periodismo:** dos casilleros salen partidos en
  dos líneas separadas («Introducción a la | Neurobiología», «Sostenibilidad en
  las | organizaciones»).
- **Marketing y Periodismo:** el documento escribe «(Bimestral)» al lado de
  «Copywriting publicitario», «Sostenibilidad en las organizaciones» y
  «Criterios ESG». Lo cargado no lo trae. Es la duración del ramo, no su
  nombre, y no se sabe si el documento de octubre ya lo traía.

## Fuentes

`Sem.` y `Ramos` salen de `mallas-uandes.js`. En `Lectura`, «texto» es PDFKit
y «vista» es la imagen revisada a mano. Todos los documentos se leyeron el
2026-12-26.

| Opción | Código | Sem. | Ramos | Documento | SHA-256 | Lectura | Resultado |
|---|---|---:|---:|---|---|---|---|
| Administración de Servicios | `UA-ADMINISTRACION-DE-SERVICIOS` | 9 | 47 | [malla_administracion_de_servicios.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/administracion-de-servicios/malla_administracion_de_servicios.pdf) | `d8d28ad645978d64b72fb2d39f6747740f94bd375689f26fbdf370adf4332f7a` | texto | igual |
| Arquitectura | `UA-ARQUITECTURA` | 10 | 37 | [27x18cm-arquitectura.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-arquitectura/27x18cm-arquitectura.pdf?sfvrsn=ceada4e6_4) | `0933b5748fe1158babea60a16d73a3009f1d2d9c0596e9e9e2eb6b5def855ee3` | vista | igual |
| Arquitectura · Mención Emprendimiento y Negocios | `UA-ARQUITECTURA-NEGOCIOS` | 10 | 45 | [27x18cm-arquitectura.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-arquitectura/27x18cm-arquitectura.pdf?sfvrsn=ceada4e6_4) | `0933b5748fe1158babea60a16d73a3009f1d2d9c0596e9e9e2eb6b5def855ee3` | vista | igual |
| Arquitectura · Mención Diseño Urbano y Planificación | `UA-ARQUITECTURA-URBANO` | 10 | 45 | [27x18cm-arquitectura.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-arquitectura/27x18cm-arquitectura.pdf?sfvrsn=ceada4e6_4) | `0933b5748fe1158babea60a16d73a3009f1d2d9c0596e9e9e2eb6b5def855ee3` | vista | igual |
| Ciencia Política | `UA-CIENCIA-POLITICA` | 9 | 44 | [malla-ciencia-politica-uandes.jpg](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ciencias-sociales/malla-ciencia-politica-uandes.jpg?sfvrsn=1a637097_2) | `9f3730ad5e2c8dcac2d597e99e722f21eeb14caffd723c9d7d7a579ecbdec491` | vista | igual |
| Derecho | `DER-UA` | 10 | 48 | [malla_derecho_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-humanidades/documentos-derecho/malla_derecho_uandes.pdf) | `02319c08d4c4dd7a9d23137f8806db98f7e3fa8dc99b38e4cc704592ecd28599` | texto | igual |
| Derecho y Filosofía | `UA-DERECHO-Y-FILOSOFIA` | 12 | 71 | [malla-derecho-y-filosofia.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-humanidades/documentos-derecho-filosofia/malla-derecho-y-filosofia.pdf) | `119a5bddf954f6581c35cac2125f90aebf2d647ada1419093be20b1b9850aced` | texto | igual |
| Educación de Párvulos con menciones | `UA-EDUCACION-DE-PARVULOS` | 10 | 41 | [malla_educacion_de_parvulos_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-educacion/documentos-educacion-de-parvulos/malla_educacion_de_parvulos_uandes.pdf) | `7878bf9f1d0ede037a0e2a687cd0cbd7d63aaf4f8243fad26a9acb0c25a6d121` | vista | igual |
| Enfermería | `UA-ENFERMERIA` | 10 | 51 | [malla_enfermeria_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-enfermeria/malla_enfermeria_uandes.pdf) | `bc9dfe9b32d72932e5d7c61aa1174b7d635af6dd9547dbf3abb88954dfd58fa4` | texto | igual |
| Filosofía | `UA-FILOSOFIA` | 8 | 39 | [malla-filosofia-uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-humanidades/documentos-filosofia/malla-filosofia-uandes.pdf) | `d578963bac80d9b098da6ec1a64bd7a6b5d72d099e3daf35018dabe2edc8775d` | texto | igual |
| Historia | `UA-HISTORIA` | 8 | 45 | [malla-historia-uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-humanidades/documentos-historia/malla-historia-uandes.pdf) | `0f1ed3160238c24a392e120c60f2fdcbbf066af5dfe7fc1b0dbc3b215d386bbc` | texto | igual |
| Ingeniería Civil Eléctrica | `UA-INGENIERIA-CIVIL-ELECTRICA` | 11 | 54 | [malla-ingenieria-civil-electrica-uandes.pdf](https://admision.uandes.cl//docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-electrica/malla-ingenieria-civil-electrica-uandes.pdf) | `68f71dce5dbed169df8b85e36026f4704756b41044f5abb35bc26c8569b32089` | vista | igual |
| Ingeniería Civil en Ciencias de la Computación | `UA-INGENIERIA-CIVIL-EN-CIENCIAS-DE-LA-COMPUTACION` | 11 | 54 | [malla-ingenieria-civil-en-ciencias-de-la-computacion.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-en-ciencias-de-la-computacion/malla-ingenieria-civil-en-ciencias-de-la-computacion.pdf) | `451780fb59e350408e2893905e138801f17084550a33e5391627626ac090c167` | vista | igual |
| Ingeniería Civil en Obras Civiles | `UA-INGENIERIA-CIVIL-EN-OBRAS-CIVILES` | 11 | 52 | [malla-ingenieria-civil-obras-civiles.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-en-obras-civil/malla-ingenieria-civil-obras-civiles.pdf) | el de «(plan 2027)» | — | sin comparar: la ficha ya publica solo el plan 2027 |
| Ingeniería Civil en Obras Civiles (plan 2027) | `UA-INGENIERIA-CIVIL-EN-OBRAS-CIVILES-2027` | 11 | 51 | [malla-ingenieria-civil-obras-civiles.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-en-obras-civil/malla-ingenieria-civil-obras-civiles.pdf) | `b22f060591633b5b32ddf07e144fb1ba2f61b77879241d04beffe96ddbd7ae88` | vista | igual |
| Ingeniería Civil Industrial | `UA-INGENIERIA-CIVIL-INDUSTRIAL` | 11 | 53 | [malla-ingenieria-civil-industrial.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-industrial/malla-ingenieria-civil-industrial.pdf) | el de «(plan 2027)» | — | sin comparar: la ficha ya publica solo el plan 2027 |
| Ingeniería Civil Industrial (plan 2027) | `UA-INGENIERIA-CIVIL-INDUSTRIAL-2027` | 11 | 52 | [malla-ingenieria-civil-industrial.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-industrial/malla-ingenieria-civil-industrial.pdf) | `671ecdd1c3ff4c6853d37ddbe5f151e0590d675bb20b03bc294181df66a39dd3` | vista | igual |
| Ingeniería Civil Química | `UA-INGENIERIA-CIVIL-QUIMICA` | 11 | 54 | [malla-ingenieria-civil-quimica.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-civil-quimica/malla-ingenieria-civil-quimica.pdf) | `b1678aff06a9af953f02fe84cb1e17435344eb94b6151555d8f56cf8c43ecfe0` | vista | igual |
| Ingeniería Comercial | `COM-UA` | 10 | 43 | [malla-ingenieria-comercial.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/ingenieria-comercial/malla-ingenieria-comercial.pdf?sfvrsn=2c94990a_10) | `196dce9b540888cc3021e01de6be968f264fc0ac3b546ab00d0243200c04d6f9` | vista | igual |
| International Business | `UA-INTERNATIONAL-BUSINESS` | 6 | 37 | [malla-international-business.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ingenieria-y-administracion/international-business/malla-international-business.pdf?sfvrsn=79eb8e2d_7) | `8c7f35191e37fb2a0cc522abd1fc8cf61457664e60d3604cb36c06648287eb8d` | texto | igual |
| Kinesiología | `UA-KINESIOLOGIA` | 10 | 54 | [malla_kinesiologia_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-kinesiologia/malla_kinesiologia_uandes.pdf?sfvrsn=caf1ca7e_11) | el de «(plan 2027)» | — | sin comparar: la ficha ya publica solo el plan 2027 |
| Kinesiología (plan 2027) | `UA-KINESIOLOGIA-2027` | 10 | 54 | [malla_kinesiologia_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-kinesiologia/malla_kinesiologia_uandes.pdf?sfvrsn=caf1ca7e_11) | `71e81b7def8ac5aadacf7c43be00a17e8c97789c405fcb2b556a7f259f7c0e7d` | texto | igual |
| Marketing y Publicidad | `UA-MARKETING-Y-PUBLICIDAD` | 8 | 41 | [malla_marketing_publicidad_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-comunicacion/documentos-publicidad/malla_marketing_publicidad_uandes.pdf?sfvrsn=70d7f490_4) | `8a7e1f36916ec2c34d2956e2a44c7a20b456af5907f1593198b85669a0eaf373` | texto | igual |
| Medicina | `MED-UA` | 12 | 56 | [malla_medicina_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-medicina/malla_medicina_uandes.pdf) | `f7be506691ae6386fec2e01ac808101b953fcfc2fa0a563d58c189a034de1f65` | texto | igual |
| Obstetricia y Puericultura | `UA-OBSTETRICIA-Y-PUERICULTURA` | 10 | 50 | [malla_obstetricia_y_puericultura_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-obstetricia-y-puericultura/malla_obstetricia_y_puericultura_uandes.pdf) | `a85f7ba3aa1a60468c123727b776544678663b4703743951a6dc64bc4fe33b1c` | texto | igual |
| Odontología | `UA-ODONTOLOGIA` | 11 | 54 | [malla-odontologia-uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-odontologia/malla-odontologia-uandes.pdf) | `2b8be927fe466349eb97bdf2b1cae81af61fd40d1525ecb6e6b44a76eb6ccf2e` | texto | igual |
| Pedagogía Básica con menciones | `UA-PEDAGOGIA-BASICA` | 10 | 40 | [malla_pedagogia_basica.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-educacion/documentos-pedagogia-basica/malla_pedagogia_basica.pdf) | `8d0cdb826e595cdb80a563cbd63efaaa385ab27f14c844d94178190d5fc3dc24` | vista | igual |
| Pedagogía Básica Bilingüe Inglés Español | `UA-PEDAGOGIA-BASICA-BILINGUE` | 10 | 47 | [malla_pedagogia_basica_bilingue_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-educacion/documentos-pedagogia-basica-bilingue/malla_pedagogia_basica_bilingue_uandes.pdf) | `181d8c40dbf84ae8ebd8f4906c43d324f342715fd7588dc3135394799a8d646f` | vista | igual |
| Periodismo y Comunicación Estratégica | `UA-PERIODISMO-Y-COMUNICACION-ESTRATEGICA` | 8 | 47 | [malla_periodismo_y_comunicacion_estrategica_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-comunicacion/documentos-periodismo/malla_periodismo_y_comunicacion_estrategica_uandes.pdf?sfvrsn=8c1a79be_8) | `a3916bb889300355dd6340d569db1986287ff055bafa91968dc02fb25138607f` | texto | igual |
| Psicología | `PSI-UA` | 10 | 46 | [malla_psicologia_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-psicologia/malla_psicologia_uandes.pdf) | `01cf68a81724fce40bb0b7e364eb742fe4b5a4bc6d3e8cb78f9c81a672067181` | texto | igual |
| Sociología | `UA-SOCIOLOGIA` | 9 | 45 | [malla-sociologia-uandes.jpg](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-ciencias-sociales/malla-sociologia-uandes.jpg?sfvrsn=43f63caa_4) | `c89cb1d982276c02890b1e7c2024fb1c7bf5cb481888b961b4b4f657c233fcfb` | vista | igual |
| Terapia Ocupacional | `UA-TERAPIA-OCUPACIONAL` | 10 | 63 | [malla_terapia_ocupacional_uandes.pdf](https://admision.uandes.cl/docs/default-source/carreras/documentos-area-salud/documentos-terapia-ocupacional/malla_terapia_ocupacional_uandes.pdf?sfvrsn=cfb40237_16) | `10365c4563cc1161246a9559897ae0cc6fe007cda35ebf6a5e11889aa1074e28` | texto | igual |
| Bachillerato de Derecho | `UA-BACHILLERATO-DE-DERECHO` | 2 | 15 | [bachillerato_derecho.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-derecho/bachillerato_derecho.pdf) | `10c470a5f20cc6685e1678df1c442d63159f05b0543aa06549021bab764cdc71` | vista | **cambió** |
| Bachillerato de Enfermería | `UA-BACHILLERATO-DE-ENFERMERIA` | 2 | 15 | [bachillerato_enfermeria.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-enfermeria/bachillerato_enfermeria.pdf) | `faf30ebe9e665d4e7eb0519dd29adbb36b04e5501c6e1e2d3873f2ad34f9990e` | vista | **cambió** |
| Bachillerato de Ingeniería Civil | `UA-BACHILLERATO-DE-INGENIERIA-CIVIL` | 2 | 14 | [bachillerato_ingenieria-civil.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-ingenieria-civil/bachillerato_ingenieria-civil.pdf) | `5a988406eea4d69a2042bb4174b189bb88f051a73f0377fd9fbc14740b5f0e25` | vista | **cambió** |
| Bachillerato de Ingeniería Comercial | `UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL` | 2 | 14 | [bachillerato_ingenieria_comercial.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-ingenieria-comerial/bachillerato_ingenieria_comercial.pdf) | `452d69211537d99515f01af5ba759066900549c2a01a98266cdae5282c4cdd77` | vista | **cambió** |
| Bachillerato de Medicina | `UA-BACHILLERATO-DE-MEDICINA` | 2 | 16 | [bachillerato-de-medicina.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-medicina/bachillerato-de-medicina.pdf) | `6c0f1cac307fe53a92a1b7b6e34b53d7feccb26ed5805e695c2bcf03567ff1f0` | texto | igual |
| Bachillerato de Obstetricia y Puericultura | `UA-BACHILLERATO-DE-OBSTETRICIA-Y-PUERICULTURA` | 2 | 15 | [bachillerato_obstetricia.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-obstetricia/bachillerato_obstetricia.pdf) | `b598f7a62af2804265e766975f7aec6e4d18f0f4f36aa33d2849072fef1f2e90` | texto | **cambió** |
| Bachillerato de Odontología | `UA-BACHILLERATO-DE-ODONTOLOGIA` | 2 | 16 | [bachillerato_odontologia.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-odontologia/bachillerato_odontologia.pdf) | `3c592f663558e105affe44ed788f44ef8ec23aaef657be6749072d99cbfebed3` | vista | igual |
| Bachillerato de Psicología | `UA-BACHILLERATO-DE-PSICOLOGIA` | 2 | 16 | [bachillerato_psicologia.pdf](https://admision.uandes.cl/docs/default-source/carreras/programas-bachillerato/bachillerato-de-psicologia/bachillerato_psicologia.pdf) | `9f7c081adeb2fad1ce6d07555c90b457d76c328f621660b35063d5e6693a2022` | vista | **cambió** |

Arquitectura y sus dos menciones usan el mismo documento. Las tres opciones
«hasta 2026» (Obras Civiles, Industrial y Kinesiología) apuntan hoy al mismo
enlace que su «(plan 2027)», porque la ficha reemplazó el documento el
2026-10-05 (ver el encabezado de `mallas-uandes.js`). El plan anterior ya no
está publicado y no hay con qué compararlo.

Resumen: 17 opciones se compararon por texto, 20 a la vista y 3 quedaron sin
comparar. Siguen iguales 31 y cambiaron 6.

## Qué cambió

Cambiaron 6 de los 8 bachilleratos. Las fichas no dicen desde qué cohorte rige
cada cambio, pero tres documentos lo presentan como «Malla Fortalecida» o
«Nueva Malla»: es la oferta de Admisión 2027. Bachillerato de Medicina y de
Odontología siguen iguales.

### Bachillerato de Derecho (`UA-BACHILLERATO-DE-DERECHO`)

- 2°: se **agrega** «Taller de vocación y servicio». El resto (8 + 7) sigue igual.

### Bachillerato de Ingeniería Civil (`UA-BACHILLERATO-DE-INGENIERIA-CIVIL`)

- 2°: se **agrega** «Taller de vocación y servicio». El resto (7 + 7) sigue igual.

### Bachillerato de Psicología (`UA-BACHILLERATO-DE-PSICOLOGIA`)

- 1°: «Taller de Habilidades para el Servicio» pasa a llamarse **«Taller de
  vocación y servicio»**. El resto sigue igual.

### Bachillerato de Enfermería (`UA-BACHILLERATO-DE-ENFERMERIA`): «Malla Fortalecida»

- 1°: «Introducción a la Química» pasa a ser **«Química»** (se dicta en un solo
  semestre). «Introducción a la Fisiología» **baja a 2°**. «Bases Matemáticas»
  **sube de 2° a 1°**.
- 2°: sale «Química». Entran «Introducción a la Fisiología» y la nueva
  **«Microbiología y Parasitología»**.
- Queda así. 1°: Introducción a la Biología, Química, Taller de Vocación y
  Servicio, Bases Matemáticas, Comunicación Escrita I, Pensamiento Crítico I,
  Historia de Occidente y Antropología. 2°: Introducción a la Fisiología,
  Bioquímica, Primeros Auxilios, Microbiología y Parasitología, Comunicación
  Escrita II, Pensamiento Crítico II y Comunicación Oral. Son 8 + 7, igual que
  antes.

### Bachillerato de Obstetricia y Puericultura (`UA-BACHILLERATO-DE-OBSTETRICIA-Y-PUERICULTURA`): «Malla Fortalecida»

- 1°: «Introducción a la Química» pasa a ser **«Química»**. **Sale**
  «Introducción a la Fisiología Reproductiva». «Bases Matemáticas» **sube de 2°
  a 1°**.
- 2°: sale «Química». Entran **«Introducción a la Fisiología»** y la nueva
  **«Microbiología y Parasitología»**.
- Queda igual que el Bachillerato de Enfermería, ramo por ramo (8 + 7).

### Bachillerato de Ingeniería Comercial (`UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL`): «Nueva Malla»

Se rehízo para calzar con la malla nueva de Ingeniería Comercial (`COM-UA`, que
sigue igual).

| Semestre | Cargado | Documento 2026-12-26 |
|---|---|---|
| 1° | Introducción a la Economía I, Comunicación Oral, Introducción a la Matemática, Introducción a la Contabilidad, Comunicación Escrita I, Pensamiento Crítico I, Historia de Occidente, Antropología | Precálculo, Introducción a la Economía I, Propósito y Marca Personal, Comunicación Escrita I, Pensamiento Crítico I, Antropología y Economía, Comunicación Oral |
| 2° | Introducción a la Economía II, Fundamentos del Emprendimiento y la Innovación, Precálculo, Contabilidad, Comunicación Escrita II, Pensamiento Crítico II | Cálculo, Introducción a la Economía II, Taller de Vocación y Servicio, Comunicación Escrita II, Pensamiento Crítico II, Management, Programación con Inteligencia Artificial |

Salen Introducción a la Matemática, Introducción a la Contabilidad,
Contabilidad, Historia de Occidente, Antropología y Fundamentos del
Emprendimiento y la Innovación. Entran Propósito y Marca Personal, Antropología
y Economía, Cálculo, Taller de Vocación y Servicio, Management y Programación
con Inteligencia Artificial. Precálculo baja de 2° a 1°. Pasa de 8 + 6 a 7 + 7.

## Pendiente

- **Las 6 que cambiaron**, una PR cada una. Si el cambio es solo para quienes
  entran en 2027, cada una va como opción aparte por año de ingreso (la actual
  con `hastaIngreso:2026` y una «(plan 2027)» con `desdeIngreso:2027`), como en
  `docs/mallas-udd.md` («Revisión del 2026-12-22»). Derecho, Ingeniería Civil y
  Psicología cambian un solo casillero; Enfermería, Obstetricia e Ingeniería
  Comercial cambian varios ramos.
- **Las 3 sin comparar:** Ingeniería Civil en Obras Civiles, Ingeniería Civil
  Industrial y Kinesiología «hasta 2026». La ficha ya no publica el plan
  anterior, así que hoy no hay fuente oficial para revisarlo. Si se encuentra
  otra publicación oficial de la UAndes (un decreto, la página de la escuela),
  se agrega aquí.
- **«(Bimestral)»** en Marketing y Periodismo: falta decidir si se agrega al
  nombre. Hoy no cambia el ramo.

## Prerrequisitos: buscados y no publicados (2026-12-31)

Los reglamentos que se encontraron (Ingeniería 2026, FCEE de agosto de
2026, Derecho, Psicología, Comunicación, Medicina, Nutrición, Terapia Ocupacional,
Kinesiología, Odontología 2018 y 2024, Administración de Servicios, Bachillerato,
Educación, Enfermería y Obstetricia) dicen que hay prerrequisitos, pero ninguno
trae la lista: vive en Banner y en los syllabus de Canvas. La página de
[minors](https://www.uandes.cl/estudiantes/minors/prerrequisitos-y-creditos/) solo
da la regla general. Nada se cargó: el planificador sigue el orden de la malla.

**Qué pedirle a un estudiante:** pantallazo de Banner (catálogo o inscripción) donde
salgan los prerrequisitos de los ramos de su carrera, o la primera página del
syllabus de cada ramo.
