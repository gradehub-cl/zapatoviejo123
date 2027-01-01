# Qué puede hacer un agente por MCP (cobertura, #1444)

Lista de lo que una persona hace en GradeHub y qué herramienta del conector
(`functions/mcp/herramientas.js`) lo cubre. La regla no cambia: el agente lee
todo lo del semestre, y lo que cambia datos queda como **propuesta** que la
persona acepta en la app. Nada se aplica a ciegas ni pisa notas o pautas
personalizadas. Lo destructivo no existe por MCP (ver `PROHIBIDO`).

Estados: ✅ cubierto · 🟡 parcial · ⏳ falta (se puede hacer) · 🚫 no va por MCP, con el motivo.

Dónde se revisa: ramos, ponderaciones, notas, fechas y ajustes, en la web y en la
app. Horario, datos del ramo, ausencias, recorrección, cambios de clase, semestres
anteriores y los avisos del agente, solo en la app (`src/app/agentes-inicio.js`).

Actualiza esta tabla cuando agregues o quites una herramienta.

## Semestre, ramos y notas

| Acción en la app | Herramienta | Estado |
|---|---|---|
| Ver ramos, promedio, riesgo | `listar_ramos`, `estado_semestre`, `ver_ramo` | ✅ |
| Repaso del día / próximas evaluaciones | `resumen_para_hoy`, `evaluaciones_proximas` | ✅ |
| Simular notas, nota necesaria, puntaje a nota | `simular`, `que_necesito_para_aprobar`, `puntaje_a_nota` | ✅ |
| Agregar ramos (desde el horario o a mano) | `proponer_ramos` | ✅ propuesta |
| Cargar ponderaciones / programa con reglas | `proponer_pauta` (con `reglas`) | ✅ propuesta |
| Ingresar notas (también por casilla) | `proponer_notas` | ✅ propuesta |
| Fechas de evaluaciones | `proponer_fechas` | ✅ propuesta |
| Décimas ganadas y faltas | `proponer_ajustes` | ✅ propuesta |
| Ver y retirar lo propuesto | `listar_propuestas`, `retirar_propuesta` | ✅ |
| Avisarle algo a la persona en Inicio | `dejar_aviso`, `listar_avisos`, `retirar_aviso` | ✅ |
| Sección, créditos o nota final oficial de un ramo | `proponer_datos_ramo` | ✅ propuesta; se revisa en la app |
| Nombre o sigla de un ramo | — | 🚫 el catálogo reconoce el ramo por ellos; cambiarlos lo desconecta de su programa |
| Ausencias justificadas | `proponer_ausencia` (y `simular` para calcular) | ✅ propuesta; la app muestra a dónde va el % según el programa |
| Eximición y examen | `ver_ramo` y `que_necesito_para_aprobar` la calculan | 🟡 la regla entra con `proponer_pauta`; no hay más que proponer |
| Recorrección (plazo para reclamar una nota) | `proponer_recorreccion` | ✅ propuesta; se acepta en la app |
| Archivar o eliminar un ramo | — | 🚫 destructivo; lo hace la persona |
| Cerrar el semestre | — | 🚫 mueve todo al historial; lo hace la persona |

## Horario, Agenda e historial

| Acción en la app | Herramienta | Estado |
|---|---|---|
| Ver horario de clases y salas | `ver_horario` | ✅ |
| Cargar horario de clases | `proponer_horario` | ✅ propuesta; se revisa en la app (no en la web) |
| Clase suspendida, cambio de sala u hora de un día | `proponer_cambio_clase` | ✅ propuesta; se guarda como «Cambiar solo este día» (el «no voy» por gusto lo decide la persona) |
| Agenda: ver pendientes del día y la semana | `resumen_para_hoy`, `evaluaciones_proximas` | 🟡 solo evaluaciones con fecha |
| Ver historial (semestres cerrados y notas finales) | `ver_historial` | ✅ sin acumulado: cada U tiene su regla y vive en la app |
| Agregar semestres anteriores | `proponer_semestres_anteriores` | ✅ propuesta; misma revisión que «Cargar tus semestres anteriores», nunca pisa un semestre que ya está |
| Malla y avance curricular | `ver_malla` | ✅ lectura; avance por ramos con nombre, no por créditos ni oficial |

## Toma de ramos

Leen la misma oferta y usan el mismo motor de la app (`functions/mcp/toma.js`; el motor
llega como módulo con `bin/armador-mcp.js`, que lo genera en el deploy). Nada inscribe.
Un plan es una simulación, no un dato del semestre: por eso es lo único que entra sin
revisión previa (lo pidió Lucas el 2027-01-01), siempre con «Deshacer».

| Acción en la app | Herramienta | Estado |
|---|---|---|
| Buscar un ramo y su sigla | `buscar_ramos` | ✅ UC: todo el catálogo. Otras U: por nombre, en sus mallas |
| Secciones, profes, horario y cupos | `ver_secciones` | ✅ UC (también TAV) y Comercial/International Business UAndes |
| Prerrequisitos según lo que aprobó | `revisar_requisitos` | ✅ UC; orienta, no bloquea |
| OFG por área y cuáles calzan | `buscar_ofg` | ✅ UC; marca los topes con ayudantías. `armar_horarios` también elige uno por área (`ofg`) |
| Fechas de pruebas de un horario | `fechas_pruebas` | ✅ UC, con los mismos topes de lectura que la app |
| Armar el próximo semestre | `armar_horarios` | ✅ UC y Comercial UAndes. Búsqueda más corta que la de la app: si se corta, lo dice |
| Horarios guardados, sus cupos y próxima toma | `ver_planes` | ✅ lectura |
| Guardar o editar un plan del armador | `guardar_plan` | ⏳ escrita y oculta (`pendiente`) hasta aplicar `supabase/agente_planes.sql`. Entra sola al abrir la app, con aviso y «Deshacer»; si la persona cambió el plan, manda lo suyo |
| Recordar cómo le gusta su horario | `mis_preferencias` | ⏳ escrita y oculta (`pendiente`) hasta aplicar `supabase/agente_preferencias.sql`; solo del conector, no cambia el armador de la app |
| Borrar un plan | — | 🚫 destructivo; se hace en la app |
| Inscribir ramos | — | 🚫 es en el portal de la universidad |
| Armar a mano (U sin oferta publicada) | — | ⏳ solo en la app |
| Opiniones y dificultad de un ramo o profe | `ver_opiniones`, `buscar_profesor` | ✅ lectura, las mismas de «Ramos y profes» (`supabase/agente_opiniones.sql`) |
| Planifica tu carrera (varios semestres) | `ver_malla`, `revisar_requisitos` | 🟡 la proyección completa vive en la app |

## Social, perfil y cuenta

| Acción en la app | Herramienta | Estado |
|---|---|---|
| Amigos y grupos (ver, invitar, aceptar) | — | 🚫 involucra a otras personas: un agente no manda solicitudes a nombre de nadie |
| Calificar profesores, encuestas, reportar | — | 🚫 se publica para otros; tiene que escribirlo la persona |
| Apoyo y anuncios de profes | — | 🚫 comercial; no lo empuja un agente |
| Ajustes (tema, avisos, privacidad) | — | 🚫 preferencias del dispositivo; bajo valor y riesgo de sorpresa |
| Correo, contraseña, MFA, borrar cuenta | — | 🚫 `PROHIBIDO` |
| Conectar o desconectar agentes | — | 🚫 se hace en Ajustes; un agente no se autoriza a sí mismo |
| Canvas (cursos, evaluaciones, notas, programa, avisos) | `canvas_cursos`, `canvas_evaluaciones`, `canvas_notas`, `canvas_programa`, `canvas_avisos` | ✅ lectura con el token que la persona conecta para su agente (UC, UAndes, UDD); aparecen cuando Pages tiene `CANVAS_TOKEN_KEY` |

## Avisos del agente

`dejar_aviso` deja una frase corta que sale en Inicio de la app, donde antes
estaba la tarjeta «Hoy» (#1404). Las reglas viven en la base
(`supabase/agente_avisos.sql`) para que ningún cliente se las salte:

- 5 avisos nuevos por persona y por día (hora de Chile), sumando todos sus agentes.
- 8 vivos a la vez como máximo; el mismo texto vivo no se repite.
- Vencen solos: por defecto pasado mañana, máximo 14 días.
- Sin enlaces (lo valida el conector): un aviso dice dónde mirar, no lleva a otro sitio.
- Se borran con la cuenta y al desvincular el agente que los dejó.
