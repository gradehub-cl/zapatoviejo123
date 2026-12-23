# GradeHub

GradeHub es una aplicación web, con versión para iPhone y Android, para que estudiantes universitarios organicen sus evaluaciones, entiendan cómo va su semestre y sepan qué nota necesitan antes de la próxima prueba.

[Abrir GradeHub](https://gradehub.cl)

## Qué puedes hacer

- Guardar ramos, evaluaciones, ponderaciones, fechas y notas.
- Calcular promedios ponderados y la nota necesaria para alcanzar una meta.
- Priorizar evaluaciones próximas desde la Agenda.
- Simular escenarios sin alterar las notas reales.
- Revisar estadísticas e historial de semestres.
- Usar la app desde el navegador o instalarla como PWA.
- Mantener los datos en el dispositivo y, con una cuenta, sincronizarlos entre sesiones.

GradeHub está pensado para estudiantes en Chile. Se puede elegir cualquiera de las universidades e institutos de `TENANTS` (`src/data/`). Hay pautas sacadas de programas oficiales para la Universidad de Chile (FEN), la UC, la UAI, la UAndes, la UDD y la UACh, y mallas de varias más; todo ramo se puede crear y configurar a mano.

> La fuente de verdad siempre es el programa oficial del curso. GradeHub calcula a partir de la pauta que tenga cargada cada estudiante.

## Ejecutar el proyecto localmente

La aplicación usa HTML, CSS y JavaScript sin framework. Las fuentes por tema de
`src/` se concatenan sin transformarlas para generar los doce scripts de raíz: siete que carga
`index.html` y cinco que se piden solo cuando hacen falta.
Necesitas Node.js 22 o superior.

```bash
git clone https://github.com/gradehub-cl/zapatoviejo123.git GradeHub
cd GradeHub
npm ci                 # también genera los scripts de la app
python3 -m http.server 8080
```

Luego abre [http://localhost:8080](http://localhost:8080).

Después de editar, corre `npm run build`, o mantén `npm run js:watch` en otra
terminal para actualizar los scripts al guardar. Para buscar sin leer archivos
grandes y ejecutar las comprobaciones:

```bash
npm run buscar -- renderAlumnosProfesor
npm run buscar -- --ver htmlAnillo
npm run buscar -- admin_reportes --tipo sql
npm test -- --resumen   # suite completa; salida detallada en .cache/tests.log
```

La interfaz básica puede probarse localmente sin configurar Supabase. No uses datos personales, correos reales ni notas reales durante el desarrollo. Si el navegador muestra una versión anterior, abre el proyecto en otro puerto para evitar la caché del service worker.

## Cómo está organizado

| Ruta | Responsabilidad |
| --- | --- |
| `index.html` | Estructura principal, carga de scripts y metadatos de la PWA. |
| `data.js` (generado desde `src/data/`) | Catálogos académicos, pautas, temas y configuración compartida. |
| `engine.js` (generado desde `src/engine/`) | Cálculos académicos puros y reglas de aprobación. |
| `app.js` (generado desde `src/app/`) | Estado, navegación, editor y adaptadores de cálculo. |
| `app-session.js` (generado desde `src/app-session/`) | Autenticación, recuperación, persistencia local y sincronización con Supabase. |
| `marketplace.js` (generado desde `src/marketplace/`) | Catálogo de clases y anuncios, reglas locales de público, cotización y recomendación en Inicio. |
| `render-main.js` (generado desde `src/render-main/`) | Render de Inicio, ficha del ramo y Estadísticas. |
| `render-agenda.js` (generado desde `src/render-agenda/`) | Presentación y priorización de la Agenda. |
| `profesor.js`, `wrapped.js` y `plan-carrera.js` (generados desde `src/profesor/`, `src/wrapped/` y `src/plan-carrera/`) | Paneles de profesores y administración, Wrapped y «Planifica tu carrera»; se bajan al abrirlos. |
| `lector-horario.js` (generado desde `src/lector-horario/`) | Lee fotos, PDF y calendarios del horario; se baja al abrir «Sube tu horario». |
| `hojas.js` (generado desde `src/hojas/`) | Hojas que se abren con un toque: subir el programa y calificar un ramo o un profe; se baja después de abrir la app. |
| `herramientas.js` (generado desde `src/app/ajustes.js`, `simulador-ramo.js`, `notas-desde-excel.js` y `fen-docencia.js`) | Ajustes, simulador, notas desde Excel y FEN; se baja después de abrir la app. |
| `styles.css` | Sistema visual y adaptación para móvil y escritorio. |
| `sw.js` | Funcionamiento offline y estrategia de caché. |
| `tests/` | Pruebas de cálculos, datos, seguridad e interfaz. |
| `supabase/` | SQL versionado para funciones, políticas y servicios de datos. |
| `functions/` | Funciones de Cloudflare Pages: MCP, calendarios, Canvas y proxies. |
| `ios/`, `android/` | Apps nativas con Capacitor. |
| `.github/workflows/` | Comprobaciones automáticas y publicación en Cloudflare Pages. |

El orden de carga de los scripts clásicos importa: `data.js` → `engine.js` → `app.js` → `app-session.js` → `marketplace.js` → `render-main.js` → `render-agenda.js`.

Edita las fuentes, nunca los generados. El manifiesto, el buscador y los pasos
para adaptar una rama anterior están en [Fuentes JS](docs/guia/fuentes-js.md).

## Contribuir

GradeHub está en producción y `main` se publica automáticamente. Antes de cambiar código:

1. Lee [`AGENTS.md`](AGENTS.md), que contiene las reglas vigentes del proyecto.
2. Ejecuta `bash bin/estado.sh` para revisar rama, estado del repositorio y pruebas.
3. Crea una rama dedicada y limita cada pull request a un solo problema.
4. No inventes ramos, créditos, fechas ni ponderaciones. Los datos académicos deben venir de una fuente oficial verificable.
5. Usa datos sintéticos en pruebas y no incluyas secretos ni información de estudiantes.
6. Ejecuta `npm test` y comprueba su código de salida antes de abrir el pull request.

Los cambios en cálculos, persistencia o estructura de datos existentes necesitan especial cuidado para no alterar semestres ya guardados. Describe en el pull request el problema que resuelve el cambio, el riesgo para datos existentes y cómo lo verificaste.

## Privacidad y seguridad

No publiques credenciales, tokens, correos, notas ni exportaciones reales. Los reportes de vulnerabilidades no deben abrirse como issues públicos: sigue [`SECURITY.md`](SECURITY.md).

## Licencia

GradeHub es software propietario. Copyright © 2026 Martín Sotomayor y Lucas Irarrázaval, en partes iguales. Todos los derechos reservados — ver [`LICENSE`](LICENSE).

No se concede permiso para usar, copiar, modificar, redistribuir ni publicar este código, ni para extraer el catálogo de cursos y mallas, sin autorización previa y por escrito de ambos titulares. Que el repositorio sea consultable o bifurcable no constituye licencia. Para pedir autorización: gradehub.app@gmail.com
