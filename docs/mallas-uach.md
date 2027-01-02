# Mallas UACh: fuentes y decisiones

Desde el 2027-01-02 todas las carreras traen malla y siglas, menos Interpretación
Musical Superior, que mezcla un plan por instrumento (ver «Mallas cargadas», al
final). Lo que sigue es cómo se cargó Derecho.

Revisión del 2026-11-27. Entra una carrera, **Derecho**, que es la única de la
UACh cuya facultad publica el plan ramo por ramo con el programa de cada uno:
[derecho.uach.cl/programas-y-mallas](https://derecho.uach.cl/programas-y-mallas/).
51 ramos en 9 semestres.

| Opción en GradeHub | Código | Documento | SHA-256 |
|---|---|---|---|
| Derecho | `UACH-DERECHO` | [`Plan_de_Estudos_Derecho_ATUALIZADO_page-0001.jpg`](https://derecho.uach.cl/_wp/wp-content/uploads/2020/01/Plan_de_Estudos_Derecho_ATUALIZADO_page-0001.jpg) | `521e4939c5b7550d6c682427ee3c04e3cae2bff013fa35746f7590343502ab4a` |

Valdivia y Puerto Montt comparten el plan: los programas traen el código de las
dos sedes (`DPRI115-23` / `ICJU115-23`). Por eso es una sola opción.

## Cómo se leyó

- La página lista los diez semestres con sus casilleros y, al lado, publica la
  malla como imagen («Datos octubre 2024»). Se leyó la imagen casillero por
  casillero y **coincide con la lista de la página** en los diez semestres.
- La página enlaza además el programa de 47 ramos obligatorios, vigentes (2025 y
  2026).

## Qué quedó fuera

Mismo criterio que las otras universidades: los casilleros que no nombran un
curso y los hitos que no son ramos.

- **Optativo de Formación General** (4°) y **Optativo de Formación Profesional I
  a V** (5° a 9°).
- **Examen de Licenciatura**, que es lo único del 10° semestre. Por eso la malla
  llega hasta 9°.

Educación Física y Salud y Pasantía Profesional nombran un ramo y van.

## Lo que no es transcripción literal

- «Redacción de contratos» va como «Redacción de Contratos», igual que en la
  imagen de la malla.
- «Educación Física y Salud» va sin el asterisco con que la página avisa que la
  dicta el Centro de Deporte y Recreación.
- Van los nombres de la página. La imagen abrevia o cambia tres: «Derecho
  Internacional de los DDHH», «Conceptos Fundamentales del Derecho Privado» y
  «Títulos de Créditos e Insolvencia».
- El programa de «Litigación Civil de Familia y del Trabajo» lo titula con coma
  («Litigación Civil, de Familia y del Trabajo»); va como en la página y la
  malla.

## Donde la malla y el programa no coinciden

**Redacción de Instrumentos Administrativos** está en 6° en la página y en la
imagen de la malla; su programa dice «VII semestre». Va en 6°.

## Pautas

En `src/data/uach-pautas.js` hay **23 pautas**, transcritas el 2026-11-27 de los
programas que enlaza la misma página. Cada una lleva al lado el código de sus
dos sedes, el período que declara el programa y la URL del PDF.

**Qué entró.** Solo los programas que traen la lista «Evaluaciones (fechas y
ponderaciones)» y son coherentes consigo mismos. Todos escriben igual: las
parciales forman la nota de presentación a examen (NPE), y la final pondera NPE
y examen. En el archivo va el peso sobre la nota final («NPE 65%: dos pruebas de
50%» son 32,5 y 32,5).

| Semestre | Ramos con pauta | NPE / examen |
|---|---|---|
| 1° | Sistema Jurídico, Historia del Derecho, Jurisdicción | 70 / 30 |
| 2° | Razonamiento Jurídico, Conceptos Fundamentales de Derecho Privado, Derecho Constitucional Orgánico | 70 / 30 |
| 2° | Introducción a la Profesión Jurídica | sin examen |
| 3° | Acto Jurídico | 65 / 35 |
| 4° | Bienes, Derecho Internacional de los Derechos Humanos, Derecho Económico, Derecho Procesal Constitucional | 65 / 35 |
| 5° | Bases del Derecho Administrativo | 60 / 40 |
| 6° | Contratos, Derecho Tributario, Control y Responsabilidad de la Administración, Regulaciones Ambientales y de Recursos Naturales | 60 / 40 |
| 7° | Redacción de Contratos | 60 / 40 |
| 8° | Resolución de Conflictos del Trabajo, Títulos de Crédito e Insolvencia, Derecho y Procedimientos de Familia, Derecho y Procedimientos de Consumo | 60 / 40 |
| 8° | Litigación Penal | sin examen |

**Qué quedó fuera y por qué.**

- **Dos programas que se contradicen.** Historia del Derecho Chileno reparte la
  presentación en 35%, 30% y 45%, que suman 110%. Derecho Probatorio dice «NPE en
  un sesenta por ciento (65%) y de NEF en un cuarenta por ciento (35%)». No se
  elige por ellos.
- **22 programas con los pesos dentro de la tabla de unidades** («40% de NPE»,
  «Examen Final 40% NF»), sin la lista. Hay que transcribirlos leyendo cada PDF.
- Los dos ramos cuyo enlace abre el programa de Bienes (Taller de Resolución de
  Casos Prácticos e Informe Jurídico) y los tres sin programa.

**El reglamento.** Los programas remiten al Título IV del
[Reglamento Interno de la Carrera de Derecho](https://derecho.uach.cl/_wp/wp-content/uploads/documentos/11-Reglamento-Interno-de-la-Carrera-de-Derecho.pdf)
(Resolución N° 075 de 2017; SHA-256
`8c85acf72491e73319abb991917b3da12bb391321f62fac8a2f8badea6310768`). Es un PDF
escaneado: se leyeron las páginas 4, 5 y 6 como imagen.

- **Art. 16:** para rendir el examen hay que tener 3,5 de presentación,
  aproximada a la décima. «En caso contrario, la nota final en la asignatura
  será la nota de presentación a examen.» Es la compuerta de cada pauta con
  examen: `min:3.5`, `cap:'self'`, sin `exacto`.
- **Art. 10:** el examen final es obligatorio. No hay eximición ni nota mínima
  de examen.
- **Art. 13:** al menos dos parciales, ninguna sobre el 50% de la presentación.
  El refundido de 2025 agrega «ni superior a tres»; Derecho Tributario publica
  cuatro y va como su programa.
- **Art. 20:** la final es 60% presentación y 40% examen, a la décima, y se
  aprueba con 4,0.

Los programas de 2025 y 2026 ya usan 70/30 en 1° y 2° y 65/35 en 3° y 4°, que es
lo que dice el
[texto refundido de 2025](https://derecho.uach.cl/_wp/wp-content/uploads/documentos/1195-Nuevo-texto-refundido-del-Reglamento-Interno-de-la-Carrera-de-Derecho.pdf)
(SHA-256 `4315a9c4886e0d84ab5a4448c488be191bb9912e9aef729ce39736f74b2bb8da`),
publicado «a la espera de ser aprobado por la Dirección de Pregrado». Manda lo
que dice cada programa. El refundido cambia además el art. 16: con menos de 3,5
«la asignatura se entenderá reprobada», sin decir con qué nota; la compuerta da
el mismo resultado, reprobado.

**Redondeo.** La presentación completa se aproxima a la décima según el
art. 16, antes de ponderarla con el examen. Por ejemplo, en Contratos, con
parciales 3,5 y 3,6, la presentación es 3,6. Con examen 4,5, la nota final es 4,0.

**Vigencia.** Cada pauta lleva su `periodo`. Solo cuatro son de 2026-2; las otras
19 (una de 2025-1, trece de 2025-2 y cinco de 2026-1) se muestran como de un
período anterior. Los programas cambian
cada semestre: hay que volver a leerlos.

**Servidor.** `supabase/consenso_periodo.sql` trae el registro de pautas
oficiales regenerado con estas 23. El SQL no se despliega solo: se aplica con
`node bin/sql-produccion.js aplicar supabase/consenso_periodo.sql`, y el repo no
registra si ya se hizo. Mientras no se aplique, el servidor no las reconoce como oficiales frente al
consenso de estudiantes.

## Pendiente

- **Las otras 22 pautas**, que tienen los pesos dentro de la tabla de unidades, y
  las dos que se contradicen, si la Escuela las corrige.
- **Regla de nota del tenant.** No se declaró nada en `GH_REGLAS_NOTA_POR_TENANT`:
  rige la regla común (1 a 7, 4,0, a la décima), que es lo que dice el art. 20.
  Ese reglamento es de Derecho, no de toda la UACh.
- **Ocho enlaces de la página llevan al programa de otro ramo** («Informe
  Jurídico» y «Taller de Resolución de Casos Prácticos» abren el de Bienes). No
  afecta la malla, pero sí a quien quiera transcribir esas pautas.
- **El resto de la UACh:** no se buscó una fuente equivalente.
- **Licencia:** no se localizó una licencia de reutilización.

## Lista de carreras de admisión

Para que quien estudia otra carrera de la UACh la elija en vez de escribirla a
mano (#1445), `CARRERAS_DECLARABLES.uach` trae, debajo de Derecho, el resto de la
oferta de pregrado (#2480). Entraron sin malla; los planes llegaron el 2027-01-02.

**Fuente.** El menú «Carreras» de `https://www.uach.cl/admision/valdivia`, leído
con `curl -sL -A "Mozilla/5.0"` el 25-12-2026 (HTTP 200, 65 400 bytes, SHA-256
`493f4d8040f89b668f3eba20a3c851ed75c6a292941a40039ef8a6390aec822d`). El
`robots.txt` de `www.uach.cl`, mirado antes de leer, solo cierra `/facultades/`, y
no se entró ahí. `admision.uach.cl/carreras/` da 404.

**Fichas.** El menú enlaza 67 fichas: 48 de Valdivia (31 bajo
`/admision/valdivia/<slug>` y 17 bajo `/admision/va1divia/<slug>`, con un «1»: es
la dirección real del sitio), 18 de Puerto Montt (`/admision/puerto-montt/<slug>`)
y 1 de Osorno (`/admision/osorno/medicina-osorno`). Las 67 se bajaron el mismo día
y respondieron 200, y en todas el `<h2>` de la ficha coincide con el nombre del
menú, así que no hubo que elegir entre los dos. Criterio: una opción por ficha,
con el nombre del menú.

**Sedes**, como en la UdeC (criterio fijado por el líder del turno nocturno;
Martín lo puede cambiar): cada sede tiene su ficha y su plan (`car=` distinto),
así que las de Valdivia van sin sede, las de Puerto Montt con « – Puerto Montt» al
final («Psicología – Puerto Montt») y la de Osorno, que el menú llama «Medicina
Osorno», como «Medicina – Osorno».

**Derecho no cambia.** Sigue siendo la única opción, con su malla `UACH-DERECHO`,
para las dos sedes (comparten plan, ver arriba); no se agregó «Derecho – Puerto
Montt». Ojo para quien siga: las dos fichas de Derecho enlazan códigos de plan
distintos (`car=1782` Valdivia, `car=1835` Puerto Montt); no se revisó si difieren.

**Fuera.** «Continuidad de Estudios», que el menú enlaza aparte
(`/admision/continuidad-de-estudios`), no es admisión regular de pregrado. Tampoco
hay carreras de Coyhaique: `https://www.uach.cl/admision/coyhaique` redirige a
`uach.cl/noencontrada.php` («UACh - No encontrado») y el menú no enlaza ninguna
ficha de esa sede.

**Conteo.** 67 fichas menos las dos de Derecho son 65 opciones nuevas; con la de
Derecho, 66 en total. (La tarea esperaba 16 fichas bajo `va1divia`; el menú del
25-12-2026 trae 17.)

**Planes, para las PRs que vengan.** Cada ficha enlaza su plan en
`https://www.uach.cl/dw/admision/plandeestudio.php?car=<n>` (HTML con sigla y
nombre de ramo por semestre; Kinesiología es `car=1776`). De ahí salen las mallas
y siglas del final.

| Opción en GradeHub | Ficha | `car` |
|---|---|---|
| Administración Empresas de Turismo | `valdivia/administracion-empresas-de-turismo` | 1754 |
| Administración Pública | `valdivia/administracion-publica` | 1838 |
| Agronomía | `valdivia/agronomia` | 1700 |
| Antropología | `valdivia/antropologia` | 1729 |
| Arquitectura | `valdivia/arquitectura` | 1733 |
| Artes Musicales y Sonoras | `valdivia/artes-musicales-y-sonoras` | 1833 |
| Auditoría | `valdivia/auditoria` | 1703 |
| Biología | `valdivia/biologia` | 1850 |
| Biología Marina | `valdivia/biologia-marina` | 1701 |
| Bioquímica | `valdivia/bioquimica` | 1702 |
| Creación Audiovisual | `valdivia/creacion-audiovisual` | 1836 |
| Derecho (opción existente, con malla) | `valdivia/derecho` | 1782 |
| Diseño | `valdivia/diseno` | 1834 |
| Enfermería | `valdivia/enfermeria` | 1705 |
| Geografía | `valdivia/geografia` | 1814 |
| Geología | `valdivia/geologia` | 1821 |
| Ingeniería Civil Acústica | `valdivia/ingenieria-civil-acustica` | 1730 |
| Ingeniería Civil Electrónica | `valdivia/ingenieria-civil-electronica` | 1736 |
| Ingeniería Civil Industrial | `valdivia/ingenieria-civil-industrial` | 1822 |
| Ingeniería Civil Mecánica | `valdivia/ingenieria-civil-mecanica` | 1779 |
| Ingeniería Civil en Informática | `valdivia/ingenieria-civil-en-informatica` | 1708 |
| Ingeniería Civil en Obras Civiles | `valdivia/ingenieria-civil-en-obras-civiles` | 1704 |
| Ingeniería Comercial | `valdivia/ingenieria-comercial` | 1709 |
| Ingeniería Naval | `valdivia/ingenieria-naval` | 1740 |
| Ingeniería Plan Común | `valdivia/ingenieria-plan-comun` | 1852 |
| Ingeniería en Alimentos | `valdivia/ingenieria-en-alimentos` | 1753 |
| Ingeniería en Conservación de Recursos Naturales – Ingeniería Forestal | `valdivia/ingenieria-en-conservacion-de-recursos-naturales-ingenieria-forestal` | 1827 |
| Ingeniería en Construcción | `valdivia/ingenieria-en-construccion` | 1737 |
| Interpretación Musical Superior | `valdivia/interpretacion-musical-superior` | 1853 |
| Kinesiología | `valdivia/kinesiologia` | 1776 |
| Licenciatura en Artes Visuales | `valdivia/licenciatura-en-artes-visuales` | 1765 |
| Licenciatura en Ciencias con Mención | `va1divia/licenciatura-en-ciencias-con-mencion` | 1816 |
| Medicina | `va1divia/medicina` | 1713 |
| Medicina Veterinaria | `va1divia/medicina-veterinaria` | 1714 |
| Obstetricia y Puericultura | `va1divia/obstetricia-y-puericultura` | 1715 |
| Odontología | `va1divia/odontologia` | 1789 |
| Pedagogía en Comunicación en Lengua Inglesa | `va1divia/pedagogia-en-comunicacion-en-lengua-inglesa` | 1785 |
| Pedagogía en Educación Física, Deportes y Recreación | `va1divia/pedagogia-en-educacion-fisica-deportes-y-recreacion` | 1774 |
| Pedagogía en Educación Parvularia | `va1divia/pedagogia-en-educacion-parvularia` | 1842 |
| Pedagogía en Historia y Ciencias Sociales | `va1divia/pedagogia-en-historia-y-ciencias-sociales` | 1777 |
| Pedagogía en Lenguaje y Comunicación | `va1divia/pedagogia-en-lenguaje-y-comunicacion` | 1784 |
| Periodismo | `va1divia/periodismo` | 1756 |
| Psicología | `va1divia/psicologia` | 1826 |
| Química | `va1divia/quimica` | 1849 |
| Química y Farmacia | `va1divia/quimica-y-farmacia` | 1734 |
| Tecnología Médica | `va1divia/tecnologia-medica` | 1728 |
| Terapia Ocupacional | `va1divia/terapia-ocupacional` | 1732 |
| Trabajo Social | `va1divia/trabajo-social` | 1855 |
| Administración Pública – Puerto Montt | `puerto-montt/administracion-publica` | 1831 |
| Arqueología – Puerto Montt | `puerto-montt/arqueologia` | 1837 |
| Biología Marina – Puerto Montt | `puerto-montt/biologia-marina` | 1854 |
| Derecho (opción existente, con malla) | `puerto-montt/derecho` | 1835 |
| Enfermería – Puerto Montt | `puerto-montt/enfermeria` | 1825 |
| Fonoaudiología – Puerto Montt | `puerto-montt/fonoaudiologia` | 1787 |
| Ingeniería Ambiental – Puerto Montt | `puerto-montt/ingenieria-ambiental` | 1839 |
| Ingeniería Civil Industrial – Puerto Montt | `puerto-montt/ingenieria-civil-industrial` | 1752 |
| Ingeniería Comercial – Puerto Montt | `puerto-montt/ingenieria-comercial` | 1778 |
| Ingeniería en Información y Control de Gestión – Puerto Montt | `puerto-montt/ingenieria-en-informacion-y-control-de-gestion` | 1815 |
| Pedagogía en Educación Básica con Menciones – Puerto Montt | `puerto-montt/pedagogia-en-educacion-basica-con-menciones` | 1823 |
| Pedagogía en Educación Diferencial con Mención – Puerto Montt | `puerto-montt/pedagogia-en-educacion-diferencial-con-mencion` | 1808 |
| Pedagogía en Educación Parvularia – Puerto Montt | `puerto-montt/pedagogia-en-educacion-parvularia` | 1840 |
| Pedagogía en Matemáticas – Puerto Montt | `puerto-montt/pedagogia-en-matematicas` | 1811 |
| Psicología – Puerto Montt | `puerto-montt/psicologia` | 1788 |
| Tecnología Médica – Puerto Montt | `puerto-montt/tecnologia-medica` | 1786 |
| Terapia Ocupacional – Puerto Montt | `puerto-montt/terapia-ocupacional` | 1832 |
| Trabajo Social – Puerto Montt | `puerto-montt/trabajo-social` | 1841 |
| Medicina – Osorno | `osorno/medicina-osorno` | 1731 |

## Mallas cargadas el 2027-01-02

Transcritas con un script desde la ficha pública de cada carrera y revisadas por
semestre (cantidad de ramos, nombres raros, mayúsculas y tildes). La columna
«Fuera» dice qué casilleros no se cargaron: los que no nombran un curso
(electivos, optativos, formación general) y los repetidos («[rep]»), que van solo
la primera vez. No se cargaron créditos ni ponderaciones.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Medicina – Osorno](https://www.uach.cl/dw/admision/plandeestudio.php?car=1731) | `UACH-MEDICINA-OSORNO` | 14 de 14 | 58 | 14.°: Electivo Optativo 1 |
| [Administración Pública – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1831) | `UACH-ADMINISTRACION-PUBLICA-PUERTO-MONTT` | 10 de 10 | 53 | 4.°: Electivo Ofg 1; 7.°: Electivo Electivo de Especialidad 1; 8.°: Electivo Electivo de Especialidad 2; 9.°: Electivo Optativo de Profundización |
| [Arqueología – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1837) | `UACH-ARQUEOLOGIA-PUERTO-MONTT` | 10 de 10 | 48 | 3.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Biología Marina – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1854) | `UACH-BIOLOGIA-MARINA-PUERTO-MONTT` | 10 de 10 | 51 | 4.°: Electivo Optativo de Formación General I; 5.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Enfermería – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1825) | `UACH-ENFERMERIA-PUERTO-MONTT` | 10 de 10 | 44 | 2.°: Electivo Optativo de Formación General; 6.°: Electivo Optativo de Especialización; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Fonoaudiología – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1787) | `UACH-FONOAUDIOLOGIA-PUERTO-MONTT` | 10 de 10 | 48 | 2.°: Electivo Electivo de Bachillerato 1; 3.°: Electivo Electivo de Bachillerato 2; 4.°: Electivo Electivo de Bachillerato 3; 5.°: Electivo Optativo Profesional 1; 6.°: Electivo Optativo Profesional 2; 7.°: Electivo Optativo Profesional 3; 8.°: Electivo Optativo Profesional 4 |
| [Ingeniería Ambiental – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1839) | `UACH-INGENIERIA-AMBIENTAL-PUERTO-MONTT` | 10 de 10 | 49 | 1.°: Electivo Optativo de Formación General I; 2.°: Electivo Optativo de Formación General II; 4.°: Electivo Optativo de Formación General III; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II, Electivo Optativo de Especialización III; 8.°: Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II, Electivo Optativo de Profundización III |
| [Ingeniería Civil Industrial – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1752) | `UACH-INGENIERIA-CIVIL-INDUSTRIAL-PUERTO-MONTT` | 9 de 10 | 46 | 2.°: Electivo Optativo de Formación General; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Trabajo de Titulación |
| [Ingeniería Comercial – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1778) | `UACH-INGENIERIA-COMERCIAL-PUERTO-MONTT` | 10 de 10 | 57 | 3.°: Electivo Electivo de Bachillerato 1; 4.°: Electivo Electivo de Bachillerato 2; 6.°: Electivo Optativo Profesional 1, Electivo Optativo Profesional 2; 7.°: Electivo Optativo Profesional 3 |
| [Ingeniería en Información y Control de Gestión – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1815) | `UACH-INGENIERIA-INFORMACION-CONTROL-GESTION-PUERTO-MONTT` | 10 de 10 | 53 | 4.°: Electivo Ofg 1; 6.°: Electivo Optativo Profesional 1; 7.°: Electivo Optativo Profesional 2; 10.°: Electivo Optativo Profesional 3, Electivo Optativo Profesional 4, Electivo Optativo Profesional 5 |
| [Pedagogía en Educación Básica con Menciones – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1823) | `UACH-PEDAGOGIA-EDUCACION-BASICA-MENCIONES-PUERTO-MONTT` | 4 de 10 | 27 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II · Semestres comunes: la mención se elige como otra opción. |
| [Pedagogía en Educación Básica mención Lenguaje y Comunicación e Inglés – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1823) | `UACH-PEDAGOGIA-EDUCACION-BASICA-LENGUAJE-COMUNICACION-INGLES-PUERTO-MONTT` | 10 de 10 | 62 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 6.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II |
| [Pedagogía en Educación Básica mención Matemática y Ciencias Naturales – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1823) | `UACH-PEDAGOGIA-EDUCACION-BASICA-MATEMATICA-CIENCIAS-NATURALES-PUERTO-MONTT` | 10 de 10 | 62 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 6.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II |
| [Pedagogía en Educación Diferencial con Mención – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1808) | `UACH-PEDAGOGIA-EDUCACION-DIFERENCIAL-PUERTO-MONTT` | 7 de 10 | 36 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II · Semestres comunes: la mención se elige como otra opción. |
| [Pedagogía en Educación Diferencial mención Discapacidad Intelectual – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1808) | `UACH-PEDAGOGIA-EDUCACION-DIFERENCIAL-DISCAPACIDAD-INTELECTUAL-PUERTO-MONTT` | 10 de 10 | 59 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 8.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II |
| [Pedagogía en Educación Diferencial mención Audición y Lenguaje – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1808) | `UACH-PEDAGOGIA-EDUCACION-DIFERENCIAL-AUDICION-LENGUAJE-PUERTO-MONTT` | 10 de 10 | 59 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 8.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II |
| [Pedagogía en Educación Parvularia – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1840) | `UACH-PEDAGOGIA-EDUCACION-PARVULARIA-PUERTO-MONTT` | 10 de 10 | 56 | 3.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización |
| [Pedagogía en Matemáticas – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1811) | `UACH-PEDAGOGIA-MATEMATICAS-PUERTO-MONTT` | 10 de 10 | 53 | 2.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 7.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización; 10.°: Electivo Trabajo de Titulación |
| [Psicología – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1788) | `UACH-PSICOLOGIA-PUERTO-MONTT` | 10 de 10 | 45 | 1.°: Electivo Ofg 1; 2.°: Electivo Ofg 2; 3.°: Electivo Ofg 3; 4.°: Electivo Ofg 4; 5.°: Electivo Optativo Profesional 1; 6.°: Electivo Optativo Profesional 2; 7.°: Electivo Optativo Profesional 3; 8.°: Electivo Optativo Profesional 4 |
| [Tecnología Médica – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1786) | `UACH-TECNOLOGIA-MEDICA-PUERTO-MONTT` | 4 de 10 | 23 | 3.°: Electivo Ofg 1 · Semestres comunes: la mención se elige como otra opción. |
| [Tecnología Médica mención Otorrinolaringología – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1786) | `UACH-TECNOLOGIA-MEDICA-OTORRINOLARINGOLOGIA-PUERTO-MONTT` | 10 de 10 | 48 | 3.°: Electivo Ofg 1; 9.°: Electivo Optativo de Profundización I |
| [Tecnología Médica mención Oftalmología y Optometría – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1786) | `UACH-TECNOLOGIA-MEDICA-OFTALMOLOGIA-OPTOMETRIA-PUERTO-MONTT` | 10 de 10 | 45 | 3.°: Electivo Ofg 1; 9.°: Electivo Optativo de Profundización I |
| [Terapia Ocupacional – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1832) | `UACH-TERAPIA-OCUPACIONAL-PUERTO-MONTT` | 10 de 10 | 53 | 2.°: Electivo Optativo de Formación General I; 3.°: Electivo Optativo de Formación General II; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Práctica Profesional Electiva |
| [Trabajo Social – Puerto Montt](https://www.uach.cl/dw/admision/plandeestudio.php?car=1841) | `UACH-TRABAJO-SOCIAL-PUERTO-MONTT` | 10 de 10 | 47 | 2.°: Electivo Optativo de Formación General I, Electivo Optativo de Formación General II; 3.°: Electivo Optativo de Formación General III; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Licenciatura en Ciencias con Mención](https://www.uach.cl/dw/admision/plandeestudio.php?car=1816) | `UACH-LICENCIATURA-CIENCIAS` | 4 de 8 | 10 | nada · Semestres comunes: la mención se elige como otra opción. |
| [Licenciatura en Ciencias mención Física](https://www.uach.cl/dw/admision/plandeestudio.php?car=1816) | `UACH-LICENCIATURA-CIENCIAS-FISICA` | 8 de 8 | 39 | 7.°: Electivo Optativo 1, Electivo Optativo 2; 8.°: Electivo Optativo 3, Electivo Optativo 4 |
| [Licenciatura en Ciencias mención Matemática](https://www.uach.cl/dw/admision/plandeestudio.php?car=1816) | `UACH-LICENCIATURA-CIENCIAS-MATEMATICA` | 8 de 8 | 37 | 5.°: Electivo Optativo 1; 6.°: Electivo Optativo 2; 7.°: Electivo Optativo 3 |
| [Medicina Veterinaria](https://www.uach.cl/dw/admision/plandeestudio.php?car=1714) | `UACH-MEDICINA-VETERINARIA` | 10 de 10 | 58 | 1.°: Electivo Ofg 1; 2.°: Electivo Ofg 2; 7.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Medicina](https://www.uach.cl/dw/admision/plandeestudio.php?car=1713) | `UACH-MEDICINA` | 14 de 14 | 58 | 14.°: Electivo Optativo 1 |
| [Obstetricia y Puericultura](https://www.uach.cl/dw/admision/plandeestudio.php?car=1715) | `UACH-OBSTETRICIA-PUERICULTURA` | 10 de 10 | 49 | 2.°: Electivo Optativo de Formación General; 7.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización |
| [Odontología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1789) | `UACH-ODONTOLOGIA` | 12 de 12 | 61 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización; 11.°: Electivo Optativo de Profundización I; 12.°: Electivo Optativo de Profundización II |
| [Pedagogía en Comunicación en Lengua Inglesa](https://www.uach.cl/dw/admision/plandeestudio.php?car=1785) | `UACH-PEDAGOGIA-COMUNICACION-LENGUA-INGLESA` | 10 de 10 | 57 | 3.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III; 8.°: Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización |
| [Pedagogía en Educación Física, Deportes y Recreación](https://www.uach.cl/dw/admision/plandeestudio.php?car=1774) | `UACH-PEDAGOGIA-EDUCACION-FISICA-DEPORTES-RECREACION` | 10 de 10 | 64 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I |
| [Pedagogía en Educación Parvularia](https://www.uach.cl/dw/admision/plandeestudio.php?car=1842) | `UACH-PEDAGOGIA-EDUCACION-PARVULARIA` | 10 de 10 | 56 | 3.°: Electivo Optativo de Formación General I; 4.°: Electivo Optativo de Formación General II; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización |
| [Pedagogía en Historia y Ciencias Sociales](https://www.uach.cl/dw/admision/plandeestudio.php?car=1777) | `UACH-PEDAGOGIA-HISTORIA-CIENCIAS-SOCIALES` | 10 de 10 | 55 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 10.°: Electivo Optativo de Profundización |
| [Pedagogía en Lenguaje y Comunicación](https://www.uach.cl/dw/admision/plandeestudio.php?car=1784) | `UACH-PEDAGOGIA-LENGUAJE-COMUNICACION` | 10 de 10 | 59 | 3.°: Electivo Optativo de Formación General I, Electivo Taller de Formación General II; 6.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III, Electivo Optativo de Especialización IV; 8.°: Electivo Optativo de Especialización V, Electivo Optativo de Especialización VI; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II |
| [Periodismo](https://www.uach.cl/dw/admision/plandeestudio.php?car=1756) | `UACH-PERIODISMO` | 10 de 10 | 46 | 3.°: Electivo Electivo de Bachillerato 1; 4.°: Electivo Electivo de Bachillerato 2 |
| [Psicología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1826) | `UACH-PSICOLOGIA` | 10 de 10 | 45 | 1.°: Electivo Ofg 1; 2.°: Electivo Ofg 2; 3.°: Electivo Ofg 3; 4.°: Electivo Ofg 4; 5.°: Electivo Optativo Profesional 1; 6.°: Electivo Optativo Profesional 2; 7.°: Electivo Optativo Profesional 3; 8.°: Electivo Optativo Profesional 4 |
| [Química y Farmacia](https://www.uach.cl/dw/admision/plandeestudio.php?car=1734) | `UACH-QUIMICA-FARMACIA` | 11 de 11 | 57 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 7.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I |
| [Química](https://www.uach.cl/dw/admision/plandeestudio.php?car=1849) | `UACH-QUIMICA` | 10 de 10 | 51 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III, Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Optativo de Profundización III (C), Electivo Optativo de Profundización IV |
| [Tecnología Médica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1728) | `UACH-TECNOLOGIA-MEDICA` | 4 de 10 | 23 | 3.°: Electivo Ofg 1 · Semestres comunes: la mención se elige como otra opción. |
| [Tecnología Médica mención Laboratorio Clínico, Hematología y Banco de Sangre](https://www.uach.cl/dw/admision/plandeestudio.php?car=1728) | `UACH-TECNOLOGIA-MEDICA-LABORATORIO-CLINICO-HEMATOLOGIA-BANCO-SANGRE` | 10 de 10 | 48 | 3.°: Electivo Ofg 1; 9.°: Electivo Optativo de Profundización I |
| [Tecnología Médica mención Imagenología y Física Médica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1728) | `UACH-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA` | 10 de 10 | 44 | 3.°: Electivo Ofg 1; 9.°: Electivo Optativo de Profundización I |
| [Terapia Ocupacional](https://www.uach.cl/dw/admision/plandeestudio.php?car=1732) | `UACH-TERAPIA-OCUPACIONAL` | 10 de 10 | 53 | 2.°: Electivo Optativo de Formación General I; 3.°: Electivo Optativo de Formación General II; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Práctica Profesional Electiva |
| [Trabajo Social](https://www.uach.cl/dw/admision/plandeestudio.php?car=1855) | `UACH-TRABAJO-SOCIAL` | 10 de 10 | 47 | 2.°: Electivo Electivo de Bachillerato 1, Electivo Electivo de Bachillerato 2; 3.°: Electivo Electivo de Bachillerato 3; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Administración Empresas de Turismo](https://www.uach.cl/dw/admision/plandeestudio.php?car=1754) | `UACH-ADMINISTRACION-EMPRESAS-TURISMO` | 10 de 10 | 49 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II (a) |
| [Administración Pública](https://www.uach.cl/dw/admision/plandeestudio.php?car=1838) | `UACH-ADMINISTRACION-PUBLICA` | 10 de 10 | 53 | 4.°: Electivo Ofg 1; 7.°: Electivo Electivo de Especialidad 1; 8.°: Electivo Electivo de Especialidad 2; 9.°: Electivo Optativo de Profundización |
| [Agronomía](https://www.uach.cl/dw/admision/plandeestudio.php?car=1700) | `UACH-AGRONOMIA` | 10 de 10 | 54 | 3.°: Electivo Electivo de Bachillerato 1; 4.°: Electivo Electivo de Bachillerato 2; 6.°: Electivo Optativo Profesional 1; 7.°: Electivo Optativo Profesional 2; 9.°: Electivo Optativo Profundización 1, Electivo Optativo Profundización 2, Electivo Optativo Profundización 3, Electivo Optativo Profundización 4; 10.°: Electivo Optativo Profundización 5, Electivo Optativo Profundización 6 |
| [Antropología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1729) | `UACH-ANTROPOLOGIA` | 10 de 10 | 54 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo Profesional 1; 7.°: Electivo Optativo Profesional 2; 8.°: Electivo Optativo Profesional 3 |
| [Arquitectura](https://www.uach.cl/dw/admision/plandeestudio.php?car=1733) | `UACH-ARQUITECTURA` | 11 de 11 | 57 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 11.°: Electivo Optativo de Profundización I (a) |
| [Artes Musicales y Sonoras](https://www.uach.cl/dw/admision/plandeestudio.php?car=1833) | `UACH-ARTES-MUSICALES-SONORAS` | 9 de 9 | 74 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III; 8.°: Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I |
| [Auditoría](https://www.uach.cl/dw/admision/plandeestudio.php?car=1703) | `UACH-AUDITORIA` | 10 de 10 | 56 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Biología Marina](https://www.uach.cl/dw/admision/plandeestudio.php?car=1701) | `UACH-BIOLOGIA-MARINA` | 10 de 10 | 51 | 4.°: Electivo Optativo de Formación General I; 5.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Biología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1850) | `UACH-BIOLOGIA` | 10 de 10 | 41 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III; 8.°: Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización II (B), Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización III(B), Electivo Optativo de Profundización IV (B) |
| [Bioquímica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1702) | `UACH-BIOQUIMICA` | 10 de 10 | 45 | 2.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 7.°: Electivo Electivo de Especialidad 1 |
| [Creación Audiovisual](https://www.uach.cl/dw/admision/plandeestudio.php?car=1836) | `UACH-CREACION-AUDIOVISUAL` | 9 de 9 | 48 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III, Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I |
| [Diseño](https://www.uach.cl/dw/admision/plandeestudio.php?car=1834) | `UACH-DISENO` | 9 de 9 | 37 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III; 8.°: Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I (a) |
| [Enfermería](https://www.uach.cl/dw/admision/plandeestudio.php?car=1705) | `UACH-ENFERMERIA` | 10 de 10 | 44 | 2.°: Electivo Ofg 1; 6.°: Electivo Optativo de Especialización; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Geografía](https://www.uach.cl/dw/admision/plandeestudio.php?car=1814) | `UACH-GEOGRAFIA` | 10 de 10 | 40 | 4.°: Electivo Ofg 1; 5.°: Electivo Electivo de Especialidad 1; 7.°: Electivo Electivo de Especialidad 2; 8.°: Electivo Electivo de Especialidad 3; 9.°: Electivo Optativo Profundización 1; 10.°: Electivo Trabajo de Titulación |
| [Geología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1821) | `UACH-GEOLOGIA` | 10 de 10 | 47 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I (a), Electivo Optativo de Profundización I (B), Electivo Optativo de Profundización II (a), Electivo Optativo de Profundización II (B); 10.°: Electivo Optativo de Profundización III(B), Electivo Optativo de Profundización IV (B) |
| [Ingeniería Civil Acústica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1730) | `UACH-INGENIERIA-CIVIL-ACUSTICA` | 10 de 10 | 51 | 3.°: Electivo Ofg 1; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I |
| [Ingeniería Civil Electrónica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1736) | `UACH-INGENIERIA-CIVIL-ELECTRONICA` | 10 de 10 | 52 | 2.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Optativo de Profundización III |
| [Ingeniería Civil en Informática](https://www.uach.cl/dw/admision/plandeestudio.php?car=1708) | `UACH-INGENIERIA-CIVIL-INFORMATICA` | 10 de 10 | 55 | 2.°: Electivo Ofg 1; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III, Electivo Optativo de Especialización IV; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Optativo de Profundización III, Electivo Optativo de Profundización IV |
| [Ingeniería Civil en Obras Civiles](https://www.uach.cl/dw/admision/plandeestudio.php?car=1704) | `UACH-INGENIERIA-CIVIL-OBRAS-CIVILES` | 10 de 10 | 56 | 2.°: Electivo Ofg 1; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III, Electivo Optativo de Especialización IV; 10.°: Electivo Optativo de Profundización I |
| [Ingeniería Civil Industrial](https://www.uach.cl/dw/admision/plandeestudio.php?car=1822) | `UACH-INGENIERIA-CIVIL-INDUSTRIAL` | 9 de 10 | 46 | 2.°: Electivo Optativo de Formación General; 7.°: Electivo Optativo de Especialización I, Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Trabajo de Titulación |
| [Ingeniería Civil Mecánica](https://www.uach.cl/dw/admision/plandeestudio.php?car=1779) | `UACH-INGENIERIA-CIVIL-MECANICA` | 10 de 10 | 51 | 3.°: Electivo Ofg 1; 6.°: Electivo Optativo de Especialización; 9.°: Electivo Optativo de Profundización I, Electivo Optativo de Profundización II; 10.°: Electivo Optativo de Profundización III |
| [Ingeniería Comercial](https://www.uach.cl/dw/admision/plandeestudio.php?car=1709) | `UACH-INGENIERIA-COMERCIAL` | 10 de 10 | 57 | 3.°: Electivo Electivo de Bachillerato 1; 4.°: Electivo Electivo de Bachillerato 2; 6.°: Electivo Optativo Profesional 1, Electivo Optativo Profesional 2; 7.°: Electivo Optativo Profesional 3 |
| [Ingeniería en Alimentos](https://www.uach.cl/dw/admision/plandeestudio.php?car=1753) | `UACH-INGENIERIA-ALIMENTOS` | 10 de 10 | 46 | 3.°: Electivo Electivo de Bachillerato 1; 4.°: Electivo Electivo de Bachillerato 2, Electivo Electivo de Bachillerato 3; 5.°: Electivo Optativo Profesional 1; 8.°: Electivo Optativo Profesional 2; 9.°: Electivo Optativo Profesional 3 |
| [Ingeniería en Conservación de Recursos Naturales – Ingeniería Forestal](https://www.uach.cl/dw/admision/plandeestudio.php?car=1827) | `UACH-INGENIERIA-CONSERVACION-RECURSOS-NATURALES-INGENIERIA-FORESTAL` | 4 de 10 | 23 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2 · Semestres comunes: la mención se elige como otra opción. |
| [Ingeniería Forestal](https://www.uach.cl/dw/admision/plandeestudio.php?car=1827) | `UACH-INGENIERIA-FORESTAL` | 10 de 10 | 56 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II |
| [Ingeniería en Conservación de Recursos Naturales](https://www.uach.cl/dw/admision/plandeestudio.php?car=1827) | `UACH-INGENIERIA-CONSERVACION-RECURSOS-NATURALES` | 10 de 10 | 52 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 8.°: Electivo Optativo de Especialización III |
| [Ingeniería en Construcción](https://www.uach.cl/dw/admision/plandeestudio.php?car=1737) | `UACH-INGENIERIA-CONSTRUCCION` | 9 de 10 | 55 | 2.°: Electivo Ofg 1; 7.°: Electivo Optativo de Especialización I; 8.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II, Electivo Trabajo de Titulación |
| [Ingeniería Naval](https://www.uach.cl/dw/admision/plandeestudio.php?car=1740) | `UACH-INGENIERIA-NAVAL` | 10 de 10 | 53 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I, Electivo Taller de Especialización I; 6.°: Electivo Optativo de Especialización II, Electivo Taller de Especialización II; 7.°: Electivo Taller de Especialización III; 8.°: Electivo Taller de Especialización IV, Electivo Taller de Especialización V; 9.°: Electivo Optativo de Profundización I; 10.°: Electivo Optativo de Profundización II |
| [Ingeniería Plan Común](https://www.uach.cl/dw/admision/plandeestudio.php?car=1852) | `UACH-INGENIERIA-PLAN-COMUN` | 4 de 4 | 18 | 2.°: Electivo Ofg 1; 3.°: Electivo Electivo de Especialidad 1, Electivo Electivo de Especialidad 2, Electivo Electivo de Especialidad 3; 4.°: Electivo Electivo de Especialidad 4, Electivo Electivo de Especialidad 5, Electivo Electivo de Especialidad 6 |
| [Kinesiología](https://www.uach.cl/dw/admision/plandeestudio.php?car=1776) | `UACH-KINESIOLOGIA` | 10 de 10 | 55 | 3.°: Electivo Ofg 1; 4.°: Electivo Ofg 2; 6.°: Electivo Optativo de Especialización I; 7.°: Electivo Optativo de Especialización II; 9.°: Electivo Optativo de Profundización I |
| [Licenciatura en Artes Visuales](https://www.uach.cl/dw/admision/plandeestudio.php?car=1765) | `UACH-LICENCIATURA-ARTES-VISUALES` | 8 de 8 | 50 | 2.°: Electivo Ofg 1; 3.°: Electivo Ofg 2; 5.°: Electivo Optativo de Especialización I; 6.°: Electivo Optativo de Especialización II; 7.°: Electivo Optativo de Especialización III |
