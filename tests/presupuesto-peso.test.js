// Presupuesto de peso (informe «app web imparable»): lo que baja el teléfono
// al abrir GradeHub no puede crecer sin que alguien lo decida.
//
// Mide lo que se publica de verdad: cada bundle y styles.css pasados por el
// mismo minificador del deploy (bin/minificar-dist.js, sin comentarios ni
// espacios) y comprimidos con brotli. Hasta el 17-12-2026 medía los archivos
// del repo tal cual, con comentarios: documentar el código gastaba
// presupuesto sin costarle nada al teléfono, y el total contaba profesor.js,
// que un estudiante nunca baja. El historial de subidas en esa medida está en
// git (tests/presupuesto-peso.test.js antes de esa fecha).
//
// Si una PR pasa un tope: primero mira si se puede cargar después (solo para
// un rol o una pestaña, como profesor.js) o reutilizar algo que ya existe. Si
// de verdad hace falta, sube el número acá con una línea que diga por qué.
//
// Línea base 17-12-2026 (main, brotli 9, minificado): 747 KB al abrir y
// 105 KB de profesor.js. Tope por archivo ≈ línea base + 6 %; el total al
// abrir, + 4 %: varios archivos pueden crecer un poco, pero no todos a la vez.
// data.js tiene más holgura (+18 %): crece con cada universidad nueva hasta
// que se parta por universidad (mejora 23).
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const {minificarJs,minificarCss}=require('../bin/minificar-dist.js');
const raiz=path.join(__dirname,'..');
const KB=1000;
const TOPES={
  // +1 KB (26-12-2026): las 45 carreras de la UFRO (#2857), solo nombres; no
  // se puede diferir hasta partir data.js por universidad (mejora 23).
  // +1 KB (26-12-2026): las 39 carreras de la ULS (#2781), solo nombres; mismo
  // motivo que la UFRO.
  // Las 32 carreras de la UTEM (#2796) caben en ese mismo +1 KB (66,3 KB).
  // +1 KB (26-12-2026): las 37 carreras de la UNAP (#2914), solo nombres; mismo
  // motivo que la UFRO.
  // +0,5 KB (1-1-2027): los programas UAI 2027-1 de Microeconomía y Literatura y Humanidades.
  // +1,6 KB (2-1-2027): las 101 universidades con licencia de Perú. Solo el nombre
  // y la sigla; una cuenta peruana los necesita antes de bajar cualquier otra cosa.
  // +2,2 KB (2-1-2027): qué malla le toca a cada una de las 250 carreras de UV, UTEM, UCSC,
  // UTalca y UACh, y 40 opciones por mención. Las mallas van en sus archivos, diferidas;
  // solo el código y la duración quedan acá, hasta partir data.js por universidad (mejora 23).
  // +1 KB (2-1-2027): las 82 carreras de la UBB y la UPLA, por el mismo motivo.
  // +1 KB (2-1-2027): qué malla le toca a 77 carreras de ocho universidades más; mismo motivo.
  // +1 KB (2-1-2027): 313 carreras de ocho universidades que se elegían sin lista.
  // +2,2 KB (2-1-2027): 329 opciones de INACAP, IPChile, Santo Tomás, IACC, SEK y UMC.
  // +0,3 KB (2-1-2027): palabras de evaluaciones de diez instituciones más y bloques de dos.
  // +0,5 KB (2-1-2027): qué malla le toca a 29 carreras más de la UFRO y 2 de la USACH.
  'data.js':78.5*KB,
  'engine.js':26*KB,
  // +1 KB (26-12-2026): toda la malla en el armador y a qué clases se puede faltar
  // si topan. El armador a mano los necesita antes de que baje optimizador.js.
  // +1 KB (27-12-2026): Perfil muestra y encuentra las mismas herramientas que la
  // llave de Inicio; las pantallas nuevas van en herramientas.js.
  // +1 KB (27-12-2026): los avisos de Amigos dicen cuando no se pudieron prender o
  // apagar. main estaba en 347,0.
  // +1 KB (27-12-2026): los importadores dicen qué no pudieron leer (#3053). Con lo
  // que entró a la vez (#3051) quedó en 348,3 y frenaba el deploy.
  // +2 KB (28-12-2026): la barra y las tarjetas del armador en computador, las
  // mismas con secciones o a mano y en todas las U (armador-computador.js). main
  // estaba en 348,3; se borraron la lista de secciones y la de guardados repetidas.
  // +1 KB (30-12-2026): separar cupos libres de reservados y sincronizar los ramos en
  // espera. El plan guardado se ve antes de que baje hojas.js, donde quedó el resto
  // (1,2 KB menos acá). main estaba en 350,9.
  // +0,3 KB (30-12-2026): qué herramienta se abre y desde dónde, y la prueba
  // «inicio-accesos». Lo demás va en render-main.js. main estaba en 351,9 y suma 0,2.
  // +0,3 KB (30-12-2026): la carta al que viene se ofrece en la lista de ramos por
  // opinar y en la nota final archivada; el resto va en hojas.js y render-main.js.
  // +0,3 KB (31-12-2026): el onboarding se retoma donde quedó y espera la malla en
  // camino en vez de ofrecer «Continuar sin ramos». Es lo primero que ve un novato:
  // no puede bajar después. main estaba en 352,4.
  // +0,3 KB (31-12-2026): saber si se está tocando o con teclado, para no pintar el
  // anillo de foco solo. main estaba en 353,0 y suma 0,2: se usa desde la primera pantalla.
  // +1,2 KB (31-12-2026): deshacer en el armador («Marcar llena», sacar un ramo, quitar
  // ajustes, actualizar un plan, dejar uno sin guardar). Va con el armador, que ya vive
  // acá y tiene que andar sin red en plena toma. main estaba en 353,3.
  // +0,5 KB (31-12-2026): un ramo con varias opciones en el armador (solo contarlas y
  // recordarlas; elegir y pintar va en optimizador.js). main estaba en 354,5.
  // +0,2 KB (31-12-2026): el armador vuelve a pedir la oferta solo antes de decir que no
  // pudo. main quedó en 355,0.
  // +0,2 KB (31-12-2026): el saneo de los ramos agregados al planificador. main estaba en 355,3.
  // +0,2 KB (01-01-2027): saber si ya se cargó un ramo del semestre que viene, para no
  // seguir preguntando por la toma. Decide qué muestra Inicio al abrir: no se puede diferir.
  // +0,2 KB (01-01-2027): preguntar si un agente dejó un plan de horario; guardarlo va en
  // hojas.js. main estaba justo en 355,8.
  // +0,4 KB (02-01-2027): el armador con las secciones de la FEN, que no usa NRC; los
  // datos van en oferta-fen.js, diferido.
  // +0,3 KB (02-01-2027): el buscador del armador deja al final lo que no se dicta en el
  // período. Con lo de la FEN, main estaba en 356,2.
  // +0,5 KB (2-1-2027): las universidades sin malla funcionan por consenso y el
  // buscador ofrece los ramos que ya armaron otros. El onboarding lo usa: no puede
  // bajar después. main estaba en 356,6.
  // +0,2 KB (2-1-2027): notas de 0 a 20 con final entera y promedio con centésimas.
  // +0,4 KB (02-01-2027): qué clases se marcaron como falta. Lo lee la Agenda, la ficha y el
  // saneo al cargar: no se puede diferir.
  // +0,4 KB (2-1-2027): pide peru.js, los feriados y la hora del país.
  // +0,1 KB (02-01-2027): el saneo de la malla que pega quien no tiene la suya.
  // +0,4 KB (02-01-2027): a qué no va (`noVoy`) en la grilla, los planes guardados y la
  // semana que se carga; el plan a mano lo usa sin el optimizador. main estaba en 358,1.
  // +1,7 KB (2-1-2027): los planes del armador se guardan solos, se editan en su lugar y
  // toman el nombre de su orden. Arrastrar y el menú van en hojas.js. main estaba en 358,6.
  // +0,6 KB (2-1-2027): elegir país y con cuánto se aprueba, al entrar y en Ajustes.
  // +0,4 KB (2-1-2027): «Un OFG de Artes» ocupa un lugar en la lista y en el borrador
  // del armador, que se leen antes de que baje optimizador.js. main estaba en 361,5.
  // +0,5 KB (02-01-2027): si se ofrecen Mi UAI y Webcursos en Perfil y Ajustes, y olvidar
  // esa sesión al salir. Leer, pegar y revisar va en herramientas.js y hojas.js.
  // +0,1 KB (2-1-2027): INACAP e IPChile en el cargador de mallas.
  // +0,1 KB (2-1-2027): la César Vallejo de Perú en el cargador de mallas; la malla
  // misma se baja al elegirla.
  'app.js':362.8*KB,
  // Va antes del login (bienvenida, acceso): no se puede diferir.
  // +1 KB (24-12-2026): identificar cada subida y compartir la base entre pestañas,
  // para que una nota borrada no vuelva (tests/banco-sync). Decide qué se guarda.
  // +1 KB (27-12-2026): distinguir «sin internet» de «GradeHub no responde» al
  // entrar. main estaba en 33,9; el mensaje sale antes de poder bajar otra cosa.
  'app-session.js':35*KB,
  'marketplace.js':88*KB,
  // Diferido: se baja al abrir Clases, Alumnos o Admin (cargarPanelProfesor).
  'profesor.js':112*KB,
  // Diferido: se baja al ver la tarjeta del Wrapped en Inicio (wrapped-inicio.js).
  'wrapped.js':26*KB,
  // Diferido: se baja al abrir «Planifica tu carrera» (herramientas-inicio.js).
  // +7 KB (24-12-2026): la ruta crítica (ruta.js) y su pantalla. No se puede
  // separar: la usa la primera vista del plan. No toca lo que baja al abrir.
  // +1 KB (24-12-2026): más peores casos y no dar por seguro un «Sin atraso».
  // +4 KB (30-12-2026): el tablero a pantalla completa, probar un major y mover un
  // ramo de semestre (tablero.js). No toca lo que baja al abrir.
  // +7 KB (31-12-2026): la sigla de cada ramo en 65 mallas UC (siglas-uc.js). Son
  // datos y bajan solo al abrir «Planifica tu carrera». main estaba en 25,2 y suma 6,5.
  // +2 KB (31-12-2026): sacar lo marcado, el detalle de un ramo ya cursado y
  // «Deshacer» en cada acción.
  // +1 KB (31-12-2026): semestres a la vista al bajar, la forma del tablero mientras
  // carga y el movimiento al entrar y volver de un ramo. No toca lo que baja al abrir.
  // +1 KB (31-12-2026): llevar un ramo a otro semestre con el dedo. Baja solo al abrir
  // el planificador. suma 1,1.
  // +1 KB (31-12-2026): los prerrequisitos de Comercial e IICG de la FEN, que
  // solo usa el planificador; no cargan mallas-uchile.js.
  // +1 KB (31-12-2026): colores por área y probar cada semestre antes de soltar un
  // ramo. Baja solo al abrir el planificador. main estaba en 37,2.
  // +2 KB (31-12-2026): agregar ramos al plan (agregar.js). Se baja solo al abrir el planificador.
  // +2,2 KB (02-01-2027): pegar tu propia malla (malla-propia.js). Diferido.
  'plan-carrera.js':43.2*KB,
  // Diferido: se baja al abrir el armador (proximoTraerOptimizador).
  // +4 KB (30-12-2026): las pruebas de un horario y los OFG que calzan. No toca lo
  // que baja al abrir la app.
  // +1 KB (30-12-2026): busca por tramos, sin congelar la pantalla mientras piensa.
  // +0,5 KB (30-12-2026): encontrar qué sigla de un nombre tiene secciones.
  // +1,5 KB (31-12-2026): un ramo con varias opciones: se prueba con cada una y se toma
  // la que mejor calza (opciones.js). No toca lo que baja al abrir.
  // +0,5 KB (31-12-2026): un ramo sin secciones, o que no llegó, ya no esconde el
  // horario de los demás, y su aviso. Diferido.
  // +0,5 KB (02-01-2027): la sigla que ya sabe la malla se agrega sin preguntar. Diferido.
  // +0,5 KB (02-01-2027): «¿A qué vas a ir?»: a lo que no va no cuenta en la semana. Diferido.
  // +2,5 KB (02-01-2027): cuando no hay horario: con qué topa cada sección, cambios de a dos,
  // la malla al final y el traslado entre campus como tope. Diferido.
  // +2 KB (2-1-2027): agregar un OFG por área (area.js), que prueba todos sus cursos.
  // No pesa al abrir la app: se baja con el armador.
  'optimizador.js':29*KB,
  // Diferido: se baja al abrir «Sube tu horario» (horario-importar.js).
  'lector-horario.js':17*KB,
  // Diferido: se baja después de abrir la app (showMainApp) o al tocar una de sus hojas.
  // +2 KB (26-12-2026): leer pegadas de BuscaCursos en cualquier forma.
  // +1 KB (27-12-2026): la imagen del horario para compartir salió de app.js.
  // +3 KB (30-12-2026): seguir una sección sin cupos (ramos-en-espera.js). Va acá
  // para no sumarle a app.js.
  // +1 KB (30-12-2026): la tarjeta y las metas de la boleta del stand (ferias de marzo).
  // No toca lo que baja al abrir.
  // +3,5 KB (30-12-2026): la «Carta al que viene» (sobre, carta, editor y a quién pedirla). No toca lo
  // que baja al abrir.
  // +0,3 KB (31-12-2026): la carta se liga al profe en ramos no coordinados y la hoja abre al tocar.
  // +2,7 KB (31-12-2026): la carta se dobla y sale como avión de papel (carta-avion.js).
  // No toca lo que baja al abrir.
  // +0,7 KB (31-12-2026): la carta que llega aterriza volando en su sobre. Igual, diferido.
  // +0,8 KB (31-12-2026): aceptar a un amigo junta las dos iniciales y dice qué ramos comparten
  // (amistad-nueva.js). Igual, diferido.
  // +0,5 KB (31-12-2026): al guardar un horario, la semana viaja a su pestaña o al aviso
  // (horario-guardado.js). Igual, diferido.
  // +9,5 KB (31-12-2026): anotar escribiendo (anotar-escribiendo.js): el lector de notas y
  // fechas en texto libre, su hoja y la hora propuesta. Diferido: no toca lo que baja al abrir.
  // +1,7 KB (31-12-2026): la hoja de «Tu plan de estudio», que se abre con un toque;
  // salió de render-agenda.js, que bajó lo mismo.
  // +2,1 KB (31-12-2026): la fecha que vuela a su evaluación, el gráfico que se acerca y
  // el plan que se reacomoda. Al abrir la app solo se suman las llamadas.
  // +0,6 KB (01-01-2027): guardar el plan de horario que dejó un agente; solo se baja si dejó uno.
  // +2,4 KB (2-1-2027): ordenar los planes del armador y su menú. main estaba en 48,2.
  // +2 KB (02-01-2027): leer varios programas de una vez.
  'hojas.js':52.8*KB,
  // Diferido: igual que hojas.js. Salió de app.js el 23-12-2026 (−17,7 KB al abrir).
  // +1 KB (27-12-2026): la hoja de faltas y dónde llegan los avisos si estás en la web.
  // Diferido: solo con una universidad peruana (2-1-2027).
  // +0,8 KB (2-1-2027): nombres de evaluaciones de 43 universidades y tres tablas de horas.
  'peru.js':4*KB,
  // +8,7 KB (02-01-2027): «Traer todo desde Mi UAI» y Webcursos, que solo se abren con un toque.
  'herramientas.js':35.7*KB,
  // −25 KB (17-12-2026): el Wrapped pasó a wrapped.js.
  // +1 KB (30-12-2026): saber si te llegó una carta y a quién pedírsela, para Inicio.
  // El sobre, la carta y el editor van en hojas.js.
  // +0,2 KB (31-12-2026): las filas de la Agenda y el gráfico de Estadísticas se deslizan.
  'render-main.js':71.2*KB,
  // +4 KB (22-12-2026): «Tu plan de estudio» sale en la Agenda de todos; el
  // total al abrir no cambia de tope.
  // +0,1 KB (25-12-2026): el foco no se pierde al llegar al límite de horas del
  // plan. main estaba en 22.995 de 23.000 bytes y el arreglo suma 29.
  // +0,3 KB (31-12-2026): «Poner fechas» usa de un toque las de los compañeros o lee un mensaje.
  // +0,2 KB (02-01-2027): «Falté a esta clase» en la hoja de la clase y «Faltaste» en el día.
  'render-agenda.js':22.5*KB,
  // +0,2 KB (31-12-2026): las filas de «Deshacer» del armador. main estaba en 132,0.
  // +0,4 KB (31-12-2026): colores propios del horario en modo oscuro y la tarjeta de
  // un ramo con opciones. main estaba en 132,7.
  // +0,3 KB (31-12-2026): el color del área en el planificador. main estaba en 133,1.
  // +0,2 KB (31-12-2026): el armador antes de la toma: siglas y NRC que se cortaban y
  // el aviso de demora. main estaba en 132,9.
  'styles.css':133.7*KB,
};
// −24 KB (17-12-2026): el Wrapped pasó a wrapped.js (747 → 724 KB al abrir).
// +1 KB (26-12-2026): dos reglas que reprueban y la app no calculaba (promedio
// simple y conteo de unidades). main estaba en 754,0 de 754; suman 0,4 y van en
// el motor, que se necesita para mostrar cualquier promedio.
// +2 KB (26-12-2026): el armador recuerda en el equipo los ramos, los ajustes y la
// grilla a mano. main estaba en 754,5 y suma 1,4. No se difiere: hay que leerlo
// antes de pintar, en todas las U; elegir cuántos ramos y los cupos del semestre
// pasado sí van en optimizador.js.
// +2 KB (26-12-2026): el armador de computador en tres columnas, también a mano y
// en todas las U. main estaba en 756,8 y suma 1,3: es la pantalla y sus estilos.
// +2 KB (26-12-2026): lo mismo de app.js y sus estilos; main estaba en 758,9.
// +1 KB (27-12-2026): lo mismo de app.js; main estaba en 760,9 y suma 0,4.
// +1 KB (27-12-2026): lo mismo de app.js y app-session.js; main estaba en 760,9.
// +1 KB (27-12-2026): los importadores (Canvas, horario, programa) dicen qué no
// pudieron leer, con «Reintentar». main estaba en 761,4 y suma 0,8.
// +3 KB (28-12-2026): lo mismo de app.js y sus estilos; main estaba en 762,9.
// +1,5 KB (30-12-2026): los estilos del tablero de «Planifica tu carrera»; main estaba
// en 765,3 y styles.css no se puede bajar por partes.
// +1 KB (30-12-2026): «Ya lo aprobé» en el armador y la lista «Aprobados sin nota»
// del Historial. con el tablero de arriba ya publicado, suma 1,0: los dos se ven sin abrir nada.
// +0,5 KB (30-12-2026): programas por sección de 4 ramos de 1.er año de Derecho UC
// (#2100), solo datos en data.js; los ramos de un preset no se pueden diferir.
// +1 KB (30-12-2026): lo mismo de app.js y sus estilos; main estaba en 768,1.
// +0,5 KB (30-12-2026): la boleta del stand de las ferias: guardar el QR y la caja en
// Inicio. La tarjeta y las metas van en hojas.js. suma 0,4.
// +0,5 KB (30-12-2026): por qué feria o anuncio llegó cada cuenta (canal-entrada.js).
// Mide la llegada misma, así que no se puede diferir. main estaba en 770,3.
// +1,5 KB (30-12-2026): estilos de la portada para «Arma tu próximo horario» y la
// boleta de «Gratis. De verdad.». main estaba en 770,7 y styles.css no se parte.
// +2,5 KB (30-12-2026): la «Carta al que viene»: sus estilos, saber si llegó una para
// avisarlo en Inicio y pedirla. suma 2,5.
// +0,5 KB (30-12-2026): hojas y fichas que se acomodan sin saltar y qué botón estuvo
// lento. main estaba en 772,4 y suma 0,5: se usa desde la primera pantalla.
// +1 KB (30-12-2026): la malla de las 91 carreras UC que no la mostraban en el
// armador y la búsqueda en el catálogo del servidor. Elegir la sigla va en
// optimizador.js. main estaba justo en 775,5 y suma 0,6.
// +0,8 KB (31-12-2026): el onboarding que se retoma y no se salta los ramos (arriba).
// main estaba en 776,4 y suma 0,7.
// +0,3 KB (31-12-2026): lo mismo de app.js y su regla en styles.css; suma 0,3.
// +1,5 KB (31-12-2026): deshacer en el armador (arriba, en app.js) y sus reglas en
// styles.css. main estaba en 777,5.
// +0,6 KB (31-12-2026): los estilos de ese pulido del planificador; main estaba en
// 131,9 de 132 en styles.css, que no se puede bajar por partes. suma 0,5.
// +0,9 KB (31-12-2026): lo mismo de app.js y styles.css: ramos con opciones y los
// colores del horario en oscuro.
// +0,3 KB (31-12-2026): lo mismo de app.js; main quedó en 780,4.
// +0,2 KB (31-12-2026): lo mismo de styles.css.
// +0,3 KB (31-12-2026): el botón «Anota una nota o una fecha» de Inicio y los atajos de «Poner
// fechas». Lo pesado (9 KB) va en hojas.js.
// −0,9 KB (31-12-2026): la hoja del plan de estudio pasó a hojas.js.
// +0,2 KB (31-12-2026): lo mismo de styles.css y app.js, armador antes de la toma.
// +0,5 KB (1-1-2027): lo mismo de data.js.
// +0,3 KB (02-01-2027): lo mismo de app.js, el buscador del armador.
// +0,4 KB (2-1-2027): lo mismo de app.js y engine.js, notas de 0 a 20.
// +0,7 KB (02-01-2027): lo mismo de app.js y render-agenda.js, las faltas por clase.
// +0,5 KB (02-01-2027): lo mismo de app.js, a qué clases no va, y su estilo.
// +2,3 KB (2-1-2027): lo mismo de data.js y sus reglas de nota en engine.js.
// +1,6 KB (2-1-2027): guardado automático de los planes del armador (app.js).
// +0,8 KB (2-1-2027): lo mismo de app.js y su estilo.
// +0,5 KB (2-1-2027): el OFG por área en el borrador del armador y su estilo.
// +0,6 KB (02-01-2027): lo mismo de app.js, Mi UAI en la web y Android.
// +1,7 KB (2-1-2027): lo mismo de data.js, las mallas de cinco universidades.
// +0,2 KB (2-1-2027): cada plan del armador guarda con qué ajustes se armó.
// +1 KB (2-1-2027): lo mismo de data.js, la UBB y la UPLA.
// +0,6 KB (2-1-2027): lo mismo de data.js, mallas leídas de los PDF.
// +0,5 KB (2-1-2027): palabras de evaluaciones de doce universidades y bloques horarios de cinco.
// +1,2 KB (2-1-2027): lo mismo de data.js, 313 carreras de ocho universidades.
// +2,3 KB (2-1-2027): lo mismo de data.js, seis instituciones que no traían carreras.
// +0,3 KB (2-1-2027): lo mismo de data.js, palabras de evaluaciones y bloques.
// +0,5 KB (2-1-2027): lo mismo de data.js, mallas de la UFRO y la USACH.
const TOPE_AL_ABRIR=799.4*KB;
let ok=0,fail=0,alAbrir=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};
const kb=n=>(n/KB).toFixed(1).replace('.',',')+' KB';
// Lo que index.html pide al cargar; el resto de los bundles llega después.
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8');
const enHtml=new Set([...html.matchAll(/<(?:script[^>]*\bsrc|link[^>]*\bhref)="([\w.-]+\.(?:js|css))\?/g)].map(m=>m[1]));
for(const [archivo,tope] of Object.entries(TOPES)){
  const codigo=fs.readFileSync(path.join(raiz,archivo),'utf8');
  const bytes=Buffer.from(archivo.endsWith('.css')?minificarCss(codigo,archivo):minificarJs(codigo,archivo));
  const br=zlib.brotliCompressSync(bytes,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:9,[zlib.constants.BROTLI_PARAM_SIZE_HINT]:bytes.length}}).length;
  if(enHtml.has(archivo))alAbrir+=br;
  chk(`${archivo}${enHtml.has(archivo)?'':' (diferido)'}: ${kb(br)} de ${kb(tope)}`,br<=tope);
}
chk(`total al abrir: ${kb(alAbrir)} de ${kb(TOPE_AL_ABRIR)}`,alAbrir<=TOPE_AL_ABRIR);
// Los bundles que existen tienen que estar todos medidos.
const orden=JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json'),'utf8'));
const sinTope=Object.keys(orden).filter(f=>!(f in TOPES));
chk('cada bundle de src/orden.json tiene tope'+(sinTope.length?' — faltan: '+sinTope.join(', '):''),sinTope.length===0);
// Un bundle diferido no puede colarse en el HTML sin que el total lo cuente.
chk('profesor.js sigue diferido',!enHtml.has('profesor.js'));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
