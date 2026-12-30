# UDP, Ingeniería Civil en Informática y Telecomunicaciones

> Las dos mallas y sus siglas ya están cargadas, igual que las de las demás
> carreras UDP: [mallas-udp](../../../mallas-udp.md). Pautas, ninguna.

Corte: **28 de noviembre de 2026**. Continúa el [inventario](../README.md). Es una
carrera, la de la Escuela de Informática y Telecomunicaciones (EIT). **Sirve
completa para armar la malla**, en sus dos planes vigentes, y **a medias para
pautas**: el plan nuevo dejó de escribir los pesos en el programa.
Investigación: no carga ninguna pauta ni malla.

## Qué publica

La página [Asignaturas](https://eit.udp.cl/asignaturas/) de la EIT tiene una
pestaña por malla (2026, 2020, 2010 y 2004) y, dentro, un título por semestre con
un enlace al programa en PDF de cada ramo («Nombre | Código X»). Son 174
programas: 43 de la malla 2026, 43 de la 2020, 40 de la 2010 y 48 de la 2004. La
pestaña «CFG» no enlaza ningún programa.

La página [Malla Curricular](https://eit.udp.cl/carrera-udp/malla-curricular/)
enlaza los folletos: el de la malla 2026 («información actualizada en noviembre
2025») y el de la malla 2020 («actualizada a octubre del 2021»). Los dos traen
texto y se leen bien; el de 2020 imprime además créditos y requisitos por
casillero.

`eit.udp.cl` no tiene reglas de robots contra agentes de IA: solo excluye
`/cms/wp-admin/`.

## Qué se hizo

Se leyeron las dos páginas y se bajaron los 86 programas de las mallas 2026 y
2020, más los dos folletos: unas 93 peticiones, una a la vez con 1,15 s entre
inicios, sin errores. Ningún PDF quedó en el repo. Las mallas 2010 y 2004 no se
bajaron: ya no admiten estudiantes.

De cada programa se leyó la identificación (código, créditos, semestre,
requisitos, vigencia) y la sección de evaluación. La columna `pesos` de
[`programas.tsv`](programas.tsv) es **lectura a mano** de esa sección, programa
por programa. **No se copiaron nombres de docentes**, que los programas sí traen
(«Elaborado por»).

## Qué salió

### Las mallas

- **Malla 2026:** 43 descriptores en 10 semestres y dos veranos. Sin las dos
  pasantías y el descriptor genérico de electivo quedan **40 ramos con nombre**.
  El folleto agrega tres que la página no lista para este plan, **Inglés General
  I, II y III** (semestres 4, 5 y 6), además de 6 cursos de formación general, 6
  electivos profesionales y la actividad de titulación (semestre 11).
- **Malla 2020:** 43 programas en 10 semestres, todos ramos con nombre (incluye
  Inglés I, II y III). El folleto agrega 4 cursos de formación general, 6
  electivos, las dos prácticas profesionales y la actividad de titulación.
- **La página y el folleto calzan en el semestre** de todos los ramos, en los dos
  planes. En la malla 2026 además lo confirma cada programa («Ubicación en el
  plan de estudios: Semestre N»); los de la 2020 no traen ese dato.
- **Créditos:** todos los programas de la malla 2026 los declaran (5, 6 o 7). En
  la 2020 faltan en dos (Calor y Ondas, Electrónica y Electrotecnia); el folleto
  de 2020 los trae.
- **Nombres:** diferencias chicas entre documentos. El folleto 2026 dice
  «Proyectos en TICs I» y «Evaluación de Proyectos TIC»; la página y el programa,
  «Proyecto en TICs I» y «Evaluación de Proyectos TICs». La página dice
  «Estructura de datos y algoritmos»; el folleto y el programa, «Estructuras».
- **Códigos:** en cinco programas de la malla 2020 el código del PDF no es el de
  la página (por ejemplo, Redes de Datos: `CIT-2114` en la página, `CIT-2100` en
  el PDF; Proyecto en TICs II: `CIT-3203` y `CIT-2303`), y los de Inglés I y II
  traen dos códigos. Parecen programas de un plan anterior colgados en la
  pestaña 2020 (interpretación mía). La tabla trae lo que dice cada documento.

Quién sigue cada plan no lo dice ninguna de las dos páginas. Los programas de la
malla 2026 rigen desde «Marzo 2026»; que la generación 2026 entra con ese plan y
las anteriores siguen con el de 2020 es **interpretación mía**, no un dato leído.

### Las evaluaciones

| | Malla 2026 | Malla 2020 |
|---|---|---|
| Programas leídos | 43 | 43 |
| Con el peso de cada evaluación | **7** | **36** |
| Solo «70% presentación + 30% examen» | 2 | 2 |
| Pesos que no cierran | 0 | 1 |
| Sin pesos | 34 | 4 |

- **La malla 2026 casi no sirve para pautas.** 34 descriptores nombran los
  instrumentos (solemnes, controles, laboratorios, examen) y las condiciones,
  pero no los pesos: dicen que cada docente informa su planificación «durante la
  primera semana de clases». Los 7 que sí los traen: Programación, Programación
  Avanzada, Proyecto en TICs I, Fundamentos de Ingeniería y Arquitectura de
  Software, Desarrollo Ágil y QA, Data Science y Proyecto en TICs II.
- **La malla 2020 trae pesos en 36, pero la mayoría son viejos.** Solo 4 se
  revisaron para 2026 (Estructuras de Datos y Algoritmos, Bases de Datos, Bases
  de Datos Avanzadas e Ingeniería de Software, de diciembre de 2025). De los
  otros 39 programas, 8 dicen «Marzo 2022», 11 «Marzo 2020», 4 son de 2010 o 2016 y 16 no
  traen fecha (los de Matemática y Física vienen en archivos «2019-2»).
- **La forma se repite en casi todos:** nota de presentación con dos solemnes y
  notas parciales, y nota final = 70% presentación + 30% examen. Tres leídos
  contra su texto:
  - Programación (malla 2026): presentación = 35% solemne 1 + 35% solemne 2 +
    30% notas parciales; final = 70% presentación + 30% examen.
  - Estructuras de Datos y Algoritmos (malla 2020, vigente 2026): presentación =
    40% promedio de solemnes + 30% controles + 30% laboratorios; final = 70% +
    30% examen.
  - Proyecto en TICs I (malla 2026): cuatro informes y tres presentaciones de
    10% cada uno y la feria de proyectos, 30%. Sin examen.
- **Reglas que se repiten y que una pauta tendría que respetar:**
  - Para rendir examen, presentación de 3,5 o más; con menos se reprueba y la
    nota final es la de presentación. Calza con el art. 24 del reglamento
    general, ya anotado en [mallas-udp](../../../mallas-udp.md).
  - En los ramos con laboratorio, promedio de laboratorio de 4,0 o más; si no,
    se reprueba con el menor entre ese promedio y 3,9.
  - Eximición con presentación de 5,0 o más, a criterio de cada docente y con
    condiciones que cambian por ramo.
  - La solemne no rendida con justificación se reemplaza por la nota del examen.
- **El que no cierra:** Gestión Organizacional (malla 2020) define la
  presentación como (25% + 25% + 30% + 20%) dividido por 0,7: los pesos ya suman
  100%, así que la división la dejaría sobre 7.
- **Un error dentro de tres programas:** Mecánica, Calor y Ondas, y Electricidad
  y Magnetismo (malla 2020) traen bien la presentación, pero la nota de
  laboratorio dice «LI × 0,40 + LE × 0,70», que suma 110%. Se confirmó mirando
  la página del PDF: viene así en el documento.

## Para qué alcanza

- **Malla:** alcanza para cargar los dos planes de la carrera, con semestre y
  créditos. Hoy `CARRERAS_DECLARABLES.udp` la tiene sin malla. Habría que decidir
  cómo se ofrecen dos planes de una misma carrera.
- **Pautas:** con cautela, las 7 de la malla 2026 y las 4 de la 2020 revisadas
  para 2026. Las demás son programas de 2022 o antes: sirven como referencia de
  la forma, no como la pauta de este semestre.

## Pendiente

- **Ingeniería Civil en Ciencia de Datos:** la misma escuela publica sus 42
  descriptores en [asignaturas-2](https://eit.udp.cl/asignaturas-2/) y su malla
  en [malla-curricular-2](https://eit.udp.cl/malla-curricular-2/). No se leyó.
- **Ingeniería Civil Industrial:** `eii.udp.cl` publica la malla del plan 2018,
  según [mallas-udp](../../../mallas-udp.md). No se leyó.
- **Formación general e inglés de la malla 2026:** sin programa en la página.
- **Licencia:** no se localizó una licencia de reutilización; solo «© Universidad
  Diego Portales».

## Archivos

- [`programas.tsv`](programas.tsv): los 86 programas, con malla, semestre,
  código de la página y del PDF, créditos, vigencia, la lectura de los pesos, la
  fórmula de nota final cuando viene escrita, la URL y el SHA-256 del PDF.
- Folleto malla 2026: `INGENIERIA-CIVIL-EN-INFORMATICA-Y-TELECOMUNICACIONES.pdf`,
  SHA-256 `8fd35e7e89d78f8626194b823f6e0a585901069725018409bd75a5533b833a40`.
- Folleto malla 2020: `Malla-EIT-1.pdf`, SHA-256
  `b53669771896b0a2251920b3d620ed2051139c4a30660547e9226cb8a3a80a2b`.
- Herramientas, en [`../herramientas/`](../herramientas/): `udp_pagina.py`
  (guarda la página), `udp_eit.py` (arma el listado y baja los programas),
  `udp_leer.py` (identificación y sección de evaluación), `udp_resumen.py`
  (líneas con pesos, para leer rápido) y `udp_armar.py` (la tabla).
