// Tomas de ramos en Inicio entre semestres (Lucas, 2026-12-17): la persona
// anota sus tomas, ve la próxima y recibe avisos locales en la app. Solo sin
// ramos en curso. Campo nuevo S.tomasRamos, saneado solo si existe.
require('./fijar-fecha')('2026-12-22');
const fs = require('fs'), vm = require('vm');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const fuente = leer('src/app/tomas-ramos.js');
const persist = leer('src/app/persistencia-y-normalizacion.js');
const copiar = persist.match(/function copiarTomasRamos[\s\S]*?\n\}/)[0];
const ctx = { entre: true, esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') };
vm.createContext(ctx);
// «Hoy» sale de fechaHorarioChile (src/app/horario-clases.js): se carga la de verdad, no una copia.
const horario = leer('src/app/horario-clases.js');
const trozo = re => horario.match(re)[0];
vm.runInContext([trozo(/^const ZONA_HORARIO=.*$/m), trozo(/^const FORMATO_HORARIO_CHILE=[\s\S]*?\);$/m),
  trozo(/^function partesHorarioChile\([\s\S]*?^\}$/m), trozo(/^function fechaHorarioChile\([\s\S]*?^\}$/m)].join('\n'), ctx);
vm.runInContext(`var S={ramos:[]};var enVerano=()=>false,proximoPeriodo;function esCuentaProfesor(){return false;}
  function entreSemestresDisponible(e){return entre&&!(e.ramos||[]).length;}
  function periodoParaRamosNuevos(){return '2027-1';}
  ${copiar}\n${leer('src/app/proximo-semestre.js').match(/function proximoLista[\s\S]*?\n\}/)[0]}\n${fuente}`, ctx);
const run = c => vm.runInContext(c, ctx);

// Saneo
const saneadas = run(`copiarTomasRamos([
  {id:'a',fecha:'2027-01-04',hora:'10:00'},
  {id:'a',fecha:'2027-01-05',hora:'10:00'},
  {id:'b',fecha:'2027-13-04',hora:'10:00'},
  {id:'c',fecha:'2027-01-06',hora:'25:00'},
  {id:'d x',fecha:'2027-01-06',hora:'09:00'},
  {id:'e',fecha:'2027-01-06',hora:'09:00',extra:'<b>'},
  null,'x'])`);
chk('saneo: deja las válidas, sin duplicados ni campos extra', JSON.stringify(saneadas) === JSON.stringify([{ id: 'a', fecha: '2027-01-04', hora: '10:00' }, { id: 'e', fecha: '2027-01-06', hora: '09:00' }]));
chk('saneo: tope de 6', run(`copiarTomasRamos(Array.from({length:9},(_, i)=>({id:'t'+i,fecha:'2027-01-0'+(i%9+1),hora:'10:00'}))).length`) === 6);
chk('saneo: lo que no es lista queda vacío', run(`copiarTomasRamos('x').length`) === 0);
chk('normalize solo sanea si la cuenta ya tiene el campo', /if\(data\.tomasRamos!==undefined\)data\.tomasRamos=copiarTomasRamos/.test(persist));

// Orden, nombre y próxima
const estado = { ramos: [], tomasRamos: [{ id: 'z', fecha: '2027-01-06', hora: '12:30' }, { id: 'y', fecha: '2027-01-04', hora: '10:00' }] };
ctx.estado = estado;
const orden = run('tomasOrdenadas(estado)');
chk('se ordenan por fecha y se nombran por orden', orden[0].id === 'y' && orden[0].nombre === 'Primera toma' && orden[1].nombre === 'Segunda toma');
const antes = new Date(2026, 11, 17, 12, 0).getTime();
ctx.antes = antes;
chk('la próxima es la primera que no ha pasado', run('proximaToma(estado,antes).id') === 'y');
ctx.despues = new Date(2027, 0, 4, 11, 30).getTime();
chk('una hora después de partir pasa a la siguiente', run('proximaToma(estado,despues).id') === 'z');
chk('fecha larga: «lunes 4 de enero, 10:00»', run('textoFechaToma(tomasOrdenadas(estado)[0])') === 'lunes 4 de enero, 10:00');
chk('faltan 18 días', run('textoFaltaToma(tomasOrdenadas(estado)[0],antes)') === 'En 18 días');
ctx.noche = new Date(2027, 0, 3, 21, 0).getTime();
chk('la noche anterior dice «Mañana»', run('textoFaltaToma(tomasOrdenadas(estado)[0],noche)') === 'Mañana');

// Avisos
const avisos = run('avisosDeTomas(estado,antes)');
chk('dos avisos por toma: la noche anterior y 15 min antes', avisos.length === 4);
const a0 = avisos.find(a => a.titulo === 'Mañana es tu primera toma');
chk('aviso de la noche anterior a las 20:00', a0 && a0.at.getDate() === 3 && a0.at.getHours() === 20);
const a1 = avisos.find(a => a.titulo === 'Tu primera toma parte a las 10:00');
chk('aviso 15 minutos antes', a1 && a1.at.getHours() === 9 && a1.at.getMinutes() === 45);
chk('ids distintos y fuera del rango de los avisos de pruebas', new Set(avisos.map(a => a.id)).size === 4 && avisos.every(a => a.id >= 900000000 && a.id < 2147483647));
ctx.tarde = new Date(2027, 0, 4, 9, 50).getTime();
chk('no programa avisos que ya pasaron', run('avisosDeTomas(estado,tarde).length') === 2);
chk('menciona el Plan A si hay uno con NRC', run(`avisosDeTomas({...estado,horariosGuardados:[{id:'p',nombre:'Plan A',periodo:'2027-1',ramos:[],bloques:[]}]},antes)[0].cuerpo`).includes('NRC de tu Plan A'));
ctx.aMedias = { ...estado, horariosGuardados: [
  { id: 'p', nombre: 'Plan A', periodo: '2027-1', ramos: [{ sigla: 'MAT1', nombre: 'Uno', nrc: 1 }], bloques: [] },
  { id: 'q', nombre: 'Plan B', periodo: '2027-1', inscritos: ['MAT1'], ramos: [{ sigla: 'MAT1', nombre: 'Uno', nrc: 1 }, { sigla: 'MAT2', nombre: 'Dos', nrc: 2 }], bloques: [] }] };
chk('a mitad de la toma, Inicio muestra el plan que se está inscribiendo', run('planParaTomas(aMedias).nombre') === 'Plan B');
chk('y el aviso nombra lo que falta', run('avisosDeTomas(aMedias,antes)[0].cuerpo').includes('Te falta Dos.'));
ctx.aMedias.horariosGuardados[1].inscritos.push('MAT2');
chk('con todo inscrito el aviso lo dice', run('avisosDeTomas(aMedias,antes)[0].cuerpo').includes('Ya tienes inscrito todo tu Plan B.'));

// Cuándo se muestra (regla cambiada el 21-12: con ramos sin archivar o en
// TAV también, en temporada de toma; antes se escondía justo el 4 de enero).
ctx.octubre = new Date(2026, 9, 10, 12, 0).getTime();
ctx.enero = new Date(2027, 0, 4, 8, 0).getTime();
ctx.julio = new Date(2027, 6, 20, 8, 0).getTime();
chk('con ramos en curso en octubre no se muestra', run(`tomasDisponible({ramos:[{id:'r'}]},octubre)`) === false);
chk('con 2026-2 sin archivar el 4 de enero sí', run(`tomasDisponible({ramos:[{id:'r'}]},enero)`) === true);
chk('con ramos en curso en julio (toma del 2.° semestre) sí', run(`tomasDisponible({ramos:[{id:'r'}]},julio)`) === true);
chk('con una toma anotada en 45 días sí, aunque sea otro mes', run(`tomasDisponible({ramos:[{id:'r'}],tomasRamos:[{id:'t',fecha:'2026-11-20',hora:'09:00'}]},octubre)`) === true);
chk('sin ramos ni historial (cuenta nueva) en enero no', run(`(()=>{entre=false;const r=tomasDisponible({ramos:[]},enero);entre=true;return r})()`) === false);
const nueva = (periodo, cuando) => run(`(()=>{entre=false;proximoPeriodo=()=>'2027-1';const r=tomasDisponible({ramos:[],horariosGuardados:[{id:'p',nombre:'Plan A',periodo:'${periodo}',ramos:[{sigla:'MAT1'}],bloques:[]}]},${cuando});entre=true;proximoPeriodo=undefined;return r})()`);
chk('cuenta nueva con un plan guardado: en la toma sí', nueva('2027-1', 'enero') === true);
chk('cuenta nueva con un plan de otro semestre: no', nueva('2026-2', 'enero') === false);
chk('cuenta nueva con plan, fuera de temporada: no', nueva('2027-1', 'octubre') === false);
chk('en TAV en enero sí', run(`(()=>{S.verano={hasta:'2027-03-01'};enVerano=()=>true;entre=false;const r=tomasDisponible({ramos:[]},enero);entre=true;enVerano=()=>false;return r})()`) === true);
chk('entre semestres sí', run(`tomasDisponible({ramos:[]})`) === true);
chk('se pinta desde Inicio y decide tomasDisponible', /pintarTomasInicio\(\)/.test(leer('src/app/entre-semestres.js')));
chk('el plan es el del período que arma el armador, no uno viejo', run(`(()=>{proximoPeriodo=()=>'2027-1';const p=planParaTomas({horariosGuardados:[{id:'v',nombre:'Plan A',periodo:'2026-2',ramos:[],bloques:[]},{id:'n',nombre:'Plan B',periodo:'2027-1',ramos:[],bloques:[]}]});delete globalThis.proximoPeriodo;return p.id})()`) === 'n');
chk('sin planes del período no muestra uno viejo', run(`(()=>{proximoPeriodo=()=>'2027-1';const p=planParaTomas({horariosGuardados:[{id:'v',nombre:'Plan A',periodo:'2026-2',ramos:[],bloques:[]}]});return p})()`) === null);
// Semestre siguiente: las tomas de enero no cuentan en julio.
ctx.julio = new Date(2027, 6, 20, 12).getTime();
ctx.viejas = { ramos: [], tomasRamos: Array.from({ length: 6 }, (_, i) => ({ id: 'v' + i, fecha: '2027-01-0' + (i + 4), hora: '10:00' })) };
chk('en julio la primera es «Primera toma»', run(`proximaToma({tomasRamos:[...viejas.tomasRamos,{id:'n',fecha:'2027-07-26',hora:'10:00'}]},julio).nombre`) === 'Primera toma');
chk('las de enero siguen contando en marzo', run(`tomasOrdenadas(viejas,new Date(2027,2,5).getTime()).length`) === 6);
const hoy = new Date(), pad = n => String(n).padStart(2, '0');
ctx.manana = (d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1));
chk('con seis de un semestre anterior se puede anotar otra, y las viejas se sueltan', run(`(()=>{save=()=>{};showToast=()=>{};pintarTomasInicio=()=>{};pedirPermisoAvisosTomas=()=>{};
  S.tomasRamos=viejas.tomasRamos.map(t=>({...t,fecha:t.fecha.replace('2027','2020')}));
  guardarToma({dataset:{tomasForm:'nueva'},fecha:{value:manana},hora:{value:'09:00'}});
  return S.tomasRamos.length===1&&S.tomasRamos[0].fecha===manana})()`) === true);
// Avisos propios: sin fecha, ayer en Chile y sin hora no guardan; el form no usa la burbuja.
const intento = (f, h) => run(`(()=>{const av=[],enf=[];save=()=>{};showToast=(m,e)=>av.push([m,e]);pintarTomasInicio=()=>{};pedirPermisoAvisosTomas=()=>{};
  S.tomasRamos=[];guardarToma({dataset:{tomasForm:'nueva'},fecha:{value:${JSON.stringify(f)},focus:()=>enf.push('fecha')},hora:{value:${JSON.stringify(h)},focus:()=>enf.push('hora')}});
  return JSON.stringify({n:S.tomasRamos.length,av,enf})})()`);
const sinFecha = JSON.parse(intento('', '09:00'));
chk('sin día no guarda y avisa el día', sinFecha.n === 0 && sinFecha.av[0][0] === 'Elige el día de tu toma' && sinFecha.av[0][1] === true && sinFecha.enf[0] === 'fecha');
const ayer = JSON.parse(intento(run(`(d=>{d.setUTCDate(d.getUTCDate()-1);return fechaHorarioChile(d)})(new Date())`), '09:00'));
chk('ayer en Chile no guarda', ayer.n === 0 && ayer.av[0][0] === 'Elige un día desde hoy' && ayer.enf[0] === 'fecha');
const sinHora = JSON.parse(intento(ctx.manana, ''));
chk('sin hora no guarda y avisa la hora', sinHora.n === 0 && sinHora.av[0][0] === 'Elige la hora de tu toma' && sinHora.enf[0] === 'hora');
chk('mañana a las 09:00 guarda', JSON.parse(intento(ctx.manana, '09:00')).n === 1);
chk('el formulario trae novalidate', /<form[^>]*\bnovalidate\b/.test(run('tomasFormHTML(null)')));
// Las tomas que asigna la UC (23-12-2026). Texto sintético con la forma de la
// página de Inscripción de cursos: tabla, y alrededor nombre y RUT que no se usan.
ctx.pagina = ['Fechas de Inscripción de Cursos', '2026 TAV', '2027 Primer Semestre', 'Desde\tHasta\tHora Inicial\tHora Final',
  '12-ENE-2027\t12-ENE-2027\t9:20\t10:20', '05-ENE-2027\t05-ENE-2027\t14:40\t15:40', '05-ENE-2027\t05-ENE-2027\t14:40\t15:40',
  '40-ENE-2027\t40-ENE-2027\t10:00\t11:00', '06-XXX-2027\t06-XXX-2027\t10:00\t11:00', 'Nombre: Persona Sintética', 'Rut: 11.111.111-1', 'Fecha: 23/12/2026 00:06:03'].join('\n');
chk('UC: lee fecha y hora de inicio, en orden y sin repetir ni inventar', JSON.stringify(run('leerTomasUC(pagina)')) === JSON.stringify([{ fecha: '2027-01-05', hora: '14:40' }, { fecha: '2027-01-12', hora: '09:20' }]));
chk('UC: una celda por línea (copiado en el celular) da lo mismo', run(`leerTomasUC(pagina.replace(/\\t/g,'\\n')).length`) === 2);
chk('UC: sin tabla no hay tomas', run(`leerTomasUC('Inscripción de cursos 05-ENE-2027').length`) === 0 && run('leerTomasUC(null).length') === 0);
ctx.mias = { tomasRamos: [{ id: 'mia', fecha: '2027-01-05', hora: '10:00' }, { id: 'otra', fecha: '2027-01-08', hora: '10:00' }] };
ctx.p1 = run('planTomasUC(leerTomasUC(pagina),mias,antes)');
chk('UC: el mismo día conserva el id y corrige la hora', ctx.p1.tomas[0].id === 'mia' && ctx.p1.tomas[0].hora === '14:40' && ctx.p1.tomas.length === 2);
chk('UC: dice cuáles anotadas a mano reemplaza', ctx.p1.quitadas.map(t => t.id).join() === 'mia,otra' && /Reemplazan 2 que habías anotado/.test(run('textoPlanTomasUC(p1)')));
chk('UC: traer dos veces lo mismo no cambia nada', run(`planTomasUC(leerTomasUC(pagina),{tomasRamos:p1.tomas},antes).igual`) === true);
chk('UC: si ya pasaron todas, no toca las anotadas', run(`planTomasUC(leerTomasUC(pagina),mias,new Date(2027,0,20).getTime()).tomas`) === null);
chk('UC: la que ya pasó se queda y sigue contando como primera', run(`planTomasUC(leerTomasUC(pagina),{tomasRamos:p1.tomas},new Date(2027,0,6).getTime()).tomas.length`) === 2);
chk('UC: el resultado pasa el saneo sin perder nada', run('copiarTomasRamos(p1.tomas).length') === 2);
chk('UC: nunca más de seis', run(`planTomasUC(Array.from({length:9},(_,i)=>({fecha:'2027-01-0'+(i+1),hora:'10:00'})),{tomasRamos:[]},antes).tomas.length`) === 6);
chk('UC: otra universidad no guarda', run(`(()=>{S.tenant='uai';const antesT=JSON.stringify(S.tomasRamos);return guardarTomasUC(leerTomasUC(pagina),'x')===0&&JSON.stringify(S.tomasRamos)===antesT})()`) === true);
chk('tocar el aviso abre la app (toma)', /extra\.gradehub==='toma'/.test(leer('src/app-session/oauth-y-recuperacion.js')));
chk('sin listeners en el HTML', !/onclick=|data-accion=/.test(fuente));

// La UC tiene dos tomas y tres reajustes: no son cinco tomas (02-01-2027).
const oficiales = { require: null }; vm.createContext(oficiales);
vm.runInContext(leer('src/data/calendarios-academicos.js') + ';this.P=PERIODOS_OFICIALES', oficiales);
ctx.PERIODOS_OFICIALES = oficiales.P;
ctx.cinco = ['05', '06', '12', '15', '18'].map((d, i) => ({ id: 'u' + i, fecha: '2027-01-' + d, hora: '14:40' }));
chk('UC: dos tomas y tres reajustes, con su nombre oficial', run(`tomasOrdenadas({tenant:'uc',tomasRamos:cinco},antes).map(t=>t.nombre).join()`) === 'Primera toma,Segunda toma,Primer reajuste,Segundo reajuste,Último reajuste');
chk('UC: el aviso dice reajuste', run(`avisosDeTomas({tenant:'uc',tomasRamos:cinco},antes).some(a=>a.titulo==='Mañana es tu primer reajuste')`) === true);
chk('UC: al traerlas cuenta tomas y reajustes', run(`(()=>{S.tenant='uc';return textoPlanTomasUC(planTomasUC(cinco,{tomasRamos:[]},antes))})()`).startsWith('2 tomas y 3 reajustes; la primera es el martes 5'));
chk('UC: si solo quedan reajustes', run(`textoPlanTomasUC(planTomasUC(cinco,{tomasRamos:[]},new Date(2027,0,9).getTime()))`).startsWith('3 reajustes; el primero es el martes 12'));
chk('UC: una fecha fuera de las etapas vuelve al orden', run(`tomasOrdenadas({tenant:'uc',tomasRamos:[...cinco.slice(0,1),{id:'z',fecha:'2027-01-09',hora:'10:00'}]},antes).map(t=>t.nombre).join()`) === 'Primera toma,Segunda toma');
chk('otra universidad sigue por orden', run(`tomasOrdenadas({tenant:'uai',tomasRamos:cinco},antes)[2].nombre`) === 'Tercera toma');

// Temporada de toma: el día es el de Chile, no el del teléfono (TZ del proceso).
const temp = iso => run(`tomasTemporada(new Date('${iso}'))`);
chk('temporada: 14-12 23:00 en Chile aún no', temp('2026-12-15T02:00:00Z') === false);
chk('temporada: 15-12 01:00 en Chile ya sí', temp('2026-12-15T04:00:00Z') === true);
chk('temporada: 31-07 en Chile sigue siendo julio', temp('2026-08-01T03:30:00Z') === true);
chk('temporada: 30-06 en Chile aún no es julio', temp('2026-07-01T03:30:00Z') === false);

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
