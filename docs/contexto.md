# Contexto de GradeHub: lee solo el tema necesario

Las reglas de trabajo viven en [AGENTS.md](../AGENTS.md). El estado actual de
ramas, PRs y trabajo local se consulta con `bash bin/estado.sh`; no se deduce de
una lista histórica de pendientes. No hace falta leer todos estos documentos.

| Tu tarea toca… | Lee |
|---|---|
| Supabase, Auth, RLS o seguridad | [Seguridad](contexto/seguridad.md) |
| Pendientes registrados o un reporte de usuario | [Cola y reportes](contexto/cola.md) |
| Decisiones de producto | [Producto](contexto/producto.md) |
| Clases, campañas, cobros o recomendación | [Marketplace](contexto/marketplace.md) |
| Una regla del programa que el motor no calcula | [Reglas del motor](contexto/reglas-motor.md) |
| Por qué se hizo algo o qué PR lo incorporó | [Antecedentes](contexto/historial.md) |

Guías de un tema puntual, fuera de `contexto/`:

| Tu tarea toca… | Lee |
|---|---|
| Herramientas del agente (MCP) | [Cobertura MCP](mcp-cobertura.md) |
| Canvas | [En la web](canvas-web-actual.md), [en iOS](canvas-ios-actual.md) |
| Horarios y bloques | [Bloques por universidad](bloques-horarios.md), [portales](horarios-portales.md), [BuscaCursos UC](buscacursos-uc.md) |
| Mallas, carreras o pautas de una universidad | `docs/mallas-<universidad>.md` y [fuentes públicas](fuentes-publicas.md) |
| Examen que reemplaza la nota (UDD) o PPA (UAI) | [Sustitución](examen-sustitucion-udd.md), [examen manual](udd-examen-manual.md), [exclusiones del PPA](uai-ppa-exclusiones.md) |
| Calificación de ramos | [Calificar ramos](calificar-ramos.md) |
| Estimar el cierre de un ramo | [Pronóstico de ramo](pronostico-ramo.md) |
| Programas PDF que envían estudiantes | [Programas enviados](seguridad/programas-enviados.md) |
| Diseño editorial | [Diseño editorial](diseno-editorial.md) |
| Publicar en App Store | [Checklist](app-store/checklist.md) |
| Correos de Supabase Auth | [Plantillas](../supabase/plantillas-correo.md) |

`planes/`, `modelos/`, `revisiones/`, `reportes/`, `investigacion/` y los
archivos con fecha en el nombre son registros: explican por qué se hizo algo,
no son tareas ni describen necesariamente el código de hoy.

Los textos de `contexto/` no certifican el estado de producción.
En especial, las cifras de usuarios, cobertura y reportes, los pendientes de
seguridad y las reglas antiguas de anuncios deben verificarse antes de usarlos.
Una decisión registrada no equivale a una tarea nueva ni autoriza cambiar datos.

Para localizar un párrafo sin cargar el documento entero:

```bash
npm run buscar -- "campañas" --docs
npm run buscar -- --archivo docs/contexto/marketplace.md --desde 1 --lineas 30
```
