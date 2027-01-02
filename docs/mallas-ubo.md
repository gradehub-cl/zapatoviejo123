# Carreras Universidad Bernardo O’Higgins: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UBO se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**25 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision.ubo.cl/carreras](https://admision.ubo.cl/carreras/), leída
  el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac: respuesta 200 con
  el HTML de la página (no un desafío de Cloudflare; trae solo el script pasivo
  de `/cdn-cgi/challenge-platform`).
- SHA-256 del HTML leído: `8e38da4463c8f051c7306602a95e0a3fd6a83a3dd763c6f08eb7ffe30ec82e74`.
  Es distinto del de una lectura anterior del mismo día
  (`4378f75e…5764`): Cloudflare mete en el HTML identificadores (`ray=`,
  `cdn-cgi/content?id=`, correos ofuscados) que cambian en cada petición, así
  que el hash dice qué copia se leyó, no sirve para comparar.
- La página enlaza **25 fichas** `admision.ubo.cl/facultades/<facultad>/<slug>/`
  en cuatro facultades: Ciencias Humanas 8, Ingeniería, Ciencia y Tecnología 7,
  Ciencias Médicas 5 y Ciencias de la Salud 5. Se leyó cada ficha (las 25
  respondieron 200) para tomar su título.
- `robots.txt` de admision.ubo.cl (leído el 2026-12-25): bloque de Yoast para
  `User-agent: *` que cierra `/wp-admin/`, `/wp-includes/`, `/cgi-bin/`, `/?s=`,
  `/author/` y `/tag/`. No nombra a Claude ni cierra `/carreras/` ni
  `/facultades/`. No se usó `/wp-json/`.

## Criterio

- **Una opción por ficha**, con el nombre del título (`<h1>`) de la ficha, tal
  cual. Ningún título venía en mayúsculas, así que no hubo que pasar nada a
  mayúscula inicial. No se agregaron alias.
- El título de la ficha manda sobre el de la tarjeta del listado y sobre el
  `<title>` de la pestaña. Solo una tarjeta difiere: «Pedagogía en Educación
  Diferencial con mención» (tarjeta) frente a «… con Mención» (ficha); va el de
  la ficha. Varios `<title>` son más cortos («Entrenador Deportivo»,
  «Pedagogía en Educación Física», «Ingeniería en Medio Ambiente y
  Sustentabilidad») y no se usaron.
- «Entrenador en Actividad Física y Deporte/Licenciatura en Ciencias de la
  Actividad Física y el Deporte» es una sola ficha y una sola carrera: va con su
  título completo, barra incluida.
- **Jornadas.** 22 fichas dicen solo «Jornada: Diurna». Tres, Derecho,
  Psicología y Kinesiología, dicen «Jornada Diurna Vespertina (postulación
  directa en la UBO)»: la jornada diurna y la vespertina comparten la misma
  ficha, con el mismo título. Lo vespertino entra por
  `/vias-de-admision/admision-directa-vespertina/`, no tiene ficha propia, así
  que ninguna carrera tiene opción «(vespertino)». Quien estudia Derecho,
  Psicología o Kinesiología vespertina elige la misma carrera.
- **Sedes.** La página no separa sedes: una ficha por carrera.
- Ingeniería en Informática es la única ficha sin código DEMRE a la vista; la
  página la lista como las demás, así que va.
- **Fuera:** postgrado («Postgrados UBO», magísteres y doctorados en
  postgrados.ubo.cl), «Educación Continua» y las «Licenciaturas» de
  continuidad (educacioncontinua.ubo.cl/licenciaturas), que el menú lista
  aparte del pregrado. Quien estudia algo de eso sigue pudiendo escribir su
  carrera a mano.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su fuente.

## Cuando se cargó la lista, sin malla

Todas las 25:

- Derecho
- Periodismo
- Trabajo Social
- Psicología
- Pedagogía en Educación Parvularia
- Pedagogía en Educación Diferencial con Mención
- Pedagogía en Educación Física, Deporte y Recreación para Enseñanza Básica y Media
- Entrenador en Actividad Física y Deporte/Licenciatura en Ciencias de la Actividad Física y el Deporte
- Contador Auditor
- Ingeniería Comercial
- Ingeniería en Mecatrónica
- Ingeniería en Informática
- Ingeniería en Realidad Virtual y Diseño de Juegos Digitales
- Ingeniería Civil Industrial
- Ingeniería Civil en Medio Ambiente y Sustentabilidad
- Medicina
- Medicina Veterinaria
- Obstetricia y Puericultura
- Enfermería
- Química y Farmacia
- Tecnología Médica
- Kinesiología
- Nutrición y Dietética
- Terapia Ocupacional
- Fonoaudiología

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Prerrequisitos** de Ingeniería Civil Industrial, Trabajo Social, Psicología y
  Obstetricia y Puericultura, de la segunda página de su «Malla con prerrequisitos».
  No se cargaron los que el documento pide en el mismo semestre: «Semiología General
  Aplicada a la Matronería» para Matronería Médico-Quirúrgica y «Humanización de la
  Atención en Salud» para Bioética.
- Obstetricia, 9.° y 10.°: fuera «Cuidados Neonatales» y «Atención Primaria», que son
  alternativas entre sí.
- **Sin malla:** Educación Parvularia, cuyo PDF deja casilleros incompletos.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Derecho](https://admision.ubo.cl/wp-content/uploads/Malla_DERECHO_UBO-5.pdf) | `UBO-DERECHO` | 10 de 10 | 52 | nada |
| [Trabajo Social](https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Trabajo-Social.pdf) | `UBO-TRABAJO-SOCIAL` | 9 de 9 | 50 | nada |
| [Psicología](https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Psicologia.pdf) | `UBO-PSICOLOGIA` | 10 de 10 | 51 | nada |
| [Pedagogía en Educación Diferencial con Mención](https://admision.ubo.cl/wp-content/uploads/Malla_EducDIFERENCIAL_UBO-1.pdf) | `UBO-PEDAGOGIA-EDUCACION-DIFERENCIAL` | 9 de 9 | 51 | nada |
| [Pedagogía en Educación Física, Deporte y Recreación para Enseñanza Básica y Media](https://admision.ubo.cl/wp-content/uploads/Malla_EducFISICAyDEPORTE_UBO2021.pdf) | `UBO-PEDAGOGIA-EDUCACION-FISICA-DEPORTE-RECREACION-PARA-ENSENANZA-BASICA-MEDIA` | 10 de 10 | 55 | nada |
| [Ingeniería Civil Industrial](https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Ingenieria-Civil-Industrial.pdf) | `UBO-INGENIERIA-CIVIL-INDUSTRIAL` | 10 de 10 | 54 | nada |
| [Medicina](https://admision.ubo.cl/wp-content/uploads/malla_pre-Medicina-1.pdf) | `UBO-MEDICINA` | 11 de 14 | 59 | 12.°: Internado [rep]; 13.°: Internado [rep]; 14.°: Internado [rep] |
| [Obstetricia y Puericultura](https://admision.ubo.cl/wp-content/uploads/Pre_Malla_Obstetricia-y-Puericultura.pdf) | `UBO-OBSTETRICIA-PUERICULTURA` | 10 de 10 | 52 | nada |
| [Kinesiología](https://admision.ubo.cl/wp-content/uploads/Malla_KINESIOLOGIA_UBO-5-1.pdf) | `UBO-KINESIOLOGIA` | 10 de 10 | 51 | nada |
