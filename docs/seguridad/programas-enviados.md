# Programas PDF: revisión de acceso y borrado

Reabierta el 12 de noviembre de 2026 por la incorporación de documentos privados.
Pruebas con cuentas, archivos y notas sintéticas.

> Actualizado el 2026-12-22. El envío ya funciona en producción: el 10-12-2026
> había PDFs reales en la cola (#1669). La lectura con IA la dispara quien sube el
> archivo, no un admin (#1669 y #1845).

## Datos y acceso

- Bucket `programas` privado, exclusivamente `application/pdf`, hasta 10 MiB.
  La ruta es `<auth.uid()>/<uuid>.pdf`; no contiene carrera, sigla ni nombre.
- La selección, el encabezado `%PDF-`, tamaño, páginas y presencia de texto se
  revisan en el dispositivo con el mismo pdf.js de la ficha académica. Un escaneo
  se acepta con aviso. No se extraen ni envían líneas como telemetría.
- El PDF completo puede contener datos personales impresos por la universidad.
  Solo el dueño y administradores con MFA pueden descargarlo. Subirlo no
  escribe presets ni el consenso.
- `programas_enviados` tiene RLS y FK a `auth.users ON DELETE CASCADE`. El dueño
  consulta solo sus filas; no hay INSERT/UPDATE/DELETE directo para estudiantes.
  La RPC fija al usuario desde `auth.uid()`, nunca desde parámetros del cliente.
- Admin consulta la cola por RPC con `aal2`, sin nombres ni correos del remitente.
  La descarga usa un enlace firmado por 60 segundos; no se guarda ese enlace.
  Como todo enlace firmado, quien lo reciba puede usarlo hasta que venza.
- `ramo_id` es una asociación privada con la ficha, para que corregir la sigla o
  el nombre antes de mandar el archivo no haga desaparecer el estado del envío.
- La RPC limita cinco envíos por mes de Chile (antes cinco al día; Lucas,
  07-12-2026). `estado_programa_curso` responde `publicado` si el ramo tiene
  programa en `pautas_catalogo_registro` y `sugerencia` si otro estudiante
  reportó ponderaciones de esa sigla en los últimos dos años: en ambos casos
  no se pide el PDF. Storage limita también cargas
  incompletas y usa el mismo bloqueo por persona. El duplicado se consulta antes
  de subir; si hay una carrera entre dos envíos, el cliente elimina su copia por
  Storage API antes de confirmar «Ya lo tenemos, gracias». El SHA y los metadatos
  enviados por el cliente no certifican que el contenido sea oficial: se revisa.

## Borrado de cuenta

1. Si no hay archivos, se conserva `eliminar_mi_cuenta()` como antes.
2. Si hay archivos (también cargas incompletas), el cliente llama al servidor
   `/cuenta-programas` con su JWT. El servidor verifica la sesión con Auth;
   ignora cualquier identidad enviada en el cuerpo. No utiliza claves elevadas.
3. El servidor lista y elimina los archivos de la carpeta propia mediante
   **Storage API** en lotes. Borrar `storage.objects` por SQL dejaría el binario
   huérfano y no está permitido en este flujo.
4. Solo después de vaciar la carpeta invoca la RPC de borrado existente con la
   misma sesión. Un trigger en `auth.users` comprueba nuevamente que esté vacía,
   bajo el mismo bloqueo de las cargas, y falla si aparece otro archivo.
5. Si Storage falla, se conserva la cuenta, el estado local y las notas. Puede
   haberse eliminado parte de los PDFs antes del fallo; reintentar completa el
   proceso. No es una transacción atómica entre Storage y Auth.

El trigger también protege un cliente antiguo o una eliminación administrativa
que intente borrar Auth antes de los archivos. Un borrado administrativo debe
vaciar primero `programas/<user_id>/` por Storage API con autorización adecuada.
No se alteran aquí los otros archivos o servicios del borrado anterior.

## Instalación y compatibilidad

1. Verificar que ya estén `administradores.sql` y `eliminar_mi_cuenta.sql`.
2. Aplicar **solo** `supabase/programas_enviados.sql`, reaplicable, y refrescar la
   caché de esquema de PostgREST si el entorno lo necesita. No se modifica ni se
   reaplica `reporte_programa.sql`.
3. Desplegar cliente y `functions/cuenta-programas.js` juntos; la función se
   incluye expresamente en la lista cerrada de `.github/workflows/deploy.yml`.
   No requiere una nueva clave secreta.

Si llega el cliente antes del SQL, la ficha funciona y el envío muestra que aún
no está disponible antes de subir un archivo. El borrado sin esa RPC continúa
por el camino anterior. Si hay PDFs pero falta la función del servidor, el
borrado falla conservando la cuenta; no elimina Auth dejando archivos.
Reaplicar este SQL al final si se reinstalan bases que cambien permisos.

## Evidencia y límites

- `tests/programas-enviados-sql.test.js`: Postgres en memoria, reaplicación,
  dos dueños, administrador con/sin MFA, deduplicación, día de Chile, cuota,
  permisos, ruta propia, cascade y bloqueo de borrado con archivos.
- `tests/cuenta-programas-servidor.test.js`: limpieza por API antes de Auth,
  identidad verificada, fallos, ausencia de token en errores, CORS nativo y
  presencia de la función en el despliegue.
- `tests/programas-pdf.test.js`: validación, estados, reintentos, deduplicación,
  compatibilidad sin SQL y cuenta conservada si falla el borrado.
- `tests/programas-pdf.navegador.cjs`: HTML y funciones reales con pdf.js local,
  CSP de producción y servicios simulados; conserva notas y pauta existentes.

Al 12-11-2026 no se había ejecutado contra Storage de producción ni se había
probado el selector en la app iOS instalada: el simulador no estaba disponible
en esa sesión. No se reemplazó ninguna app ni
se usó una cuenta existente del simulador. Tampoco se añade recepción mediante
Share Extension desde Mail/Drive; el selector nativo de archivos sigue siendo
el punto de entrada.

## Extracción de ponderaciones

- La selección se bloquea al encontrar un programa para la universidad, sigla y
  período vigentes. Se usa el ramo completo solo si su coordinación está
  registrada, y la sección exacta cuando hay un programa por sección. El
  catálogo inicial incluye programas y secciones con evidencia explícita.
  Un ramo sin sigla usa una clave propia del envío: su lectura queda privada
  para quien lo subió.
- La función envía el PDF al proveedor configurado solo si la persona lo autorizó
  al subirlo (`autoriza_ia`): en iPhone con un interruptor que se recuerda, y en la
  web y Android al tocar «Subir programa» con el aviso a la vista. Sin ese permiso responde `sin_autorizacion` y las
  ponderaciones se escriben a mano. Solo el dueño que autorizó o un Admin con MFA
  pueden pedir la lectura (`programa_ia_puede_leer`).
- Nadie del equipo revisa el PDF antes de la lectura. En Admin → Programas se ve
  en qué quedó cada una y se puede descargar el archivo o ver la lectura.
- Una reserva en Postgres cubre la universidad, sigla, período y sección
  canónica. El índice único y el bloqueo por ramo se aplican también cuando dos
  envíos llegaron antes de saber si el ramo era coordinado. El cupo mensual
  limita llamadas al proveedor en horario de Chile. Un corte tras la reserva
  pagada se deriva a revisión manual, porque la API puede haber alcanzado a
  facturarlo.
- La función devuelve el resultado académico y los estados de la extracción. A la API se manda el PDF académico con un nombre
  genérico y sin datos del perfil. Tanto la descarga como las RPC de reserva
  usan la sesión de quien pide la lectura, sin una clave elevada de Supabase.
- La propuesta se muestra a su dueño, que la revisa en la ficha del ramo, y a
  Admin. La app ya no tiene cómo compartirla: `programa_ia_publicar` y `p_local`
  siguen en el SQL sin uso. Si se elimina la cuenta queda la constancia del
  intento. El PDF y el resultado privado se borran junto con
  el envío. El resultado es una sugerencia editable que requiere guardar desde
  el editor habitual.
- Instalar `supabase/programas_enviados.sql` de esta versión y después
  `supabase/programas_ia.sql`. La ruta nueva es `/programa-sugerir`.
  Con la API externa desactivada, el envío funciona y las ponderaciones se
  escriben a mano.
- `privacidad.html` nombra a Anthropic como quien procesa los PDFs. Antes de
  cambiar de proveedor, documentar ahí cuál será, su tratamiento y su retención.
  En Cloudflare Pages definir `PROGRAMAS_IA_PROVEEDOR` (`anthropic` u `openai`),
  `PROGRAMAS_IA_MODELO` (con PDF y salida estructurada; `claude-haiku-5-5`),
  opcionalmente `PROGRAMAS_IA_MODELO_RESPALDO` (`claude-sonnet-5-5`),
  `PROGRAMAS_IA_CUPO_MENSUAL` y el secreto `PROGRAMAS_IA_CLAVE`. El cupo cuenta
  programas, no dólares: cada reserva hace una lectura con el modelo principal
  y, solo si los pesos no suman 100, la confianza es menor a 0,8, hay una regla
  fuera del motor o la lectura falla, una segunda con el de respaldo (nunca más
  de dos llamadas). La función admite hasta 20 páginas por consulta y pide un
  máximo de 16000 tokens de salida, porque los modelos actuales razonan antes
  de responder. Criterio e instrucción medidos el 04-12-2026 con 20 programas
  reales: Haiku ~US$0,0035 y Sonnet ~US$0,05 por programa.
- Protección de gasto (07-12-2026): una lectura por ramo y sección, dentro de los
  cinco envíos al mes por persona y del cupo mensual; las páginas las declara
  el teléfono, así que tras
  reservar la función mide el PDF con `count_tokens` de Anthropic (gratis) y,
  si pasa de 80.000 tokens o no se pudo medir, no llama al modelo y deja la
  lectura en revisión manual. La key va en una workspace propia de la consola
  con límite de gasto mensual, crédito prepagado sin recarga automática y la
  variable marcada como secreta en Cloudflare.
