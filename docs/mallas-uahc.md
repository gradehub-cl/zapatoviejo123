# Carreras Universidad Academia de Humanismo Cristiano: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UAHC se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano. Ahora trae
**28 carreras declarables, ninguna con malla**.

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
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-uahc.js` y la fuente de cada PDF.
- Quien estudia algo que no está (Advance, ingresos especiales, continuidad de
  estudios) sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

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
