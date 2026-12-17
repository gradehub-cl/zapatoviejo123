// Presupuesto de peso (informe «app web imparable»): lo que baja el teléfono
// al abrir GradeHub no puede crecer sin que alguien lo decida. Mide brotli de
// los siete bundles y styles.css tal como salen de `npm run build` (sin
// minificar: el deploy les saca ~30% más, así que esto es el peor caso).
//
// Si una PR pasa un tope: primero mira si se puede cargar después (solo para
// un rol o una pestaña) o reutilizar algo que ya existe. Si de verdad hace
// falta, sube el número acá y explica en la PR por qué.
// Línea base 14-12-2026 (main 79b7f84, brotli 9): 1.100 KB en total.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const raiz=path.join(__dirname,'..');
const KB=1000;
// Tope por archivo ≈ línea base + 6%; el total, + 4%: varios archivos pueden
// crecer un poco, pero no todos a la vez.
// data.js es la excepción: crece con cada universidad nueva (carreras,
// créditos, reglas) y en un día subió 6%. Tiene más holgura hasta que se
// parta por universidad (mejora 23); ahí su tope vuelve a ser estrecho.
const TOPES={
  'data.js':120*KB,
  'engine.js':38*KB,
  // +2 KB (16-12-2026): Inicio entre semestres (src/app/entre-semestres.js),
  // lo primero que ve el estudiante al archivar; ver el total más abajo.
  // +2 KB (16-12-2026): «Arma tu horario» en la pestaña Agenda entre semestres
  // (arma-tu-horario.js). Usa el armador, que ya vive en app.js.
  // +1 KB (16-12-2026): elegir el módulo de tu U en el editor del horario
  // (horario-clases.js); la hoja se abre desde la ficha y la Agenda.
  // +1 KB (16-12-2026): el armador de tres columnas dentro de la pestaña
  // «Arma tu horario» en computador, con su nombre e ícono (Lucas).
  // +2 KB (16-12-2026): ajustes del horario en el armador (día libre, jornada,
  // llegada, salida, campus y modalidad), pedidos por Lucas.
  // +1 KB (16-12-2026): elegir entre qué evaluaciones se reparte el examen al
  // eximirse (editor-pauta.js). Es el editor de evaluaciones del estudiante.
  // +6 KB (16-12-2026): armar el horario a mano en las U sin BuscaCursos
  // (armador-manual.js), pedido por Lucas para todas las universidades.
  // +2 KB (16-12-2026): el armador propone horarios con los NRC de la FCEE
  // UAndes (oferta-secciones.js); los datos van aparte, en oferta-uandes.js.
  // +3 KB (16-12-2026): sección por ramo y horarios que pusieron otros en el
  // armador a mano (horario_consenso.sql), pedido por Lucas para la UChile.
  // +3 KB (17-12-2026): tomas de ramos y mini Plan A en Inicio entre semestres
  // (tomas-ramos.js), pedido por Lucas.
  'app.js':481*KB,
  // +3 KB (16-12-2026): bienvenida de la app (src/app-session/bienvenida.js),
  // el paseo que ve una vez quien abre la app sin haber entrado nunca. Va antes
  // del login, así que no se puede diferir a un archivo que llegue después.
  'app-session.js':54*KB,
  'marketplace.js':108*KB,
  // +2 KB (15-12-2026): centro de control de un anuncio en el admin (hoja con
  // acciones, cifras y detalle). Solo admin: profesor.js se baja al abrirlo.
  'profesor.js':125*KB,
  // +2 KB (15-12-2026, #1882): «Cómo les fue», notas finales reales en la
  // hoja «Cómo es este ramo». Lo usan los estudiantes al elegir ramos, así que
  // no puede ir en profesor.js; la hoja vive en render-main.js.
  // +4 KB (16-12-2026): «Ramos y profes» (ramos-profes.js), la pestaña que
  // reemplaza a Estadísticas en la app. Es de estudiantes y vive junto a la
  // hoja «Cómo es este ramo», que ya está en render-main.js.
  // +1 KB (16-12-2026): correcciones de Ramos y profes (ficha compacta).
  // +3 KB (16-12-2026): ficha de profesor (ramos-profes.js), pedida por Lucas:
  // se abre al tocar un profe en Ramos y profes. Es de estudiantes, así que no
  // puede ir en profesor.js.
  'render-main.js':120*KB,
  'render-agenda.js':25*KB,
  // +1 KB (15-12-2026): rediseño de la hoja «Archivar» (resumen con promedio,
  // lista agrupada y pie fijo). Pasa una vez por semestre y es de estudiantes.
  // +1 KB (16-12-2026): estilos de «Ramos y profes».
  // +1 KB (16-12-2026): estilos de «Arma tu horario».
  // +1 KB (16-12-2026): estilos de los ajustes del horario en el armador.
  // +1 KB (16-12-2026): estilos del armador a mano (grilla para tocar).
  // +2 KB (16-12-2026): estilos de la bienvenida de la app.
  // +1 KB (17-12-2026): tomas de ramos en Inicio (#2023) junto a las hojas
  // más anchas de Ramos y profes (#2016), mergeadas a la vez.
  'styles.css':171*KB,
};
// +1 KB (15-12-2026): cargar el horario guardado del armador como ramos al
// archivar el semestre (hoja «¿Qué sigue?» e Inicio vacío). Es parte del cierre
// de semestre, que ya vive en app.js; no hay pestaña ni rol al que diferirlo.
// +3 KB (15-12-2026): la hoja de Inicio que se arruga y cae al basurero al
// cerrar el semestre (Lucas). Pasa una vez por semestre, pero diferirla exigía
// un archivo nuevo en deploy.yml, el service worker y el build de iOS para ~2 KB.
// +1 KB (15-12-2026): el rediseño de la hoja «Archivar» (estilos de arriba).
// +3 KB (15-12-2026): «Traer desde Mi UC» y «Traer todo» (portal-uc.js). Es el primer paso de
// la carga de ramos y semestres en la app UC (onboarding incluido); solo se
// activa si el binario trae el plugin, pero tiene que estar al abrir.
// +3 KB (16-12-2026): Inicio entre semestres (pasos hacia el semestre nuevo y
// el gráfico de promedio por semestre al final de Inicio, Lucas). Es la pantalla que ve todo
// estudiante al archivar; no hay pestaña ni rol al que diferirla.
// +5 KB (16-12-2026): «Ramos y profes» (render-main.js y styles.css, arriba).
// +2 KB (16-12-2026): «Arma tu horario» (app.js y styles.css, arriba).
// +2 KB (16-12-2026): correcciones de entre semestres (revisión de Lucas) y
// chips con lo que más se repite en las opiniones de «Ramos y profes».
// +2 KB (16-12-2026): bloques horarios de cada U (data.js, app.js y styles.css).
// +2 KB (16-12-2026): «Arma tu horario» como la maqueta y el armador incrustado (app.js y styles.css).
// +2 KB (16-12-2026): ajustes del horario en el armador (app.js y styles.css).
// +1 KB (16-12-2026): reparto del examen eximido (app.js, arriba).
// +1 KB (16-12-2026): reparto predeterminado por el programa y editable
// (motor, editor de evaluaciones y regla visible; todo de estudiantes).
// +4 KB (16-12-2026): ficha de profesor (render-main.js y styles.css, arriba).
// +7 KB (16-12-2026): armador a mano para las U sin BuscaCursos (app.js y styles.css).
// +5 KB (16-12-2026): la bienvenida de la app (JS y estilos de arriba).
// +3 KB (16-12-2026): horarios por consenso en el armador a mano (app.js y styles.css).
// +3 KB (17-12-2026): tomas de ramos en Inicio (app.js y styles.css).
// +2 KB (17-12-2026): la tanda de arreglos de la noche del 16 (#1976–#1979 del
// panel de profesores y #1981–#2036), mergeada junta: cada archivo cabe en su
// tope, pero el total pasó por 0,4 KB.
const TOPE_TOTAL=1219*KB;  // + 4% sobre 1.100 KB, la holgura de data.js y lo de arriba
let ok=0,fail=0,total=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};
const kb=n=>(n/KB).toFixed(1).replace('.',',')+' KB';
for(const [archivo,tope] of Object.entries(TOPES)){
  const bytes=fs.readFileSync(path.join(raiz,archivo));
  const br=zlib.brotliCompressSync(bytes,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:9,[zlib.constants.BROTLI_PARAM_SIZE_HINT]:bytes.length}}).length;
  total+=br;
  chk(`${archivo}: ${kb(br)} de ${kb(tope)}`,br<=tope);
}
chk(`total: ${kb(total)} de ${kb(TOPE_TOTAL)}`,total<=TOPE_TOTAL);
// Los bundles que existen tienen que estar todos medidos.
const orden=JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json'),'utf8'));
const sinTope=Object.keys(orden).filter(f=>!(f in TOPES));
chk('cada bundle de src/orden.json tiene tope'+(sinTope.length?' — faltan: '+sinTope.join(', '):''),sinTope.length===0);
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
