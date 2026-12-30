# Mallas UACh: fuentes y decisiones

Revisión del 2026-11-27. Entra una carrera, **Derecho**, que es la única de la
UACh cuya facultad publica el plan ramo por ramo con el programa de cada uno:
[derecho.uach.cl/programas-y-mallas](https://derecho.uach.cl/programas-y-mallas/).
El resto de la UACh sigue igual: la carrera se escribe y los ramos se agregan a
mano.

En GradeHub: 1 carrera declarable con malla, 51 ramos en 9 semestres.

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

## Carreras sin malla (lista de admisión)

Para que quien estudia otra carrera de la UACh la elija en vez de escribirla a
mano (#1445), `CARRERAS_DECLARABLES.uach` trae, debajo de Derecho, el resto de la
oferta de pregrado, **sin malla**: quien elige una arma sus ramos a mano, como en
la UV (#2480).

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
nombre de ramo por semestre; Kinesiología es `car=1776`). Acá no se cargó
ninguno: sin mallas, siglas, créditos ni ponderaciones.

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
