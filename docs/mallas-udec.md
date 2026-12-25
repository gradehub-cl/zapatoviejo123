# Carreras Universidad de Concepción: fuente y decisiones

Revisión del 2026-12-23 (#1445). Antes la UdeC se podía elegir como institución
pero no traía carreras: quien la elegía escribía su carrera a mano (lo encontró
la auditoría de #1376, cuenta 5, Enfermería UdeC). Ahora trae **92 carreras
declarables, ninguna con malla**.

## De dónde sale

- Página: [admision.udec.cl/carreras-udec](https://admision.udec.cl/carreras-udec/)
  («Carreras de pregrado»), leída el 2026-12-23 con `curl` desde el Mac.
  `admision.udec.cl/carreras/` redirige ahí.
- SHA-256 del HTML leído: `1520a73ba19dd5be861ffb4bbb7c15b0db6e0c31e7c2a662421090de6d869677`
  (la página es WordPress y cambia con cualquier edición; el hash dice qué
  versión se leyó, no sirve para comparar).
- La página no dice el año de admisión. La portada de admision.udec.cl habla
  de la Admisión 2027, así que se toma como la oferta vigente para ese proceso.

## Criterio

- El nombre va **tal como lo publica la página**, con sus mayúsculas, la raya
  («–») y la barra («Traducción / Interpretación en Idiomas Extranjeros»,
  «Químico/a Analista»). No se agregaron alias.
- **Sedes.** La página separa Campus Concepción (74), Campus Chillán (7) y
  Campus Los Ángeles (11). Las de Chillán y Los Ángeles se publican con la
  sede en el nombre («Enfermería – Chillán») y cada una tiene su propia ficha,
  así que se declaran así, una opción por sede, como las de Villarrica en la
  UC. Las de Concepción van sin sufijo, como en la página. Así, cuando llegue
  la malla de una sede, se engancha a esa opción sin tocar las otras.
- «Ingeniería Civil – Primer Año Común» va aparte de las ingenierías civiles
  porque la página lo lista como una carrera más.
- Sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-udec.js` y la fuente de cada PDF.
- Quien estudia algo que no está (vespertinos, programas especiales,
  continuidad de estudios) sigue pudiendo escribir su carrera a mano.

## Todavía sin malla

Todas las 92:

**Campus Concepción**

- Administración Pública y Ciencia Política
- Agronomía
- Antropología
- Arquitectura
- Artes Visuales
- Astronomía
- Auditoría
- Bachillerato en Ciencias e Innovación
- Bachillerato en Humanidades
- Bioingeniería
- Biología
- Biología Marina
- Bioquímica
- Ciencias Físicas
- Derecho
- Educación General Básica
- Educación Diferencial
- Educación Parvularia
- Enfermería
- Fonoaudiología
- Geofísica
- Geografía
- Geología
- Ingeniería Ambiental
- Ingeniería Civil – Primer Año Común
- Ingeniería Civil
- Ingeniería Civil Aeroespacial
- Ingeniería Civil Biomédica
- Ingeniería Civil de Materiales
- Ingeniería Civil de Minas
- Ingeniería Civil Eléctrica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Telecomunicaciones
- Ingeniería Civil Industrial
- Ingeniería Civil Informática
- Ingeniería Civil Matemática
- Ingeniería Civil Mecánica
- Ingeniería Civil Metalúrgica
- Ingeniería Civil Química
- Ingeniería Comercial
- Ingeniería en Biotecnología Marina y Acuicultura
- Ingeniería en Biotecnología Vegetal
- Ingeniería en Conservación de Recursos Naturales
- Ingeniería Estadística
- Ingeniería Forestal
- Kinesiología
- Licenciatura en Historia
- Licenciatura en Matemática
- Licenciatura en Química-Químico
- Medicina
- Medicina Veterinaria
- Nutrición y Dietética
- Obstetricia y Puericultura
- Odontología
- Pedagogía en Artes Visuales
- Pedagogía en Ciencias Naturales y Biología
- Pedagogía en Ciencias Naturales y Física
- Pedagogía en Ciencias Naturales y Química
- Pedagogía en Educación Física
- Pedagogía en Educación Musical
- Pedagogía en Español
- Pedagogía en Filosofía
- Pedagogía en Historia y Geografía
- Pedagogía en Inglés
- Pedagogía en Matemáticas
- Periodismo
- Psicología
- Química y Farmacia
- Químico/a Analista
- Sociología
- Teatro
- Tecnología Médica
- Traducción / Interpretación en Idiomas Extranjeros
- Trabajo Social

**Campus Chillán**

- Agronomía – Chillán
- Derecho – Chillán
- Enfermería – Chillán
- Ingeniería Ambiental – Chillán
- Ingeniería Civil Agrícola – Chillán
- Ingeniería Comercial – Chillán
- Medicina Veterinaria – Chillán

**Campus Los Ángeles**

- Auditoría – Los Ángeles
- Educación General Básica – Los Ángeles
- Educación Diferencial – Los Ángeles
- Enfermería – Los Ángeles
- Ingeniería Comercial – Los Ángeles
- Ingeniería en Biotecnología Vegetal – Los Ángeles
- Ingeniería Geomática – Los Ángeles
- Pedagogía en Ciencias Naturales y Biología – Los Ángeles
- Pedagogía en Español – Los Ángeles
- Pedagogía en Inglés – Los Ángeles
- Pedagogía en Matemáticas – Los Ángeles
