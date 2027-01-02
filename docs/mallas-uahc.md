# Carreras Universidad Academia de Humanismo Cristiano: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UAHC se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**28 carreras declarables** (al principio, ninguna con malla; ver «Mallas cargadas»).

## De dónde sale

- Página: [admision2027.academia.cl/carreras](https://admision2027.academia.cl/carreras/),
  bloque «Todas las carreras (A–Z)», leída el 2026-12-25 con
  `curl -sL -A "Mozilla/5.0"` desde el Mac (respondió 200).
  `admision.academia.cl` redirige ahí.
- `robots.txt` revisado el mismo día antes de leer: solo cierra `/wp-admin/`
  (deja abierto `/wp-admin/admin-ajax.php`), no nombra a ningún agente y dice
  «Rastreo del contenido publico para buscadores y agentes de IA».
- SHA-256 del HTML leído: `bdf830eb7cde4da66b9c183297c06a7a4c73c8c50ff761326783bb26fefae228`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- La página enlaza 28 fichas de pregrado distintas, `/pregrado/<slug>/`, de
  `animacion-digital` a `trabajo-social-vespertino`. Se leyeron las 28 (todas
  respondieron 200) y cada una tiene un solo `<h1>`.

## Criterio

- Una opción por ficha, con **el nombre del `<h1>` de la ficha, tal cual**. No
  se agregaron alias ni siglas.
- **Jornadas.** Las vespertinas tienen ficha propia («Derecho Vespertino»,
  «Psicología Vespertina», «Trabajo Social Vespertino») y van como opción aparte
  con ese nombre, igual que las vespertinas de la PUCV. La diurna conserva el
  nombre sin jornada.
- **Fuera:** «Advance» (programas especiales), postgrados (magísteres y
  doctorado) y educación continua (cursos y diplomados), que la misma página
  enlaza pero no son carreras de pregrado.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uahc.js` y la fuente de cada PDF.
- Quien estudia algo que no está (Advance, ingresos especiales, continuidad de
  estudios) sigue pudiendo escribir su carrera a mano.

## Cuando se cargó la lista, sin malla

Todas las 28:

- Animación Digital
- Antropología
- Arquitectura
- Artes y Oficios
- Ciencia Política y Relaciones Internacionales
- Cine y Artes Audiovisuales
- Composición Musical
- Danza
- Derecho
- Derecho Vespertino
- Diseño en Artes Escénicas
- Enfermería
- Ingeniería Civil Industrial
- Ingeniería en Informática y Ciencia de Datos
- Interpretación Musical
- Kinesiología
- Medicina
- Medicina Veterinaria
- Obstetricia
- Producción Musical
- Psicología
- Psicología Vespertina
- Química y Farmacia
- Teatro
- Tecnología Médica
- Terapia Ocupacional
- Trabajo Social
- Trabajo Social Vespertino

## Mallas cargadas desde los PDF el 2027-01-02

Transcritas con un script que ubica cada palabra del PDF en su columna de semestre,
y revisadas semestre por semestre. La columna «Fuera» dice qué casilleros no se
cargaron: los que no nombran un curso (electivos, optativos, formación general) y
los repetidos («[rep]»), que van solo la primera vez. No se cargaron créditos ni
ponderaciones. Las demás carreras publican su malla en un PDF que todavía no se
lee, o solo como imagen.

- **Sin malla:** Enfermería, Kinesiología y Medicina publican la malla como imagen,
  sin texto.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Medicina Veterinaria](https://admision2027.academia.cl/wp-content/uploads/2026/11/Medicina-Veterinaria.pdf) | `UAHC-MEDICINA-VETERINARIA` | 10 de 10 | 59 | nada |
| [Obstetricia](https://admision2027.academia.cl/wp-content/uploads/2026/11/Obstetricia.pdf) | `UAHC-OBSTETRICIA` | 10 de 10 | 60 | nada |
| [Química y Farmacia](https://admision2027.academia.cl/wp-content/uploads/2026/11/Quimica-y-Farmacia.pdf) | `UAHC-QUIMICA-FARMACIA` | 10 de 10 | 51 | nada |
| [Terapia Ocupacional](https://admision2027.academia.cl/wp-content/uploads/2026/11/Terapia-Ocupacional.pdf) | `UAHC-TERAPIA-OCUPACIONAL` | 10 de 10 | 49 | nada |
| [Arquitectura](https://admision2027.academia.cl/wp-content/uploads/2026/11/UAcademia-malla-2025-Arquitectura-1.pdf) | `UAHC-ARQUITECTURA` | 10 de 10 | 48 | nada |
| [Ingeniería Civil Industrial](https://admision2027.academia.cl/wp-content/uploads/2026/11/Ingenieria-Civil-Industrial.pdf) | `UAHC-INGENIERIA-CIVIL-INDUSTRIAL` | 10 de 10 | 58 | nada |
| [Ingeniería en Informática y Ciencia de Datos](https://admision2027.academia.cl/wp-content/uploads/2026/11/Ingenieria-en-Informatica.pdf) | `UAHC-INGENIERIA-INFORMATICA-CIENCIA-DATOS` | 8 de 8 | 50 | nada |
| [Animación Digital](https://admision2027.academia.cl/wp-content/uploads/2026/11/Animacion-Digital.pdf) | `UAHC-ANIMACION-DIGITAL` | 8 de 8 | 47 | nada |
| [Artes y Oficios](https://admision2027.academia.cl/wp-content/uploads/2026/11/Artes-y-Oficios.pdf) | `UAHC-ARTES-OFICIOS` | 8 de 8 | 51 | nada |
| [Cine y Artes Audiovisuales](https://admision2027.academia.cl/wp-content/uploads/2026/11/Cine-y-Artes-Audiovisuales.pdf) | `UAHC-CINE-ARTES-AUDIOVISUALES` | 8 de 8 | 52 | nada |
| [Composición Musical](https://admision2027.academia.cl/wp-content/uploads/2026/11/Composicion-Musical.pdf) | `UAHC-COMPOSICION-MUSICAL` | 10 de 10 | 61 | nada |
| [Danza](https://admision2027.academia.cl/wp-content/uploads/2026/11/Danza.pdf) | `UAHC-DANZA` | 10 de 10 | 70 | nada |
| [Diseño en Artes Escénicas](https://admision2027.academia.cl/wp-content/uploads/2026/11/Diseno-en-Artes-Escenicas.pdf) | `UAHC-DISENO-ARTES-ESCENICAS` | 8 de 8 | 50 | nada |
| [Interpretación Musical](https://admision2027.academia.cl/wp-content/uploads/2026/11/Interpretacion-Musical.pdf) | `UAHC-INTERPRETACION-MUSICAL` | 10 de 10 | 55 | nada |
| [Producción Musical](https://admision2027.academia.cl/wp-content/uploads/2026/11/Produccion-Musical.pdf) | `UAHC-PRODUCCION-MUSICAL` | 10 de 10 | 59 | nada |
| [Teatro](https://admision2027.academia.cl/wp-content/uploads/2026/11/Teatro.pdf) | `UAHC-TEATRO` | 8 de 8 | 55 | nada |
| [Antropología](https://admision2027.academia.cl/wp-content/uploads/2026/11/Antropologia.pdf) | `UAHC-ANTROPOLOGIA` | 10 de 10 | 53 | nada |
| [Ciencia Política y Relaciones Internacionales](https://admision2027.academia.cl/wp-content/uploads/2026/11/Ciencia-Politica.pdf) | `UAHC-CIENCIA-POLITICA-RELACIONES-INTERNACIONALES` | 10 de 10 | 53 | nada |
| [Derecho](https://admision2027.academia.cl/wp-content/uploads/2026/11/Derecho.pdf) | `UAHC-DERECHO` | 10 de 10 | 59 | nada |
