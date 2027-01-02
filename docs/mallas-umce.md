# Carreras UMCE: fuente y decisiones

Revisión del 2026-12-26 (#1445). Antes la UMCE (el Pedagógico) se podía elegir
como institución pero no traía carreras: quien la elegía escribía su carrera a
mano. Ahora trae **24 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Lista: [admision.umce.cl/carreras](https://admision.umce.cl/carreras/),
  leída el 2026-12-26 con `curl -sL -A "Mozilla/5.0"` desde el Mac mini.
- SHA-256 del HTML leído: `51a1653ecc7e645dd2bdeaaaba57504a8bc4837f9f5149a962cc21ec5441bdba`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Cada carrera es una tarjeta con su título y un enlace a su ficha en
  `www.umce.cl/carreras/<slug>/`. Se leyó cada ficha y se tomó su título
  (`<h1>`).
- `robots.txt`, mirado el 2026-12-26 antes de leer: el de `admision.umce.cl` y
  el de `www.umce.cl` son iguales. Para `User-agent: *` cierran `/wp-admin/`
  (salvo `admin-ajax.php`) y las búsquedas (`/?s=`, `/*?s=`) y piden
  `Crawl-delay: 10`. No nombran a Claude ni cierran `/carreras/`. Se esperaron
  10 segundos entre una página y otra.

## Criterio

- **Entra solo la carrera que tiene ficha propia que responde 200.** Este
  criterio lo fijó el líder del turno nocturno, no Martín; si se cambia, cambia
  el número del test.
- La página tiene 28 tarjetas: 24 de pregrado con ficha (las 24 respondieron
  200), «Licenciatura y Pedagogía en Artes Escénicas, Mención en Interpretación y
  Creación en Danza o Mención en Interpretación y Creación en Teatro» y tres de
  prosecución.
- El nombre es **el título de la ficha**, tal cual, no el de la tarjeta. Ninguno
  venía en mayúsculas, así que no hubo que cambiar ninguno. No se agregaron
  alias. Diferencias entre tarjeta y ficha:
  - Tarjeta «Pedagogía en Educación Especial con Especialidad en Comunicación y
    Lenguaje, o Educación de las Personas Sordas, o en Aprendizaje»; ficha sin
    la coma antes de «o en Aprendizaje».
  - Tarjeta «… con Especialidad en Personas Ciegas y Retos Múltiples»; la ficha
    escribe «especialidad» en minúscula.
  - Tarjeta «Pedagogía en Educación Parvularia con Mención Integración
    Curricular»; ficha «… con Mención en Integración Curricular».
  - «Pedagogía en Educación Básica con mención»: la tarjeta y el `<h1>` de la
    ficha coinciden; solo el `<title>` de la ficha omite «con mención».
- Las pedagogías «con mención» (Química, Biología, Física, Matemática, Educación
  Básica) van como una sola opción, sin abrir una por mención. Lo mismo las de
  Educación Especial, que van una por ficha.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR.

## Fuera

- **Licenciatura y Pedagogía en Artes Escénicas** (Danza o Teatro): su tarjeta
  enlaza a `/carreras/pedagogia-en-artes-escenicas/`, que el 2026-12-26 dio 404
  en `admision.umce.cl` y en `www.umce.cl`. Sin ficha oficial no entra; quien la
  estudia sigue escribiendo su carrera a mano. Si la ficha aparece, se agrega con
  su título.
- Prosecución (continuidad de estudios):
  - Programa de Prosecución de Estudios Licenciatura y Pedagogía en Artes
    Escénicas Mención Danza o Teatro
  - Prosecución de Estudios en Pedagogía en Física o Química
  - Programa de Prosecución de estudios en Pedagogía en Educación Básica
- Postgrado y Educación Continua: la página solo los enlaza desde el menú
  (`/postgrado/`, `/educacion-continua/` y sus admisiones), no como tarjetas de
  carrera.

Quien estudia algo que no está sigue pudiendo escribir su carrera a mano.

## Cuando se cargó la lista, sin malla

Todas las 24:

- Psicología
- Ingeniería en Información y Control de Gestión
- Administración Pública
- Kinesiología
- Terapia Ocupacional
- Pedagogía en Artes Visuales
- Pedagogía en Música
- Dirección de Agrupaciones Musicales Instrumentales
- Pedagogía en Educación Física, Deportes y Recreación
- Pedagogía en Química con Mención
- Pedagogía en Biología con Mención
- Pedagogía en Física con Mención
- Pedagogía en Matemática con Mención
- Pedagogía en Educación Básica con mención
- Pedagogía en Educación Especial con Especialidad en Comunicación y Lenguaje, o Educación de las Personas Sordas o en Aprendizaje
- Pedagogía en Educación Especial con especialidad en Personas Ciegas y Retos Múltiples
- Pedagogía en Educación Especial con Especialidad en Discapacidad Mental y Desarrollo Cognitivo
- Pedagogía en Educación Parvularia con Mención en Integración Curricular
- Pedagogía en Filosofía
- Pedagogía en Inglés
- Pedagogía en Castellano
- Pedagogía en Francés
- Pedagogía en Alemán
- Pedagogía en Historia y Geografía

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- Química: fuera los casilleros «Mención», que no nombran el ramo.
- **Sin malla:** Educación Física y Terapia Ocupacional, cuyos PDF no marcan los
  semestres con texto.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Pedagogía en Artes Visuales](https://www.umce.cl/files/uploads/2025/05/Malla_Artes_Visuales-1.pdf) | `UMCE-PEDAGOGIA-ARTES-VISUALES` | 10 de 10 | 68 | nada |
| [Dirección de Agrupaciones Musicales Instrumentales](https://www.umce.cl/files/uploads/2025/05/malla-agrupaciones-musicales-actualizada-nov-2024.pdf) | `UMCE-DIRECCION-AGRUPACIONES-MUSICALES-INSTRUMENTALES` | 10 de 10 | 77 | 9.°: Generación de Contenidos Musicales [rep] |
| [Pedagogía en Química con Mención](https://www.umce.cl/files/uploads/2025/05/malla-quimica-actualizada-10-dic-2024.pdf) | `UMCE-PEDAGOGIA-QUIMICA` | 10 de 10 | 53 | 4.°: Química [rep] |
