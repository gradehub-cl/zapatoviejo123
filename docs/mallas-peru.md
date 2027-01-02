# Mallas de universidades de Perú: fuentes y decisiones

Siguen escondidas (`oculto` en `TENANTS`) hasta que un abogado revise la ley
peruana de datos.

## Cómo viajan

Cada universidad trae lo suyo en `mallas-<código>.js`, que se baja al elegirla
(`ARCHIVO_MALLAS`): `CARRERAS_…`, `MALLAS_…`, `SIGLAS_…`, `CREDITOS_…` y
`REQUISITOS_…`, leídos con `datosExtraPeru`. No van en `data.js` porque está al
tope de su peso. Los prerrequisitos van por nombre, separados por `;`; lo que no
es un curso del plan (créditos aprobados, nivel) parte con `*`.

## Criterio

- Nombres, códigos, créditos y prerrequisitos salen del plan de estudios que
  publica la universidad. En los cursos con nombre en dos idiomas queda el
  español. Las mayúsculas sostenidas se pasan a mayúscula inicial.
- Fuera los casilleros que no nombran un curso («Electivo 1»).
- Donde el plan imprime los créditos por ciclo, se sumaron y calzan.
- Solo **sugieren** los cursos del ciclo: el estudiante confirma y edita.

## Universidad de Lima (`peulima`), leída el 2-1-2027

Las 14 carreras de [ulima.edu.pe/pregrado](https://www.ulima.edu.pe/pregrado).
Los PDF están en `ulima.edu.pe/sites/default/files/career/files/`.

| Carrera | Plan | Archivo |
|---|---|---|
| Administración | 2027-1 | `5200_plan_de_estudios_2027_002.pdf` |
| Arquitectura | 2026-1 | `7000_plan_de_estudios_2026-1.pdf` |
| Comunicación | 2026-1 | `plan_de_estudios.pdf` |
| Contabilidad y Finanzas | 2026-1 | `2026-1_contabilidad_y_finanzas_plan_de_estudios.pdf` |
| Derecho | 2026-2 | `plan_de_estudio_2026-2.pdf` |
| Economía | 2026-1 | `2_plan_de_estudios_formato_web_v6_16.12.25.pdf` |
| Ingeniería Ambiental | 2025-2 | `ing_ambiental_plan_de_estudios_2025-2_formato_web.pdf` |
| Ingeniería Civil | 2026-1 | `cic_plan_de_estudios_2026-1.pdf` |
| Ingeniería Industrial | 2026-1 | `ingenieria_industrial_plan_de_estudios_2026-1.pdf` |
| Ingeniería Mecatrónica | 2026-1 | `plan_de_estudios_mc_2026-1.pdf` |
| Ingeniería de Sistemas | 2026-1 | `plan_de_estudios_eegg-2026-1.pdf` |
| Marketing | sin año en el PDF | `planestudio.pdf` |
| Negocios Internacionales | 2026-1 | `negocios_internacionales_plan_de_estudios_final_2026-1.pdf` |
| Psicología | 2026 | `5001_plan_de_estudios_2026_0.pdf` |

- **Derecho** parte en el ciclo 3: los ciclos 1 y 2 son de Estudios Generales y
  su plan no los trae.
- **Comunicación**: el PDF no rotula bien los ciclos 3 y 4; se separaron por los
  totales impresos (21 y 17 créditos). Desde el 5 casi todo es electivo.
- **Industrial**: los totales impresos de los ciclos 6, 9 y 10 son 3, 6 y 9
  créditos mayores que la suma: son los electivos.
- **Civil e Industrial**: «Lenguaje y Comunicación II» va sin código, porque su
  plan imprime 6505 y las demás carreras 6511.
- **Civil, Sistemas y Psicología** no se pudieron cruzar con totales por ciclo.
- Alguien que entró con un plan anterior ve el vigente.

## PUCP (`pepucp`), leída el 2-1-2027

- **Ciencias e Ingeniería, ingreso hasta 2026** (16 carreras, ciclos 1 a 10):
  ciclos 1 a 4 de [Estudios Generales Ciencias](https://estudios-generales-ciencias.pucp.edu.pe/informacion-academica/plan-de-estudios/)
  (`PE_<carrera>_26.pdf`) y 5 a 10 de la
  Facultad (`<CARRERA>_ppee_FCI-2026-2.pdf`). Los ciclos 5 a 10 se leyeron dos
  veces por separado y calzan en códigos, ciclo y créditos.
- **Ingreso desde 2027** (15 carreras): solo los ciclos 1 a 4, sin
  prerrequisitos, porque la PUCP no publica más todavía. Cada quien ve el plan de su año de ingreso.
- **Derecho**: [plan vigente](https://facultad-derecho.pucp.edu.pe/wp-content/uploads/2026/04/plan-de-estudios-2015-1.modificado-vigente.pdf),
  ciclos 5 a 12. Los cuatro primeros son de Estudios Generales Letras.
- **Estudios Generales Letras** no tiene malla: se eligen cursos por área. Sus
  carreras se pueden elegir, sin cursos sugeridos. La lista sale del
  [folleto de admisión 2026-1](https://admision.pucp.edu.pe/sites/default/files/2025-05/PDF-Lista-de-carreras-2026-1.pdf).
  Faltan Arte y Diseño y Artes Escénicas; Arquitectura va sin malla, porque su
  plan no se pudo leer bien.
- En los prerrequisitos, `[curso]` del plan es «antes o a la vez» y `(curso)` es
  «cursado con 8 o más». Quedan como texto, no como orden.

## UPC (`peupc`), leída el 2-1-2027

66 carreras presenciales de
[sus mallas](https://www.upc.edu.pe/transparencia-upc/mallas-curriculares/).
Los créditos suman lo impreso en las 66. Pendientes:

- Enfermería, Medicina y Contabilidad y Finanzas traen nombres que la fuente
  imprime cortados («Integración de Sistemas D»). Quedaron así.
- Dos códigos repetidos en cursos distintos (Odontología y Traducción, Chino) van
  sin código.
- 15 prerrequisitos que la fuente pone en el mismo ciclo o después quedan como
  «antes o a la vez».

## UTP (`peutp`), leída el 2-1-2027

50 carreras presenciales de los planes 2026 de
[su página de transparencia](https://www.utp.edu.pe/transparencia/curricula-pregrado).
La UTP no publica códigos ni prerrequisitos. Van sin malla Ingeniería Textil y de
Confecciones (la suma no da el total impreso) y Administración Hotelera y de
Turismo (el PDF no muestra el ciclo 1).

## Continental (`peuc`), leída el 2-1-2027

Sus 33 carreras, de la página «Plan de estudios» de cada una en
[ucontinental.edu.pe](https://ucontinental.edu.pe/carreras/). No publica códigos
ni prerrequisitos. Van sin créditos Ingeniería Ambiental, Negocios Digitales,
Farmacia y Administración y Finanzas: en la lectura no se pudo saber qué crédito
era de qué curso.

## UPN (`peupn`), leída el 2-1-2027

Las 46 carreras presenciales que lista su web, de la ficha de cada una
([ejemplo](https://www.upn.edu.pe/pregrado/ingenieria/ingenieria-civil)). Las
fichas no traen códigos, créditos ni prerrequisitos. La web avisa que la malla
puede variar por sede y por año de ingreso, así que alguien de un plan anterior
puede ver cursos distintos. No están las versiones «Gente que Trabaja» ni a
distancia.

## César Vallejo (`peucv`), leída el 2-1-2027

Las 35 carreras presenciales que lista su web, de la ficha de cada una
([ejemplo](https://www.ucv.edu.pe/pregrado-presencial/ingenieria-civil)). Las
fichas no traen códigos, créditos ni prerrequisitos. Quedaron fuera las
electivas sin nombre, los cursos de Computación (la ficha los muestra como
competencia complementaria) y «Emprendimiento Innovador con Rostro Humano», que
aparece sin ciclo. En Medicina el internado (ciclos 13 a 16) no está repartido
por ciclo, así que la malla llega hasta el 12. Se corrigieron erratas evidentes
de tildes y letras.

## Ricardo Palma (`peurp`), leída el 2-1-2027

17 carreras con créditos y prerrequisitos. Los códigos vienen en todas menos
Informática y los cursos generales de Psicología. Casi todas siguen el plan
2024-I; Derecho publica el 2015-II actualizado, y Administración, Contabilidad,
Economía y Turismo no dicen el año. Quien entró antes de 2024 puede ver otro plan.

- Administración de Negocios Globales: <https://file.urp.edu.pe/file-urp-20261014-022835-211-8366acfd7e366552.pdf>
- Administración y Gerencia: <https://www.urp.edu.pe/pregrado/facultad-de-ciencias-economicas-y-empresariales/escuela-de-administracion-y-gerencia/>
- Arquitectura: <https://file.urp.edu.pe/file-urp-20251229-025006-181-8786952db6ec9112.pdf>
- Biología: <https://www.urp.edu.pe/pdf/id/62604/n/malla-curricular-plan-2024>
- Contabilidad y Finanzas: <https://www.urp.edu.pe/pregrado/facultad-de-ciencias-economicas-y-empresariales/escuela-de-contabilidad-y-finanzas/>
- Derecho: <https://file.urp.edu.pe/file-urp-20250530-014612-231-6556839fcf4921e0.pdf>
- Economía: <https://www.urp.edu.pe/pregrado/facultad-de-ciencias-economicas-y-empresariales/escuela-de-economia/>
- Ingeniería Civil: <https://file.urp.edu.pe/file-urp-20260310-072542-221-90169b0b68676382.pdf>
- Ingeniería Electrónica: <https://file.urp.edu.pe/file-urp-20260304-073657-221-59569a8d0291cb71.pdf>
- Ingeniería Industrial: <https://file.urp.edu.pe/file-urp-20260310-072554-221-94169b0b692e7072.pdf>
- Ingeniería Informática: <https://file.urp.edu.pe/file-urp-20250621-084228-221-49068575f84cf945.pdf>
- Ingeniería Mecatrónica: <https://file.urp.edu.pe/file-urp-20260304-073635-221-88469a8d0136449f.pdf>
- Marketing Global y Administración Comercial: <https://www.urp.edu.pe/pregrado/facultad-de-ciencias-economicas-y-empresariales/escuela-de-marketing-global-y-administracion-comercial/>
- Medicina Humana: <https://file.urp.edu.pe/file-urp-20260305-021407-221-34569a9d5ff40ebe.pdf>
- Medicina Veterinaria: <https://file.urp.edu.pe/file-urp-20250628-105442-227-85268601042ebd06.pdf>
- Psicología: <https://file.urp.edu.pe/file-urp-20250529-022453-229-4366838b485525bc.pdf>
- Turismo, Hotelería y Gastronomía: <https://www.urp.edu.pe/pregrado/facultad-de-ciencias-economicas-y-empresariales/escuela-de-turismo-hoteleria-y-gastronomia/>

Lo que falta o quedó anotado:

- Industrial, Electrónica y Mecatrónica llegan al ciclo 5, y Civil y Biología al
  4: las guías todavía no publican en texto los ciclos siguientes del plan 2024-I.
- Medicina Humana llega al ciclo 12; los dos últimos son el internado.
- Economía: a los ciclos 8 a 10 no les cuadran los créditos impresos con los
  cursos listados. En el 10 faltaría algún curso.
- Contabilidad usa CC-0402 para dos cursos, y pide BC-0212, que no está en su
  plan. Administración pide AG-0604, que tampoco está. Se dejaron como texto.
- Industrial imprime Química con 2 créditos y Física II con 3; van con 3 y 4, que
  es lo que cuadra con el total de su ciclo y con las demás ingenierías.
- Economía y Marketing imprimen 3 créditos en el taller de redacción del ciclo 2;
  va con 2, que es lo que cuadra con el total.
- Traducción e Interpretación quedó fuera: la malla trae cuatro idiomas y cada
  estudiante cursa dos.

## Santa María de Arequipa (`peucsm`), leída el 2-1-2027

10 carreras, con código y prerrequisitos, de los planes 2021
(`ucsm.edu.pe/wp-content/uploads/planes/<código>202104.pdf`): Medicina Humana,
Derecho, Arquitectura, Civil 45, Psicología 76, Ambiental 4G, Veterinaria 68,
Sistemas 71, Trabajo Social 4D, Industrial 44. Pendientes:

- Química General (Industrial) pide el 4402003 y Proyecto de Fin de Carrera
  (Sistemas) el 7110294: no están en el plan, así que no se muestran.
- Psicología: dos lecturas del PDF dieron créditos distintos (4 y 6) a
  Psicoestadística y Diseños no Experimentales. Quedó 6, que es lo que suma 20.
- Enfermería no se pudo leer completa.

## UNI (`peuni`), leída el 2-1-2027

8 carreras: Aeroespacial, Mecánica-Eléctrica, Ambiental, Higiene y Seguridad,
Civil, Física, Sistemas e Industrial. Sistemas va sin créditos porque su plan no
los trae por curso. Algunos prerrequisitos piden un código que no está en el plan
(SP110, GE807, SI905, TP101, TP301, GP602, TP701) y se muestran tal cual.

## San Marcos, La Molina, UCSS y San Luis Gonzaga, leídas el 2-1-2027

- San Marcos (`peunmsm`): Presupuesto y Finanzas Públicas, Arte y Comunicación
  Social. Los sitios de Derecho, Medicina e Industrial no responden.
- La Molina (`peunalm`): Ambiental, Zootecnia y Forestal.
- Católica Sedes Sapientiae (`peucss`): Administración y Sistemas.
- San Luis Gonzaga (`peunica`): Administración y Medicina Humana.

En las cuatro, el resto de las carreras todavía no aparece en la lista: falta
leer sus planes.

## Fuera a propósito

La Universidad del Pacífico y la USIL piden en su `robots.txt` que Claude no lea
su sitio, así que no se leyeron sus planes.
