# Cola registrada y reportes de usuarios

> Estados contrastados con el código, las PRs y los issues el 2026-12-22. Verifica
> git antes de tratarlos como actuales. [Índice](../contexto.md).

## En vuelo

Que tu tarea no esté acá no te frena. Lo que está tomado hoy se ve en las PRs y
ramas abiertas (`bash bin/estado.sh --rapido`).

### Lo tomado por Lucas el 2026-10-12

Ya no queda nada tomado de esa lista. Canvas en la web (#647) salió con #957, no
con #670 ni #689, que se cerraron sin mergear. La pantalla de pendientes (#639)
está resuelta y #664 se cerró con #682 y #683.

**Sigue pendiente, sin dueño:**

- #631, **en pausa por decisión de Lucas**: Econometría Aplicada (falta su
  programa) y Revelación y Fe (falta confirmar si «la nota más baja» incluye el
  examen). No se retoman sin ese dato.
- #630: «la inasistencia es 1,0» no tiene dónde vivir: no existe «marcar
  ausente», solo «Falté con justificativo».

**Cerrado sin hacerse; no lo retomes sin preguntar:**

- #643, material gratis en el perfil del profesor: queda como idea; necesita
  Storage, moderación y revisión de derechos de autor. El perfil público y las
  reseñas con valoración (`supabase/resenas_profesor.sql`) sí existen.
- #663, precio del panel de alumnos: no hay precio definido y sigue como piloto
  gratis; se reabre cuando los profesores empiecen a mandar el link. La comparación
  para UAI y UAndes (#778) y los links que abren la app (#1188) sí se hicieron.
- La «entrada» barata de #664 no se hace: una clase de prueba se publica con
  precio $0, como el Salvatón (Lucas, 2026-10-12).

### Pedidas por Martín

**Meter a la Universidad de los Andes.** Pedido el 2026-10-03. Estado:

1. **Carreras declarables** — hecho (#594), desde admision.uandes.cl; hoy son 36.
   Los códigos antiguos `COM-UA`, `DER-UA`, `MED-UA` y `PSI-UA` se conservan.
2. **Mallas** — hecho: `mallas-uandes.js`, desde sus PDF oficiales (#597). Arquitectura,
   que no publicaba malla, se agregó con la de su primera admisión, 2027.
3. **Vocabulario** — hecho (#614): Prueba, Control de lectura, Certamen…; nunca
   "Solemne" ni "Interrogación".
4. **Motor por universidad** — hecho (#615): la UAndes redondea a la centésima y
   después a la décima (art. 22). Compuertas `exacto` para el art. 27.
5. **Pautas** — 56 cursos PEG, de la página oficial del Centro de Estudios
   Generales, con la compuerta del art. 27 (que desde #1659 rige en todo ramo con
   examen). Falta: las de carrera viven en Canvas, detrás del login, y hay que
   conseguir los programas.

**Créditos:** la UAndes no publica créditos en sus mallas. Sus ramos no los
traen, y el promedio general cae a promedio simple, que es también lo que dice
su reglamento para planes sin créditos (art. 31).

**Meter a la Universidad del Desarrollo.** Pedido el 2026-10-31.
Fuentes y decisiones en [`mallas-udd.md`](../mallas-udd.md). Estado:

1. **Carreras y mallas** — hecho: 47 opciones de udd.cl/admision-pregrado/carreras
   (una por mención o sede donde la malla cambia), 46 con malla en `mallas-udd.js`;
   falta la de Medicina.
2. **SQL** — profesor de la sección, comparación de ramos sin sigla y encuestas
   aceptan `udd` en `profesores.sql`, `encuestas.sql` y `profesor_alumnos.sql`.
   El repo no dice si esa versión ya se aplicó en producción: compruébalo antes.
3. **Motor** — regla común: el art. 35 del reglamento coincide; falta el
   instructivo de aproximación que cita.
4. **Pautas** — 23 en `src/data/udd-pautas.js` (17 de Psicología, 6 de
   Arquitectura), cada una con la compuerta del examen de los arts. 37 y 38. Los
   programas de Derecho, Ingeniería y Comercial no publican porcentajes.
5. **Vocabulario y clases particulares** — hecho (`src/data/universidades.js`,
   `src/marketplace/perfil-profesor.js` y `clases_particulares.sql`).
6. **Pendiente:** dominio de correo de estudiantes, las dobles titulaciones con
   PDF propio y lo que queda de pautas (pendientes en `mallas-udd.md`).

### Pedidas por Lucas, sin dueño todavía

Están acá para que no se pierdan, no porque alguien las esté haciendo. **Las
puede tomar cualquiera de los dos lados** —Lucas o Martín, con sus agentes—.
Revisa antes las PRs y ramas abiertas para que no la tomen dos.

El contexto de cada una sale de mirar el código, no del pedido: sirve para
dimensionar antes de empezar.

**Los metadatos del repositorio siguen pendientes.** GitHub todavía no tiene
descripción, sitio ni topics. La licencia ya está resuelta: `LICENSE` es
propietaria (#1364, 2026-11-27). Que el repo sea público no concede
permiso de uso, modificación ni distribución.

Ojo con una cosa al hacerlo: este mismo archivo es público en github.com, **con
la lista de lo que todavía no está asegurado**. Lucas lo decidió el 2026-08-18:
**el repo se queda público**, y la respuesta es cerrar los huecos, no taparlos.
La auditoría de seguridad que iba primero se cerró el 2026-10-16 (#164).

**Las pautas vencidas YA están resueltas. Lo que queda es declarar el período
en las que faltan.** `periodo` existe en el preset,
`estadoPeriodoPauta()` decide si sigue vigente, `presetRamo()` retiene las
fechas cuando venció y la ficha muestra «Programa oficial 2026-2» solo si el
período se conoce (`pauta-periodo` en `src/render-main/ficha-ramo.js`). Toda
pauta con fechas declara su período:
`tests/pautas-con-fecha-declaran-periodo.test.js` lo exige.

Lo que falta es transcripción, no código: **al 2026-12-22 no declaran período 3
pautas de FEN, 87 de la UC (53 de ellas del catálogo) y las 23 de la UDD**.
Ninguna trae fechas.
El dato no está en el repo: sale de mirar el PDF de cada programa. No se deduce
del comentario ni del año: "programa oficial actualizado julio 2026" no dice si
es 2026-1 o 2026-2, y esa diferencia es justo la que decide si sus fechas se
entregan o se retienen.

**Las ponderaciones y las fechas NO envejecen igual.** Los porcentajes de un
programa suelen repetirse entre semestres; las fechas de las pruebas cambian
siempre. Así que la pauta de 2026-2 probablemente sigue sirviendo en 2027-1 y
sus fechas con seguridad no. Tratarlas como una sola cosa lleva a descartar
pautas todavía buenas o a cargar fechas falsas: son dos decisiones separadas y
el modelo tiene que poder decirlas por separado.

**Avisos y widgets: ya no están en pausa.** La decisión de no priorizarlos era de
cuando GradeHub vivía solo en el navegador. Hoy existen en la app (avisos push en
`supabase/functions/avisos-push`, widgets en `ios/App/GradeHubWidgets`). La PWA
instalada sigue sin avisos push.

**Aceptar términos al crear la cuenta: hecho.** La constancia salió con #331:
fecha y versión quedan en el perfil (`supabase/aceptacion_legal.sql`,
`registrarAceptacionLegal`). Desde el 2026-11-03 no hay casilla: el texto queda a
la vista y tocar Google o crear la cuenta es aceptar (Lucas).

**Confirmar el correo al registrarse: decidido, sin hacer.** Lo que vale es #1115
(Lucas, 2026-11-13): un código de 6 dígitos, exigido para calificar y compararse.
El correo propio está resuelto desde el 2026-09-06 (#150). Al activarlo hay que
revisar el mismo día:

- El registro (`src/app-session/login-registro.js`): si Supabase no devuelve
  sesión, hoy intenta entrar con la misma clave y, si no puede, muestra
  `MSG_VERIFICA` (`cliente-y-politicas.js`), que no menciona ningún correo.
- La plantilla «Confirm signup» de `supabase/plantillas-correo.md`, que manda un
  enlace y no el código.

Y no es solo higiene: **es el control que sostiene el consenso de reportes.** Ese
umbral son tres `user_id` distintos, y mientras crear una cuenta no cueste nada,
"tres personas" no significa tres personas.

### Reportes de usuarios todavía abiertos

Revisados el 2026-09-12 contra la tabla de sugerencias. Se dejan solo los que
NO están resueltos; los que sí (apagar secciones de Estadísticas, borrar y
renombrar un semestre del historial, las dos Dinámicas, "sigue a tu teléfono"
en iPad, los fondos pizarra y neutro) ya salieron y no vuelven a la cola.
Después salieron también: las notas que desaparecían en una categoría de
varias notas (acedbe1), "Controles 1" en vez de "Control 1" (b275c72), la
sección del ramo y su horario desde una foto o BuscaCursos, los créditos UC
que no llegaban (926ceef) y cambiar la contraseña estando dentro (#729).

**5. "No me muestra cómo voy comparado al resto del curso."** Reportado el
2026-09-12. Puede ser el mínimo de 5 participantes funcionando como se diseñó
—y entonces el problema es que en la práctica casi nadie llega a verlo— o puede
ser que no esté subiendo la nota. Antes de tocar nada, mirar `curso_notas` y
contar cuántas filas hay por sigla.

**6. "Está mal la sigla del teológico."** De otro usuario, el 2026-09-11.
Probablemente es lo que arregla el PR de la sigla de los presets, donde la
sigla salía vacía. Pero el reporte dice "mal", no "falta": hay que confirmarlo
con esa persona después del deploy en vez de darlo por cerrado.
