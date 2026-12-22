---
name: revisar-pr
description: Revisar una PR de GradeHub contra las reglas de AGENTS.md antes de mergearla, y cerrar lo que queda después del merge (SQL, ios↔main, avisos de feedback).
---

# Revisar una PR

Úsala para revisar la PR de otra persona o de otro agente, o la tuya antes de
pedir merge. Recuerda que `main` publica en gradehub.cl apenas se mergea.

## 1. Contexto

- Lee el título, la descripción, la rama base (`main` = web, `ios` = app) y el
  diff completo. Con `gh`: `gh api repos/<owner>/<repo>/pulls/<n>/files`.
- Mira el estado de los checks. Con tests rojos no se mergea, y tampoco se
  "arregla" el test para que pase.
- Revisa si hay otra PR abierta que toque los mismos archivos.

## 2. Reglas que no se rompen (AGENTS.md)

Marca cada punto que la PR toque:

- **Datos:** no renombra, borra ni reinterpreta campos de `gradehub_v1` ni de
  Supabase sin migración compatible. Si toca auth, onboarding, carga de ramos,
  notas, sync o recuperación, la PR explica el riesgo para cuentas existentes.
- **Un solo motor:** nada de `if(tenant===…)`; las reglas van en
  `GH_REGLAS_NOTA_POR_TENANT` o el preset. Si cambia `ramoAvg`, `gpa`,
  `calculateFinalGrade` o compuertas, trae casos concretos con topes.
- **Nota necesaria:** nunca puede mostrar menos de lo real (redondea hacia arriba).
- **Programas:** ponderaciones sacadas del programa oficial; lo que falta se
  marca. El consenso estudiantil se nombra como tal.
- **Fuentes:** edita `src/`, no los nueve JS generados. Fuente nueva registrada
  en `src/orden.json`.
- **Web y app:** lo nuevo va a las dos por igual (Martín, 2026-12-22). Detrás de
  `enAppNativa()` o `html.app-nativa` queda solo lo que depende del teléfono.
- **UI:** HIG citadas en la PR, 44×44 pt, contraste 4,5:1 claro y oscuro,
  `prefers-reduced-motion`, `--font-ui`, `tabular-nums`, sin `!important`.
  Semáforo solo aprobado / al borde / reprobado. Vocabulario de cada U
  (`tests/vocabulario.test.js`).
- **Seguridad:** nada de `sb_secret_*` en cliente. Tabla nueva con RLS y FK a
  `auth.users ON DELETE CASCADE`. SQL reaplicable.
- **Forma:** un PR, una cosa. No toca `CACHE_NAME`. Tests con datos sintéticos y
  búsquedas por nombre. La PR dice cómo se verificó. Capturas en la rama
  `evidencias`, no en `docs/`. Un archivo nuevo que se publica está en
  `archivos_app` de `deploy.yml`.

## 3. Veredicto

- Si encuentras problemas, explícalos con archivo y línea, y qué cambiarías.
  Un comentario en GitHub se publica con el nombre de quien lo envía: termina
  con una línea que diga que lo generó un agente.
- Mergea solo si una persona del equipo lo autorizó, los checks están verdes y
  no queda nada abierto.

## 4. Después del merge

- **SQL:** si la PR trae `supabase/*.sql` sin aplicar, usa la skill
  `aplicar-sql-produccion`.
- **ios ↔ main:** lo que entra a `main` y la app también necesita, llega a `ios`
  con una PR gemela que nombra la original («(de #N)»); lo de la app que Android
  necesita tiene que llegar a `main`, porque Android carga gradehub.cl. Si no va,
  anótalo en `docs/divergencia-ignorar.txt`. `node bin/divergencia.js` dice qué
  falta (ver [colaboración](../../../docs/guia/colaboracion.md#main--ios-que-no-se-pierdan-arreglos)).
- **Feedback:** si la PR dice `Feedback: <id>`, cuando ya esté publicado avisa a
  esa persona con `admin.resolver_feedback` (ver
  [colaboración](../../../docs/guia/colaboracion.md#comentarios-de-usuarios-del-arreglo-al-aviso)).
- **Issues:** marca la casilla del issue con el número de la PR.
