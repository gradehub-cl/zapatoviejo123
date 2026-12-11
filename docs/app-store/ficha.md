# Ficha de la App Store — BORRADOR

> **Textos para revisar contra App Store Connect antes del envío.** La PR
> [#1628](https://github.com/gradehub-cl/zapatoviejo123/pull/1628) registra que
> se creó el borrador de la versión 1.0.1 con el nombre y subtítulo de abajo.
> Falta confirmar lo que figura en la versión seleccionada de App Store Connect.

App en App Store Connect: Apple ID **6834207639** · bundle `cl.gradehub.app` ·
idioma principal sugerido: **Español (México)** es el único español
latinoamericano que ofrece App Store Connect; usar ese, con textos chilenos.

## Nombre (≤30)

`GradeHub: Notas y Promedios` (27)

## Subtítulo (≤30)

`Tu semestre, más claro` (22)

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
notas,promedio,ponderado,universidad,ramos,pruebas,examen,calculadora,agenda,UC,uchile,semestre
```

(95) — no repetir "GradeHub" (el nombre ya cuenta). Revisar si conviene
cambiar `UC,uchile` por `PUC,FEN` según búsquedas reales.

## Categoría

- Principal: **Educación**
- Secundaria (opcional): **Productividad**

## URLs

- Soporte: `https://gradehub.cl/preguntas.html`. Antes del envío, abrir la URL
  en una ventana sin sesión y verificar que el correo `gradehub.app@gmail.com`
  esté visible y abra un mensaje nuevo. [App Review 1.5](https://developer.apple.com/app-store/review/guidelines/#developer-information).
- Marketing: `https://gradehub.cl`
- Política de privacidad: `https://gradehub.cl/privacidad.html` (ver `privacidad.md`).

## Derechos de autor

`2026 GradeHub SpA`

## Notas para el revisor (App Review Information → Notes)

Copia el bloque en inglés cuando esté listo el build final. Carga el usuario y
la contraseña de la cuenta principal en **Sign-In Information**. Agrega al
campo privado **Notes** los datos de la segunda cuenta desechable. Usa el
[guion de las cuentas](cuenta-demo.md) para verificar los ramos, el horario,
las evaluaciones futuras y los datos de Amigos antes de cargar la nota.

```
GradeHub helps university students in Chile track grades, review their weighted averages, simulate results, and organize upcoming assessments. The interface is in Spanish.

The main demo account in Sign-In Information uses email and password and contains synthetic courses, grades, upcoming assessments, and an example friend and group. Please keep this account available throughout review. The app also supports Sign in with Apple and Google. If you try Sign in with Apple, it opens the account associated with the Apple ID you use.

Ads appear in Apoyo, a searchable tutoring catalog. They are labeled “Publicidad · Clase particular.” Grades are not used to choose ads in the app, and Home does not recommend tutoring classes. Tutors can see and pause their campaigns, and can only buy or renew them on the web. The app has no links to campaign purchases. Contact links open the tutor's chosen contact method. The price shown is for the tutoring service.

Suggested review path
1. In Inicio, open a course with grades. Use Simular to try a grade for a pending assessment. In Agenda, look for an upcoming assessment. You can change its date and time temporarily to try local alerts or the Live Activity, then restore the original settings.
2. From the iPhone or iPad Home Screen, add the Próxima evaluación or Próxima clase widget. On iOS 18 or later, Calculadora de notas can be added to Control Center.
3. In Amigos, open the example friend or group. Friends can share schedules and choose to share course averages. User profiles have reporting and blocking actions. In Apoyo, use Denunciar o bloquear on a tutor listing or profile to inspect the reporting options. Our team reviews reports.
4. In an eligible course, use Subir programa to attach a synthetic syllabus as a PDF or from photos. GradeHub stores the PDF privately for review. Before uploading, the screen shows a switch, “Permitir que Anthropic lea este PDF”, which is off by default. Only if the user turns it on may the team send the file itself to Anthropic (Claude) to extract grading weights; otherwise the team reviews it manually. GradeHub does not append account details.
5. To test deletion, sign out and use the separate disposable test account provided in these notes. Go to Ajustes → Datos y cuenta → Eliminar mi cuenta and follow the confirmations. Accounts using Sign in with Apple require Apple confirmation before deletion.
```

### Candidato 1.0.1

La [PR #1628](https://github.com/gradehub-cl/zapatoviejo123/pull/1628) propone
1.0.1 (18). Confirmar el número libre para el próximo archivo según la
[checklist](checklist.md). El bloque describe la versión B (#1166),
con anuncios de clases en Apoyo y sin recomendaciones de clases en Inicio.
Comprobar las rutas y ambas cuentas demo en el build seleccionado antes de
copiar estas notas.

## Pendiente de revisar

- [ ] Que cada función nombrada siga visible en el candidato 1.0.1 (widgets,
      Actividad en Vivo, foto del horario, suscripción de calendario).
- [ ] Confirmar las capturas de iPhone en la ficha seleccionada. Los archivos
      del proyecto indican `app-store/capturas-6.9/` (1320×2868) y
      `app-store/capturas-6.3/` (1206×2622). Priorizar la serie de pantalla
      grande. [Tamaños aceptados por Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
- [ ] Verificar que las capturas de iPad de 13 pulgadas estén cargadas para la
      versión que admite iPad. [Tamaños aceptados por Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
- [ ] Verificar que el correo de soporte se vea desde la URL de soporte cargada.
