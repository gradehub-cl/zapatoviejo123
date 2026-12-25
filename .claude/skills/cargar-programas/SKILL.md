---
name: cargar-programas
description: Cargar o corregir en GradeHub el programa de un ramo (ponderaciones, mínimos, eximición, fechas) o la malla de una carrera desde su fuente oficial. Úsala con un PDF de programa, un reglamento, una malla nueva o un reporte de ponderaciones equivocadas.
---

# Cargar programas y mallas

Un peso mal puesto le dice a alguien que aprobó cuando no. Ante la duda, no se
carga: se anota lo que falta.

## 1. La fuente manda

- Solo programas, reglamentos o mallas oficiales. Lo que reportan estudiantes es
  consenso: nunca se carga como programa ni le gana.
- No completes un dato por parecido con un ramo hermano, otra sección u otra
  universidad. Si el PDF no dice cuántas pruebas son o qué pasa bajo el mínimo,
  se escribe que no lo dice.
- No leas sitios cuyo `robots.txt` bloquea a Claude ni eludas un 403. Qué se
  puede leer de cada U está en `docs/mallas-<u>.md` y `docs/fuentes-publicas.md`.
- Cita junto a la definición la URL o el documento, el período y la página.
  Compara lo escrito con el PDF fila por fila, y mira la imagen si es un escaneo.

## 2. Antes de escribir

1. Busca si ya está, por sigla y por nombre:
   `npm run buscar -- "<sigla>"` y revisa `src/data/<u>-pautas.js`.
2. ¿Es el mismo curso? Un mismo nombre puede ser otro ramo según la carrera (en
   Medicina UChile hay cinco «Química general y orgánica»). Usa el nombre exacto
   de la malla y, si cabe, acota con `carreras`.
3. ¿Período? `periodo:'2026-2'`. El programa del semestre que viene va en
   `siguiente`, junto al vigente. Con fechas, el período es obligatorio.
4. **Verano o TAV va aparte.** Suele evaluarse distinto y no cambia el programa
   del semestre siguiente.
5. ¿Coordinado? Si cada profe o sección arma lo suyo, `coordinado:false` y
   `porSeccion`. Orientación, no regla: los ramos de malla suelen ser
   coordinados; electivos y formación general, no. Si no está claro, pregunta.

## 3. Escribir la definición

Los campos y ejemplos están en
[datos-y-motor](../../../docs/guia/datos-y-motor.md) y al inicio de cada
`src/data/*-pautas.js`. Lo que más falla:

- Los pesos van sobre la **nota final**. «Parciales 70 %, certamen 25 %» es 17,5.
  Tercios como `100/3`, no 33,3. Todo suma 100.
- `{lista:true}` es un grupo sin cantidad. Si esos grupos suman la mitad o más
  del ramo, el programa no se ofrece: «Pruebas 70 %» sin decir cuántas no sirve.
- Un mínimo de una evaluación va en su fila; el de un conjunto, en `grupos`.
  Distingue «promedio de los controles ≥ 4,0» de «cada control ≥ 4,0».
- «Sin aproximación» es `exacto:true`. Bajo el mínimo, ¿la final se topa o **es**
  la nota del examen? Lo segundo es `efecto:'reemplazar'`.
- Una regla que puede reprobar y la app no calcula va en `noCalcula`, a la vista:
  si se calla, la nota necesaria sale menor que la real, y eso nunca puede pasar.
- `reglasDelCurso` solo lleva lo que la persona puede hacer y le cambia el número.
- Nada de `if(tenant===…)`. Una regla de toda la universidad va en
  `GH_REGLAS_NOTA_POR_TENANT`, con su artículo.
- Texto visible: «programa» si es oficial, «ponderaciones» si no. Nunca «pauta».

## 4. Mallas

- El nombre del ramo es su clave: respeta sus tildes. El código de la carrera no
  pasa de 80 caracteres ni el del ramo de 160, o sus reportes fallan en el servidor.
- Fuera los casilleros que no nombran un curso («Electivo I»). Un repetido va
  solo la primera vez.
- Plan nuevo: el antiguo conserva su código y suma `hastaIngreso`; el nuevo es
  `{n:'X (plan 2027)', malla:'…-2027', desdeIngreso:2027}`. No se renombra ni
  borra un código que ya usa gente.
- Anota fuente, fecha y lo que quedó fuera en `docs/mallas-<u>.md`.

## 5. Lo que ya tiene la gente

Un programa nuevo no pisa ponderaciones propias ni notas. Si corriges uno que ya
se usaba, di en la PR qué ve una cuenta que lo tenía cargado.

## 6. Comprobar

```bash
npm run build
node bin/actualizar-registro-pautas.js    # si cambiaste un programa; reescribe la semilla del SQL
node bin/auditar-ponderaciones.js         # solo en main
npm test -- pauta programa consenso malla catalogo auditor vocabulario
npm test -- --resumen
```

- Agrega un caso con una nota final calculada **a mano desde el PDF**, uno justo
  bajo el mínimo y uno justo en el mínimo. La prueba busca por nombre.
- Un hallazgo del auditor se corrige o se explica, con la razón, en
  `docs/auditoria-ponderaciones-revisadas.json`. No es para callarlo.
- Hay pruebas que cuentan programas por U: sube el número y dilo en la PR.

## 7. Entregar

- PR a `main` y gemela a `ios`: en las dos se regenera la semilla, no se copia.
- La app usa los programas de `src/data/` apenas se publica. Aplicar
  `supabase/consenso_periodo.sql` solo actualiza el registro del servidor: no lo
  hagas por costumbre. Di en la PR si hace falta (cambió `coordinado`, por
  ejemplo) y sigue `aplicar-sql-produccion`, con el visto bueno de Lucas.
- La PR lista: ramos cargados, fuente de cada uno, qué no decía el documento y
  qué quedó fuera con su motivo.
