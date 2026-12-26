# Carreras Universidad de Talca: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UTalca se podía elegir como
institución pero no traía carreras: quien la elegía escribía su carrera a mano.
Ahora trae **44 carreras declarables (40 de pregrado y 4 técnicas), ninguna con
malla**.

## De dónde sale

- Páginas, leídas el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac
  (las dos respondieron 200):
  - [admision.utalca.cl/carreras-pregrado](https://admision.utalca.cl/carreras-pregrado/):
    40 tarjetas.
    SHA-256 del HTML: `d954901f982d62883312d6660b7a7f8dfabb8d70a1f25921f575b9b3914d8e28`.
  - [admision.utalca.cl/carreras-tecnicas](https://admision.utalca.cl/carreras-tecnicas/):
    4 tarjetas.
    SHA-256 del HTML: `91a5356c56006f443a79867bcf3a7f2f8aa97c86620a5c0296e6e4642cd27d5c`.
  - Las páginas cambian con cualquier edición: el hash dice qué versión se
    leyó, no sirve para comparar.
- `robots.txt` (revisado antes de leer, el mismo día): solo trae `User-agent: *`
  con un `Disallow:` vacío y el sitemap. No nombra a Claude ni cierra ninguna
  ruta.
- Cada carrera es una tarjeta con su título (`<h5>`), su campus debajo y un
  enlace a su ficha (`/carreras/<slug>/`). Pregrado: 40 tarjetas y 40 fichas
  distintas. Técnicas: 4 tarjetas y 4 fichas distintas. Las 44 fichas
  respondieron 200, así que la lista y las fichas cierran.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas, sus
  comas y sus «mención» («Pedagogía en Educación General Básica, mención
  Inglés»; «Pedagogía en Educación Parvularia mención en Inglés»). Ningún título
  venía en mayúsculas, así que no hubo que cambiar ninguna. El único retoque:
  la tarjeta de «Ingeniería  Civil en  Bioinformática» trae dos espacios
  dobles, que quedan en uno. Lo que va debajo del título (el campus) no entra al
  nombre. No se agregaron alias.
- «Interpretación y Formación Musical» va con ese nombre aunque su ficha se
  llame `licenciatura-en-interpretacion-y-formacion-musical-especializada`:
  manda el título de la tarjeta.
- Las menciones de Pedagogía (Alemán, Inglés) son carreras distintas en la
  página, cada una con su ficha y su campus (Santiago - EPA o Linares), así que
  van separadas.
- **Sedes.** Ingeniería Civil Industrial e Ingeniería Civil Plan Común se dictan
  en «Campus Lircay y Campus Curicó», pero cada una tiene **una sola ficha**
  para los dos campus. Como en la UV (#2480) y a diferencia de la UdeC (#2439),
  donde cada sede tiene ficha propia, aquí no hay base para separarlas: van una
  vez y sin campus en el nombre. Si una malla resulta distinta por campus, la PR
  de esa malla separa la opción. Las demás se dictan en un solo campus (Lircay,
  Curicó, Pehuenche, Linares, Santiago - EPA o Colchagua).
- **Técnicas.** Las 4 de `/carreras-tecnicas/` (Campus Colchagua) tienen ficha
  propia en `/carreras/<slug>/`, igual que las de pregrado, así que entran.
- **Fuera:** las 4 de `/carreras-para-profesionales/` (Ingeniería Civil
  Industrial mención Gestión Industrial para Titulados, Pedagogía en Educación
  Parvularia mención Inclusión y los dos programas de formación pedagógica),
  que son programas para titulados con otra admisión, y el postgrado. La página
  de pregrado no lista vespertinos ni continuidad de estudios aparte.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-utal.js` y la fuente de cada PDF.
- Quien estudia algo que no está (programas para profesionales, ingresos
  especiales, postgrado) sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

Todas las 44:

- Administración Pública
- Agronomía
- Arquitectura
- Auditoría e Ingeniería en Control de Gestión
- Bioquímica
- Contador Público y Auditor
- Derecho
- Diseño
- Enfermería
- Fonoaudiología
- Ingeniería Civil en Bioinformática
- Ingeniería Civil de Minas
- Ingeniería Civil Eléctrica
- Ingeniería Civil en Computación
- Ingeniería Civil en Obras Civiles
- Ingeniería Civil en Sistemas Inteligentes y Videojuegos
- Ingeniería Civil Industrial
- Ingeniería Civil Mecánica
- Ingeniería Civil Mecatrónica
- Ingeniería Civil Plan Común
- Ingeniería Comercial
- Ingeniería en Informática Empresarial
- Interpretación y Formación Musical
- Kinesiología
- Medicina
- Nutrición y Dietética
- Obstetricia y Puericultura
- Odontología
- Pedagogía en Educación General Básica con mención en Alemán
- Pedagogía en Educación General Básica, mención Inglés
- Pedagogía en Educación Media en Alemán
- Pedagogía en Educación Media en Biología y Química
- Pedagogía en Educación Media en Inglés
- Pedagogía en Educación Media en Matemática y Física
- Pedagogía en Educación Parvularia con mención en Alemán
- Pedagogía en Educación Parvularia mención en Inglés
- Psicología
- Química y Farmacia
- Tecnología Médica
- Terapia Ocupacional
- Técnico Superior en Administración
- Técnico Superior en Turismo Enológico
- Técnico Superior en Vinificación y Enología
- Técnico Superior en Viticultura
