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
- Alguien que entró con un plan anterior ve el vigente: la malla no distingue
  año de ingreso todavía.
