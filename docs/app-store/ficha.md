# Ficha de la App Store — BORRADOR

> **BORRADOR para revisión (Claude / Lucas).** Nada de esto está cargado en App
> Store Connect. Textos en español de Chile, basados solo en lo que la app hace
> hoy según el código (`src/`, `ios/`) y el `README.md`. Los límites de
> caracteres se contaron con espacios.

App en App Store Connect: Apple ID **6834207639** · bundle `cl.gradehub.app` ·
idioma principal sugerido: **Español (México)** es el único español
latinoamericano que ofrece App Store Connect; usar ese, con textos chilenos.

## Nombre (≤30)

`GradeHub: Notas y Promedios` (27) — decisión de Lucas para la 1.0.1 (9-12-2026).

## Subtítulo (≤30)

`Tu semestre, más claro` (22) — el lema de la marca: es la firma de la web, la
tarjeta de links y las ferias. Las búsquedas van en el nombre y las palabras clave.

## Texto promocional (≤170)

Se cambia sin enviar versión nueva.

> Antes de la prueba, sabe qué nota necesitas. Tus ramos vienen con su programa
> y el promedio se calcula solo. Invita a tu grupo a revisar las ponderaciones.

(155)

## Descripción (≤4000)

```
GradeHub es la app para llevar tus notas de la universidad sin planillas. Anotas lo que te sacaste y la app te dice cómo va cada ramo, tu promedio y cuánto necesitas en lo que queda para aprobar.

TUS RAMOS, CON SU PROGRAMA
• Agrega tus ramos y GradeHub les carga el programa oficial cuando lo tiene: ponderaciones, controles, solemnes, exámenes y reglas de aprobación.
• Programas y mallas para cursos de la UC, la FEN de la Universidad de Chile, la UAI, la Universidad de los Andes y la UDD. Si tu ramo no está, lo armas a mano en un minuto.
• La fuente de verdad siempre es el programa oficial del curso: puedes revisar y ajustar tus ponderaciones cuando quieras.

PROMEDIO Y "CUÁNTO NECESITO"
• Promedio ponderado de cada ramo y del semestre, calculado al instante.
• La nota que necesitas en las evaluaciones que quedan para llegar a tu meta.
• Simulador: prueba escenarios ("¿y si me saco un 4,5 en el examen?") sin tocar tus notas reales.

AGENDA
• Tus próximas evaluaciones ordenadas por fecha y por cuánto pesan.
• Suscribe tus evaluaciones a Google Calendar, Apple Calendar u Outlook: se agregan una vez y se actualizan solas.
• Importa fechas desde un archivo .ics y revisa cada una antes de guardarla.
• Saca una foto de tu horario y GradeHub reconoce las siglas de tus ramos (el reconocimiento corre en tu teléfono).

EN TU IPHONE
• Widgets para la pantalla de inicio y de bloqueo: Próxima evaluación, Próxima clase, Promedio general (con el rango del semestre y el ramo que más te exige), Pendientes y Hoy en la u, varios también en tamaño grande para iPad.
• Avisos antes de una evaluación con hora y una Actividad en Vivo que te acompaña las horas previas (opcionales).

ESTADÍSTICAS
• Cómo vas en el semestre, tu avance y lo que más te exige.
• Historial de semestres anteriores.
• Compárate de forma anónima con quienes cursan el mismo ramo: solo ves un porcentaje y únicamente cuando hay al menos diez compañeros además de ti.

TUS DATOS
• Funciona sin conexión: tus notas se guardan en tu teléfono.
• Con una cuenta, se sincronizan entre tu iPhone y gradehub.cl.
• No vendemos tus datos ni se los pasamos a tu universidad. Puedes borrar tu cuenta desde Ajustes cuando quieras.

GradeHub es gratis. Puede mostrar clases particulares de tus ramos, siempre marcadas como publicidad.

GradeHub es un proyecto independiente, sin relación con ninguna universidad.
```

(≈2.380 caracteres; holgura de sobra.)

## Palabras clave (≤100, separadas por coma, sin espacios)

App Store Chile indexa dos localizaciones: Español (México), la principal, e
Inglés (Reino Unido), la secundaria. Son dos campos de 100 caracteres que no se
combinan entre sí. No repetir palabras del nombre ni del subtítulo (GradeHub,
notas, promedios, semestre, claro): Apple ya las cuenta.

Español (México):

```
calculadora,calcular,ponderado,universidad,ramos,examen,aprobar,necesito,prueba,malla,UC,uchile,FEN
```

(99)

Inglés (Reino Unido), para más términos de búsqueda:

```
gpa,grade,calculator,grades,average,college,university,exam,interrogacion,certamen,control,promediar
```

(100)

Antes de fijarlas, mirar la popularidad de cada término en Apple Ads (pestaña
de keywords) y reemplazar las que no tengan búsquedas. Revisar que los nombres
de universidades (UC, uchile, FEN) no choquen con las reglas de marcas de Apple.
Fuente del criterio: research de marketing del 13-12-2026
(https://claude.ai/artifact/5Xbdmdpsq9s66ASByCYaao).

## Categoría

- Principal: **Educación**
- Secundaria (opcional): **Productividad**

## URLs

- Soporte: `https://gradehub.cl/preguntas.html` (preguntas frecuentes; el
  correo de contacto `gradehub.app@gmail.com` está en `privacidad.html` y
  `terminos.html`). Si Apple pide una página con contacto visible arriba, usar
  `https://gradehub.cl/terminos.html` o agregar el correo a `preguntas.html`.
- Marketing: `https://gradehub.cl`
- Política de privacidad: `https://gradehub.cl/privacidad.html` (ver `privacidad.md`).

## Derechos de autor

`2026 GradeHub SpA`

## Notas para el revisor (App Review Information → Notes) — borrador

Acordado con Lucas el 2026-11-17: **no se esconde nada al revisor**. Las
campañas de los profesores se compran solo en la web; en la app no hay compras
ni enlaces de pago (#1161). Si Apple rechaza algo, se corrige en una versión
nueva, nunca con un interruptor remoto. La frase sobre los anuncios es la
acordada y no se cambia sin Lucas.

Se carga **en inglés** (lo leen revisores de todo el mundo). Abajo va la misma
nota en español, de referencia. Completar `[CUENTA DEMO]` solo en App Store
Connect (Sign-In Information), nunca en el repo; el plan de la cuenta está en
`cuenta-demo.md` (carga y segunda cuenta de borrado).

```
GradeHub helps university students in Chile track their grades: each course follows its official grading scheme, and the app shows the course average, the semester average and the grade needed in the remaining evaluations to pass.

Demo account: [CUENTA DEMO] (email and password, synthetic data only). It has courses with grades and upcoming evaluations so you can see Agenda, Statistics and the widgets with content.

Sign in: email, Sign in with Apple or Google.

Ads: the app shows ads for private tutoring classes, always labeled "Publicidad · Clase particular" (Spanish for "Ad · Private class"). Which ad appears on the Home screen is decided on the device, comparing each campaign's audience with the student's courses and grades; grades are not sent to our servers for this. Students can turn it off in Settings → Datos y cuenta → "Usar mis notas para elegir anuncios"; then no recommendations appear on Home. Ads for private tutoring classes are managed by GradeHub directly with the tutors; the app has no purchases and no payment links. Contacting a tutor opens outside the app (WhatsApp, Instagram or a web link), and the class price shown is what the tutor charges the student for an in-person or one-to-one class.

Tutor accounts: tutors approved by our team see their ads and reach numbers in the "Clases" tab and can pause them. They cannot create, renew or pay for campaigns in the app.

User-generated content: every ad, tutor profile and professor rating has "Denunciar o bloquear" (report or block). Blocked authors are managed in Settings → Datos y cuenta. Reports are reviewed by our team.

Suggested review path (the interface is in Spanish):
1. Sign in with the main demo email/password provided in Sign-In Information. On Inicio, open Dinámica (FIS1514). Tap the existing I1 grade, change it to 4,2 and finish editing; return it to 4,1 afterward. Open Simular, set the pending Examen to 5,0. Close with Cerrar without saving hypothetical grades as real. Introducción a la Programación shows a course rule capping the final grade.
2. Open Agenda for the upcoming evaluations (Tarea 3 of Introducción a la Programación and the Cálculo II Examen). In Ajustes → Calendario → Avisos antes de tus evaluaciones, enable local alerts and allow notifications. The schedule is refreshed before submission. Live Activity starts within six hours of a timed evaluation; to test immediately, set the Cálculo II Examen to today, 30 minutes ahead, then restore its original date (30 Nov). The system controls notification and Live Activity presentation.
3. Open the app once, then long-press the iOS Home Screen → Edit → Add Widget → GradeHub. Add Próxima evaluación or Próxima clase. These use the demo schedule and do not require any external calendar account.
4. To review Sign in with Apple, sign out and tap Continuar con Apple using your own review Apple ID. This is a separate account from the email demo; do not expect to see the demo's courses there. Sign out and return to the supplied demo account afterward.
5. Open a tutor ad/profile from Apoyo and tap Denunciar o bloquear. You can inspect the reasons and cancel. If submitting a test report, use Otro motivo and write “App Review — synthetic test”; do not contact a real tutor to test the app. Blocked authors can be unblocked in Ajustes → Datos y cuenta.
6. To test deletion, sign out and use the SECOND disposable account supplied separately in Sign-In Information. Go to Ajustes → Datos y cuenta → Eliminar mi cuenta and confirm. Do not delete the main demo account. Apple accounts require confirmation with Apple and token revocation before deletion; the disposable email account tests the standard deletion path.

Not affiliated with any university.
```

Referencia en español:

```
GradeHub ayuda a estudiantes universitarios de Chile a llevar sus notas: cada ramo sigue su programa oficial y la app muestra el promedio del ramo, el del semestre y la nota que se necesita en lo que queda para aprobar.

Cuenta demo: [CUENTA DEMO] (correo y contraseña, solo datos ficticios). Tiene ramos con notas y evaluaciones próximas para ver la Agenda, Estadísticas y los widgets con contenido.

Acceso: correo, Entrar con Apple o Google.

Anuncios: la app muestra anuncios de clases particulares, siempre marcados «Publicidad · Clase particular». Qué anuncio aparece en Inicio se decide en el dispositivo, comparando el público de cada campaña con los ramos y notas del estudiante; las notas no se envían a nuestros servidores para eso. Se puede apagar en Ajustes → Datos y cuenta → «Usar mis notas para elegir anuncios»; apagado, no aparecen recomendaciones en Inicio. Los anuncios de clases particulares los gestiona GradeHub directamente con los profesores; la app no tiene compras ni enlaces de pago. El contacto con el profesor se abre fuera de la app (WhatsApp, Instagram o un enlace web), y el precio que se ve es lo que el profesor le cobra al estudiante por una clase presencial o individual.

Cuentas de profesor: los profesores aprobados por nuestro equipo ven sus anuncios y su alcance en la pestaña «Clases» y pueden pausarlos. No pueden crear, renovar ni pagar campañas en la app.

Contenido de usuarios: cada anuncio, perfil de profesor y calificación de profesor tiene «Denunciar o bloquear». Los autores bloqueados se administran en Ajustes → Datos y cuenta. Nuestro equipo revisa las denuncias.

Recorrido sugerido (la interfaz está en español):
1. Entrar con la cuenta demo principal. Inicio → Dinámica (FIS1514): cambiar I1 a 4,2 y devolverla a 4,1. Simular con Examen 5,0; Cerrar sin guardar las hipotéticas como reales. Introducción a la Programación muestra una regla del curso que topa la nota final.
2. Agenda muestra lo próximo (Tarea 3 de Introducción a la Programación y el Examen de Cálculo II). Ajustes → Calendario → Avisos antes de tus evaluaciones: activar y permitir. La Actividad en Vivo parte dentro de las seis horas previas; para probarla ahora, mover el Examen de Cálculo II a dentro de 30 minutos y luego devolverlo a su fecha (30 nov). iOS decide la presentación de avisos y actividades.
3. Abrir la app una vez y agregar Próxima evaluación o Próxima clase desde Editar → Agregar widget de la pantalla de inicio de iOS. No requiere un calendario externo.
4. Cerrar sesión y usar Continuar con Apple con el Apple ID del revisor. Es otra cuenta: no lleva los ramos de la demo de correo. Después volver a entrar con las credenciales demo.
5. En Apoyo, abrir un anuncio/perfil y Denunciar o bloquear. Se puede revisar y cancelar; si se envía una denuncia de prueba, elegir Otro motivo y escribir «App Review — synthetic test». No contactar a un profesor real para probar. Los bloqueos se deshacen en Ajustes → Datos y cuenta.
6. Para borrar, cerrar sesión y entrar con la SEGUNDA cuenta desechable entregada aparte en App Store Connect. Ajustes → Datos y cuenta → Eliminar mi cuenta y confirmar. Conservar la principal. La cuenta desechable de correo prueba el borrado común; Apple exige además su confirmación y revocación.

Sin relación con ninguna universidad.
```

### Build 1.0 (17): lleva la versión B, Amigos y dos funciones nuevas

El build de lanzamiento (el 17, que reemplaza al 14 del 5-dic) incluye la versión B (#1166, por decisión de
Martín del 29-nov): **en iPhone, Inicio no recomienda clases y el interruptor
«Usar mis notas para elegir anuncios» no aparece**. La frase «Ads» de arriba
describe lo contrario, así que con este build hay que reemplazarla por la de
abajo antes de enviar. Si se decide enviar con los anuncios elegidos por notas,
se revierte `aad43205` en `ios`, se rearma el build y vale la frase de arriba.

Reemplazo del párrafo «Ads» y dos párrafos que se agregan después de «Sign in»:

```
Ads: the app shows ads for private tutoring classes, always labeled "Publicidad · Clase particular" (Spanish for "Ad · Private class"). In this version they appear only in the "Apoyo" tab, a catalog the student opens and searches; it is the same for every student of that university. Grades are not used to choose ads and no classes are recommended on the Home screen. Ads are managed by GradeHub directly with the tutors; the app has no purchases and no payment links. Contacting a tutor opens outside the app (WhatsApp, Instagram or a web link), and the class price shown is what the tutor charges the student for an in-person or one-to-one class.

Syllabus upload: on a course screen, "Subir programa (PDF)" lets a signed-in student send the official course syllabus as a PDF so our team can check the grading scheme. The file is stored privately, reviewed by our team and never shown to other users. It does not contain the student's grades.

Control Center (iOS 18 or later): the "Calculadora de notas" control opens the grade calculator inside the app.

Friends ("Amigos" tab): students of the same university can add each other by username or invite link, see each other's class schedule and share a calendar in groups. Sharing course averages with friends is optional and reciprocal: only students who share their own averages see their friends'. There is no chat or messaging. Every friend profile has "Denunciar" (report) and "Bloquear" (block); usernames and group names are filtered for offensive words. The main demo account has a username, one friend and one group with synthetic data.
```

En español, de referencia:

```
Anuncios: la app muestra anuncios de clases particulares, siempre marcados «Publicidad · Clase particular». En esta versión aparecen solo en la pestaña «Apoyo», un catálogo que la persona abre y busca; es el mismo para todos los estudiantes de esa universidad. Las notas no se usan para elegir anuncios y no se recomiendan clases en Inicio. Los anuncios los gestiona GradeHub directamente con los profesores; la app no tiene compras ni enlaces de pago. El contacto con el profesor se abre fuera de la app (WhatsApp, Instagram o un enlace web), y el precio que se ve es lo que el profesor le cobra al estudiante por una clase presencial o individual.

Programa del ramo: en la ficha de un ramo, «Subir programa (PDF)» permite a un estudiante con sesión enviar el programa oficial en PDF para que el equipo revise sus ponderaciones. El archivo queda guardado en privado, lo revisa el equipo y no se muestra a otras personas. No contiene las notas del estudiante.

Centro de control (iOS 18 o posterior): el control «Calculadora de notas» abre la calculadora dentro de la app.

Amigos (pestaña «Amigos»): estudiantes de la misma universidad se agregan por username o link de invitación, ven el horario del otro y comparten un calendario en grupos. Compartir los promedios con los amigos es opcional y recíproco: solo ve los de sus amigos quien comparte los suyos. No hay chat ni mensajes. Cada perfil tiene «Denunciar» y «Bloquear»; los usernames y nombres de grupo se filtran contra groserías. La cuenta demo principal tiene username, un amigo y un grupo con datos sintéticos.
```

Antes de pegar el párrafo de Amigos, comprobar que la cuenta demo de verdad
tiene el amigo y el grupo (checklist, sección 0, paso 3), y cambiar en el paso 2
del recorrido la fecha «30 Nov» por la fecha nueva del Examen de Cálculo II.

Antes de cargarla, verificar en el build que se envía: que estén #1161
(sin compras en la app) y #1163 (interruptor de anuncios por notas), y que
cada ruta nombrada exista con ese texto en la app.

## Pendiente de revisar

- [ ] Que cada función nombrada siga visible en la versión iOS 1.0 (widgets,
      Actividad en Vivo, foto del horario, suscripción de calendario).
- [x] Capturas: listas en los archivos del proyecto, `app-store/capturas-6.9/`
      (1320×2868) y `app-store/capturas-6.3/` (1206×2622). Al 7-dic App Store
      Connect pide como mínimo la de iPhone con Dynamic Island mediana
      (1206×2622 o 1179×2556); se suben las dos.
- [ ] Si #1112 (Entrar con Apple) entra antes, mencionarlo en "Tus datos".
