# Ficha de la App Store

> **La app está publicada** (1.0 el 9-dic-2026; 1.0.3 el 18-dic). Lo que manda es
> lo cargado en App Store Connect, y no calza del todo con este archivo: al
> 22-dic la descripción pública dice «PAUTA» donde aquí dice «PROGRAMA» y trae una
> sección de Amigos que aquí falta. Antes de pegar algo de aquí, compáralo con la
> ficha pública. La **nota para el revisor** vigente es la de esta rama
> (#1611); la de `main` es más antigua.
>
> Textos en español de Chile, basados solo en lo que la app hace
> hoy según el código (`src/`, `ios/`) y el `README.md`. Los límites de
> caracteres se contaron con espacios.

App en App Store Connect: Apple ID **6834207639** · bundle `cl.gradehub.app` ·
idioma principal sugerido: **Español (México)** es el único español
latinoamericano que ofrece App Store Connect; usar ese, con textos chilenos.

## Nombre (≤30)

`GradeHub` (8)

Alternativa con palabra clave en el nombre, si Lucas la prefiere:
`GradeHub: notas y promedio` (26)

## Subtítulo (≤30)

`Tus notas, promedio y agenda` (28)

Alternativas: `Cuánto necesito para aprobar` (28) · `Notas y promedio de la U` (24)

## Texto promocional (≤170)

> Sabe cuánto necesitas en la próxima prueba antes de darla. Anota tus notas,
> mira tu promedio ponderado al tiro y deja la agenda del semestre en tu pantalla de inicio.

(166)

## Descripción (≤4000)

```
GradeHub es la app para llevar tus notas de la universidad sin planillas. Anotas lo que te sacaste y la app te dice cómo va cada ramo, tu promedio y cuánto necesitas en lo que queda para aprobar.

TUS RAMOS, CON SU PAUTA
• Agrega tus ramos y GradeHub les carga la pauta de evaluación cuando la tiene: ponderaciones, controles, solemnes, exámenes y reglas de aprobación.
• Pautas y mallas para cursos de la UC, la FEN de la Universidad de Chile, la UAI, la Universidad de los Andes y la UDD. Si tu ramo no está, lo armas a mano en un minuto.
• La fuente de verdad siempre es el programa oficial del curso: puedes revisar y corregir la pauta cuando quieras.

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

GradeHub es una app independiente para estudiantes universitarios en Chile.
```

(≈2.240 caracteres; holgura de sobra.)

## Palabras clave (≤100, separadas por coma, sin espacios)

```
calculadora,calcular,ponderaciones,universidad,ramos,examen,aprobar,malla,curricular,horario,agenda
```

(99) Aprobadas por Lucas el 23-dic-2026 para la 1.0.4. No repiten el nombre
ni el subtítulo («notas», «promedios», «semestre»), que Apple ya indexa, ni usan
nombres de universidades: Apple rechaza marcas sin permiso en este campo.

## Categoría

- Principal: **Educación**
- Secundaria (opcional): **Productividad**

## URLs

- Soporte: `https://gradehub.cl/preguntas.html` (preguntas frecuentes, con el
  correo de contacto `gradehub.app@gmail.com`, #1651).
- Marketing: `https://gradehub.cl`
- Política de privacidad: `https://gradehub.cl/privacidad.html` (ver `privacidad.md`).

## Derechos de autor

`2026 GradeHub SpA`

## Novedades de la versión 1.0.4 (What's New, ≤4000)

> Solo nombra lo que ya está en `ios`. Si entran más cambios antes de compilar,
> se agregan aquí antes de pegarlo en App Store Connect.

```
• Si estudias en la UC, trae desde Mi UC tus ramos con su horario, tus semestres pasados y tu toma de ramos. Revisas cada paso antes de guardar y puedes saltarte el que quieras.
• Anota una nota aunque todavía no sepas cuánto vale.
• Comparte con un enlace un ramo con sus ponderaciones o el horario que armaste.
• Planifica tu carrera semestre a semestre hasta terminar la malla.
• Tu plan de estudio: la Agenda reparte las horas de la semana entre tus evaluaciones.
• La ficha de cada ramo es más clara: tus notas primero, lo que falta por revisar y lo que dicen del ramo y sus profes.
• Armar las ponderaciones toma menos pasos, y puedes anotar décimas o un examen que reemplaza una nota.
• Arma tu próximo semestre bloqueando horas, fijando un profe o una sección, a mano si quieres, y guarda un plan B.
• Avisos también para evaluaciones sin hora.
• Si estudias en la FEN, trae tus ramos, tus fechas y tus semestres pasados desde Docencia Web.
• Si a un ramo le faltan ponderaciones, la nota que necesitas ahora lo toma en cuenta.
• Más mallas, y las de Admisión 2027 al día.
• Arreglamos casos en que se podían perder o duplicar notas al usar dos dispositivos, y la app abre más rápido.
```

## Notas para el revisor (App Review Information → Notes)

> El punto 4 se corrigió el 22-dic-2026: sin el permiso para Anthropic no se sube
> el PDF, y el equipo no lo revisa (`src/app/programas-pdf.js`). La versión cargada
> en App Store Connect hay que cambiarla a mano en el próximo envío.
> El punto 6 (Mi UC) se agregó el 23-dic-2026. La 1.0.4 (33) se envió a revisión ese día a
> las 17:35 con esta nota, más una línea: Amigos no tiene chat. La cuenta demo tiene dos
> grupos y ningún amigo agregado.

Copia el bloque en inglés cuando esté listo el build final. Carga el usuario y
la contraseña de la cuenta principal en **Sign-In Information**. Agrega al
campo privado **Notes** los datos de la segunda cuenta desechable. Usa el
[guion de las cuentas](cuenta-demo.md) para verificar los ramos, el horario,
las evaluaciones futuras y los datos de Amigos antes de cargar la nota.

```
GradeHub helps university students in Chile track grades, review their weighted averages, simulate results, and organize upcoming assessments. The interface is in Spanish.

The main demo account in Sign-In Information uses email and password and contains synthetic courses, grades, upcoming assessments, and two example groups. Please keep this account available throughout review. The app also supports Sign in with Apple and Google. If you try Sign in with Apple, it opens the account associated with the Apple ID you use.

Ads appear in Apoyo, a searchable tutoring catalog. They are labeled “Publicidad · Clase particular.” Grades are not used to choose ads in the app, and Home does not recommend tutoring classes. Tutors can see and pause their campaigns, and can only buy or renew them on the web. The app has no links to campaign purchases. Contact links open the tutor's chosen contact method. The price shown is for the tutoring service.

Suggested review path
1. In Inicio, open a course with grades. Use Simular to try a grade for a pending assessment. In Agenda, look for an upcoming assessment. The semester in Chile has ended, so if none is upcoming, set a future date on any assessment. You can change its date and time temporarily to try local alerts or the Live Activity, then restore the original settings.
2. From the iPhone or iPad Home Screen, add the Próxima evaluación or Próxima clase widget. On iOS 18 or later, Calculadora de notas can be added to Control Center.
3. In Amigos, open an example group. Friends can share schedules and choose to share course averages. User profiles have reporting and blocking actions. In Apoyo, use Denunciar o bloquear on a tutor listing or profile to inspect the reporting options. Our team reviews reports.
4. In an eligible course, use Subir programa to attach a synthetic syllabus as a PDF or from photos. Before uploading, the screen shows a switch, “Permitir que Anthropic lea mis programas”, which is off by default. Files can only be uploaded while it is on; otherwise nothing is sent and the user enters the grading weights manually. The choice is remembered on the device for later uploads and can be turned off on the same screen. Once uploaded, GradeHub stores the PDF privately and sends the file to Anthropic (Claude) to extract the grading weights, without appending account details. The user reviews the suggested weights before using them. Our team does not review the file; besides the user, only administrators with two-factor authentication can open it.
5. To test deletion, sign out and use the separate disposable test account provided in these notes. Go to Ajustes → Datos y cuenta → Eliminar mi cuenta and follow the confirmations. Accounts using Sign in with Apple require Apple confirmation before deletion.
6. New in 1.0.4, optional: students of Pontificia Universidad Católica de Chile (UC) can import their own courses, schedule, past final grades and course registration times from the university portal (Perfil → Traer todo desde Mi UC). It requires a personal UC student account, so the demo account cannot complete it and we cannot provide one. The student enters their own UC username and password in a native form. The app uses them only on the device, to fill in the university's official sign-in page (sso.uc.cl) over HTTPS inside a temporary web view. They are not sent to GradeHub servers or third parties and are not stored, and the web session is deleted when the window closes. The app reads only the student's own pages, shows what it found, and saves nothing until the student confirms each step. GradeHub is independent and is not affiliated with the university. Everything in the app also works without this import: courses and grades can be entered by hand. Our privacy policy describes this feature.
```

### Build 1.0 (17): lleva la versión B, Amigos y dos funciones nuevas

> Escrito para la 1.0, ya publicada. La versión B sigue vigente en la app.

El build de lanzamiento (el 17, que reemplaza al 14 del 5-dic) incluye la versión B (#1166, por decisión de
Martín del 29-nov): **en iPhone, Inicio no recomienda clases y el interruptor
«Usar mis notas para elegir anuncios» no aparece**. El bloque anterior describe
esta configuración. Antes de enviarlo, comprobar que las rutas y la cuenta
demo calcen con el build seleccionado.

## Pendiente de revisar

- [ ] Que cada función nombrada siga visible en la versión iOS 1.0 (widgets,
      Actividad en Vivo, foto del horario, suscripción de calendario).
- [x] Capturas: listas en los archivos del proyecto, `app-store/capturas-6.9/`
      (1320×2868) y `app-store/capturas-6.3/` (1206×2622). Al 7-dic App Store
      Connect pide como mínimo la de iPhone con Dynamic Island mediana
      (1206×2622 o 1179×2556); se suben las dos.
- [ ] Verificar que las capturas de iPad de 13 pulgadas estén cargadas para la
      versión que admite iPad. [Tamaños aceptados por Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
- [ ] Verificar que el correo de soporte se vea desde la URL de soporte cargada.
