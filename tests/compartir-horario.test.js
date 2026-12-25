// Compartir el horario de la toma (src/app/compartir-horario.js, horario.js):
// el link lleva solo ramos, sección, NRC y horas; la página y la app lo leen
// igual, y quien lo recibe arma el suyo sin que se toque nada guardado.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(leer).join('\n');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const pausa=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));};

function app({guardado={}}={}){
  const ids={},timers=[],eventos=[],creados=[];
  const nuevo=tag=>{const cl=new Set(),o={tag,style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},value:'',innerHTML:'',textContent:'',className:'',_o:{},
    addEventListener(n,f){this._o[n]=f;},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},focus(){},remove(){this.fuera=true;},close(){},showModal(){this.open=true;},click(){},
    classList:{add:(...a)=>a.forEach(x=>cl.add(x)),remove:(...a)=>a.forEach(x=>cl.delete(x)),toggle(){},contains:x=>cl.has(x)},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}};
    if(tag==='dialog'){o.estado={textContent:''};o.querySelector=q=>q==='.ch-estado'?o.estado:null;creados.push(o);}return o;};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  const almacen={getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}};
  const ctx={window,document:{getElementById:id=>ids[id]=ids[id]||nuevo(),createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
    localStorage:almacen,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{userAgent:''},URL,URLSearchParams,
    location:{origin:'https://gradehub.cl',hostname:'localhost',pathname:'/',search:'',hash:'',href:'https://gradehub.cl/'},history:{state:null,replaceState(){}},
    setTimeout:f=>{timers.push(f);return timers.length;},clearTimeout(){},console,gtag:(t,n,d)=>eventos.push([n,d]),requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:window.matchMedia};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  run(`renderHome=()=>{};renderStats=()=>{};renderAgenda=()=>{};renderPerfil=()=>{};globalThis.__toasts=[];showToast=t=>__toasts.push(t);openModal=()=>{};closeModal=()=>{};showTab=()=>{};globalThis.__abierto=0;abrirProximoSemestre=()=>{__abierto++;};`);
  ids['horario-recibido']={};
  const entrar=tenant=>run(`S=normalize(Object.assign(freshState(),{tenant:'${tenant}',onboardingDone:true}));`);
  return {ctx,run,ids,guardado,eventos,timers,creados,entrar,json:c=>JSON.parse(run(`JSON.stringify(${c})`))};
}
const PLAN=`{tenant:'uc',periodo:'2027-1',ramos:[{sigla:'TST1001',nombre:'Cálculo_de.prueba ~ (I)',seccion:3,nrc:14502,profesores:['Persona Sintética'],otras:[{seccion:4,nrc:1}],planB:[]},{sigla:'TST2002',nombre:'',seccion:1,nrc:20001}],
  bloques:[{sigla:'TST1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1001',dia:'W',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1001',dia:'V',modulo:4,tipo:'AYU',fijo:false},{sigla:'TST2002',dia:'M',modulo:3,tipo:'CLAS',fijo:true}]}`;

(async()=>{
  console.log('\n=== El link ===');
  let a=app();a.entrar('uc');
  const codigo=a.run(`codificarHorario(${PLAN})`),h=a.json(`leerHorarioCompartido(${JSON.stringify(codigo)})`);
  chk('ida y vuelta: ramos, sección, NRC, nombre y bloques',h.periodo==='2027-1'&&h.tenant==='uc'&&h.ramos[0].nombre==='Cálculo_de.prueba ~ (I)'&&h.ramos[0].seccion===3&&h.ramos[0].nrc===14502&&h.ramos[1].nombre==='TST2002'
    &&h.bloques.length===4&&h.bloques.some(b=>b.dia==='V'&&b.modulo===4&&b.fijo===false));
  chk('lleva la hora de cada fila',h.horas[2]===a.run("armadorModulosValidos('uc')[2][0]")&&h.horas[4]===a.run("armadorModulosValidos('uc')[4][0]"));
  chk('no lleva profesores ni las otras secciones',!/Persona|Sint/.test(codigo)&&!/\b4\.1\b/.test(codigo));
  chk('WhatsApp lo reconoce entero: sin espacios ni signos al final',/^[A-Za-z0-9.~_%-]+[A-Za-z0-9]$/.test(codigo));
  chk('sin username no nombra a nadie; con username, ?de=',a.run(`linkHorario(${PLAN})`).startsWith('https://gradehub.cl/horario#')&&a.run(`amigosEstadoCache={username:'cata.r'};linkHorario(${PLAN})`).startsWith('https://gradehub.cl/horario?de=cata.r#'));
  const seis=a.run(`codificarHorario({tenant:'uc',periodo:'2027-1',ramos:[1,2,3,4,5,6].map(i=>({sigla:'TST100'+i,nombre:'Introducción a la Economía Avanzada',seccion:i,nrc:10000+i})),bloques:[1,2,3,4,5,6].flatMap(i=>['L','W','V'].map(dia=>({sigla:'TST100'+i,dia,modulo:i,fijo:true})))})`);
  chk('seis ramos caben en un mensaje',seis.length<650);

  console.log('\n=== La página lee lo mismo que la app ===');
  const w={window:{},URLSearchParams};vm.createContext(w);vm.runInContext(leer('horario.js'),w);
  const malos=['','#','1.uc.2027-1.2-1000',codigo.slice(0,-12)+'Z9','2'+codigo.slice(1),codigo.replace('TST2002','TST1001'),codigo.replace('.L2W2','.L2W9'),codigo.replace('14502','<b>'),codigo+'~%E0%A4%A.1.1.0.0.L2',codigo+'~x'.repeat(5000)];
  chk('el bueno',JSON.stringify(w.window.leerHorarioDelLink('#'+codigo))===JSON.stringify(h));
  chk('uno cortado o editado no arma nada, en ninguna de las dos',malos.every(m=>a.run(`leerHorarioCompartido(${JSON.stringify(m)})`)===null&&w.window.leerHorarioDelLink(m)===null));
  const pagina=leer('horario.html'),js=leer('horario.js');
  chk('la página no escribe HTML desde el link',!/innerHTML|insertAdjacentHTML|document\.write/.test(js));
  chk('la medición no recibe el horario ni el username',/page_location: location\.origin \+ '\/horario'/.test(pagina)&&/page_title: 'Horario compartido'/.test(pagina)&&[...js.matchAll(/medir\('[a-z_]+'(,\{[^}]*\})?\)/g)].length===(js.match(/medir\('/g)||[]).length&&!/medir\([^)]*(codigo|location|[^!]\bde\b)/.test(js));
  const deploy=leer('.github/workflows/deploy.yml');
  chk('el deploy publica la página, su JS, la tarjeta y la función',['horario.html','horario.js','og-horario.png','functions/horario.js'].every(f=>deploy.includes(' '+f+' ')));

  console.log('\n=== La tarjeta de WhatsApp ===');
  const datos=t=>'data:text/javascript;base64,'+Buffer.from(t).toString('base64');
  const fn=await import(datos(leer('functions/horario.js').replace("'./index.js'",JSON.stringify(datos(leer('functions/index.js'))))));
  chk('dice de quién es',fn.metasHorario('https://gradehub.cl/horario?de=Cata.R')['og:title']==='El horario de @cata.r para la toma de ramos');
  chk('sin username, o uno raro, la tarjeta general',fn.metasHorario('https://gradehub.cl/horario')===null&&fn.metasHorario('https://gradehub.cl/horario?de=%3Cscript%3E')===null);
  const png=fs.readFileSync(path.join(raiz,'og-horario.png'));
  chk('la imagen mide 1200×630 y pesa menos de 200 KB',png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<200000);

  console.log('\n=== Compartir ===');
  a=app();a.entrar('uc');
  a.ctx.navigator.clipboard={writeText:async t=>{a.copiado=t;}};
  a.run(`abrirCompartirHorario(${PLAN})`);
  let d=a.creados.at(-1);const tocar=async x=>{d._o.click({target:{closest:()=>({dataset:{ch:x}})}});await pausa();};
  chk('dice qué va y qué no',/Nunca tus notas/.test(d.innerHTML)&&d.open===true);
  await tocar('link');
  chk('sin hoja de compartir copia mensaje y link',/2 ramos, 4 días con clases/.test(a.copiado)&&a.copiado.includes('https://gradehub.cl/horario#1.uc.')&&/copiado/.test(d.estado.textContent));
  a.ctx.navigator.share=async x=>{a.compartido=x;};
  a.run(`abrirCompartirHorario(${PLAN})`);d=a.creados.at(-1);await tocar('link');
  chk('con hoja manda el link, no una imagen que lo pierda',a.compartido.url.includes('/horario#')&&!a.compartido.files);
  chk('mide sin ramos ni nombres',a.eventos.filter(e=>/horario/.test(e[0])).every(e=>!/TST|lculo/.test(JSON.stringify(e))));

  console.log('\n=== Recibirlo ===');
  const guardar=(x,de='cata')=>{x.guardado.gradehub_horario_compartido=JSON.stringify({codigo,de,fecha:Date.now()});};
  a=app();a.entrar('uc');a.run("proximoPeriodo=()=>'2027-1'");guardar(a);
  a.run(`S.horariosGuardados=copiarHorariosGuardados([{id:'p1',nombre:'Plan A',...${PLAN}}]);globalThis.__antes=JSON.stringify(S)`);
  a.run('abrirHorarioPendiente()');
  const hoja=a.ids['modal-content'].innerHTML;
  chk('muestra los ramos y ofrece las mismas secciones',/con @cata/.test(hoja)&&/TST1001 · Secc\. 3/.test(hoja)&&/mismas secciones/.test(hoja));
  chk('se ofrece una sola vez',!('gradehub_horario_compartido' in a.guardado));
  a.run(`{const p=leerHorarioCompartido(${JSON.stringify(codigo)});usarHorarioCompartido(p,[p.ramos[0]],true);}`);
  chk('deja el armador con lo elegido y la sección fijada',JSON.stringify(a.json('_proximo.ramos.map(r=>r.sigla)'))==='["TST1001"]'&&a.json('_proximo.fijas').TST1001.nrc===14502&&a.run('__abierto')===1);
  chk('no toca los planes ni los ramos guardados',a.run('JSON.stringify(S)===__antes'));

  a=app();a.entrar('uc');a.run("proximoPeriodo=()=>'2027-1'");guardar(a);a.run('S.onboardingDone=false;abrirHorarioPendiente()');
  chk('espera a que termine el onboarding','gradehub_horario_compartido' in a.guardado&&!a.ids['modal-content']?.innerHTML);
  a.run("S.onboardingDone=true;document.getElementById('modal').classList.add('open');abrirHorarioPendiente()");
  chk('no reemplaza una hoja abierta','gradehub_horario_compartido' in a.guardado&&!a.ids['modal-content']?.innerHTML);
  a.run("document.getElementById('modal').classList.remove('open')");a.timers.at(-1)();
  chk('y sale cuando se cierra',/con @cata/.test(a.ids['modal-content'].innerHTML));

  a=app();a.entrar('uai');a.run("proximoPeriodo=()=>'2027-1'");guardar(a);a.run('abrirHorarioPendiente()');
  chk('de otra universidad: no trae sus ramos y lo dice',!a.ids['modal-content']?.innerHTML&&/otra universidad/.test(a.json('__toasts').join())&&a.json('_proximo.ramos').length===0);
  a=app();a.entrar('uc');a.run("proximoPeriodo=()=>'2028-1'");guardar(a);a.run('abrirHorarioPendiente()');
  chk('de otro semestre: lo avisa con los dos períodos y no pinta el horario',!a.ids['modal-content']?.innerHTML&&a.json('__toasts').join()==='Ese horario es de 2027\u20111. Arma el tuyo para 2028\u20111.'&&!('gradehub_horario_compartido' in a.guardado));
  a=app();a.entrar('uc');a.run("proximoPeriodo=()=>'2027-1'");guardar(a);a.run('abrirHorarioPendiente()');
  chk('del período correcto: se pinta y no hay toast',/con @cata/.test(a.ids['modal-content'].innerHTML)&&a.json('__toasts').length===0);
  a=app();a.entrar('uc');a.guardado.gradehub_horario_compartido=JSON.stringify({codigo,de:'',fecha:Date.now()-8*864e5});a.run('abrirHorarioPendiente()');
  chk('a la semana se olvida',!('gradehub_horario_compartido' in a.guardado)&&!a.ids['modal-content']?.innerHTML);
  chk('la app lo recibe por su propio esquema',a.run(`recibirHorarioCompartido('cl.gradehub.app://horario?de=cata#${codigo}')`)===true&&a.run("recibirHorarioCompartido('cl.gradehub.app://agenda')")===false);

  console.log('\n=== Hecho a mano ===');
  a=app();a.entrar('uai');a.run("proximoPeriodo=()=>'2027-1'");
  a.run(`globalThis.__m=Number(Object.keys(armadorModulosValidos())[0]);globalThis.__c=codificarHorario({tenant:'uai',periodo:'2027-1',ramos:[{sigla:'Taller Sintético',nombre:'Taller Sintético',seccion:null,nrc:null}],bloques:[{sigla:'Taller Sintético',dia:'J',modulo:__m,fijo:true}]});globalThis.__p=leerHorarioCompartido(__c);usarHorarioCompartido(__p,__p.ramos,false)`);
  chk('copia los bloques que caen a la misma hora, sin contarlos como aporte',a.json('_manual.bloques').length===1&&a.json('_manual.ramos')[0].sugerido===true&&a.json('_manual.ramos')[0].sigla==='Taller Sintético');
  a.run("__p.horas[__m]='03:33';usarHorarioCompartido(__p,__p.ramos,false)");
  chk('con otra tabla de horas trae el ramo sin ubicar',a.json('_manual.bloques').length===0&&a.json('_manual.ramos').length===1);
  a=app();a.entrar('uc');
  a.run(`{const p=leerHorarioCompartido(codificarHorario({tenant:'uc',periodo:'2027-1',ramos:[{sigla:'TST1001',nombre:'Prueba',seccion:null,nrc:null}],bloques:[{sigla:'TST1001',dia:'J',modulo:2,fijo:true}]}));usarHorarioCompartido(p,p.ramos,false);}`);
  chk('en la UC sin NRC también sigue a mano',a.run('_proximo.aMano')===true&&a.json('_manual.bloques').length===1);
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);});
