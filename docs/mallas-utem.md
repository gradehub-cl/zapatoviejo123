# Carreras UTEM: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UTEM (Universidad Tecnológica
Metropolitana) se podía elegir como institución pero no traía carreras: quien
la elegía escribía su carrera a mano. Ahora trae **32 carreras declarables,
ninguna con malla**.

## De dónde sale

- Página: [utem.cl/oferta-academica/pregrado/carreras](https://www.utem.cl/oferta-academica/pregrado/carreras/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (respondió 200).
- `robots.txt` de www.utem.cl, mirado el mismo día antes de leer: no nombra a
  Claude; para `*` solo cierra `/wp-admin/`, `/wp-login.php` y las búsquedas
  (`/?s=`). Las rutas leídas quedan abiertas.
- SHA-256 del HTML leído: `0fd6f23b4eaa46ee4a10fb534656605d2ee3c7c4535b035c2030059ae43f4eeb`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Cada carrera es una tarjeta (`article--carrera`) agrupada por facultad, con
  su título (`<h3>`) enlazado a su ficha `www.utem.cl/carreras/<slug>/`. Hay
  34 tarjetas y 34 fichas distintas: el conteo cierra.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas
  (por ejemplo «Ingeniería Civil en Computación mención Informática», con
  «mención» en minúscula). Ninguna de las que entran viene en mayúsculas, así
  que no hubo que cambiar ninguna. No se agregaron alias.
- **Fuera:** las dos tarjetas «PROSECUCIÓN DE ESTUDIOS» (Ingeniería Civil en
  Computación Mención Informática e Ingeniería Civil Industrial), que son
  continuidad de estudios para quien ya tiene un título y la página también
  lista en el menú de admisión de prosecución. Por eso 34 − 2 = 32. La página
  no lista postgrado ni vespertinos entre las tarjetas (postgrado solo sale en
  el menú del sitio), así que no hubo nada más que sacar.
- **Sedes.** La página no separa sedes: cada carrera tiene **una sola ficha**,
  así que va una vez y sin sede en el nombre, como en la UV (#2480) y no como
  en la UdeC (#2439). Si una malla resulta distinta por sede o jornada, la PR
  de esa malla separa la opción.
- «Bachillerato en Ciencias de la Ingeniería» va como una carrera más porque
  la página la lista así.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-utem.js` y la fuente de cada PDF.
- Quien estudia algo que no está (prosecución, vespertinos, ingresos
  especiales) sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

Todas las 32, en el orden de la página:

- Ingeniería Civil Matemática
- Ingeniería Civil Química
- Ingeniería en Biotecnología
- Química Industrial
- Química y Farmacia
- Diseño en Comunicación Visual
- Diseño Industrial
- Trabajo Social
- Bachillerato en Ciencias de la Ingeniería
- Ingeniería Civil Biomédica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Ciencia de Datos
- Ingeniería Civil en Computación mención Informática
- Ingeniería Civil en Mecánica
- Ingeniería en Geomensura
- Ingeniería en Informática
- Ingeniería Civil Industrial
- Ingeniería Industrial
- Administración Pública
- Derecho
- Psicología
- Ingeniería en Información y Control de Gestión
- Bibliotecología y Documentación
- Contador Público y Auditor
- Ingeniería Comercial
- Ingeniería en Comercio Internacional
- Ingeniería en Gestión Turística
- Ingeniería Civil en Minas
- Arquitectura
- Ingeniería Civil en Obras Civiles
- Ingeniería en Construcción
- Ingeniería Civil en Prevención de Riesgos y Medioambiente
