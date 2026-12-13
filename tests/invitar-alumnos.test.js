// Invitar alumnos: el mensaje se ve tal como llega, se manda en un toque y al
// lado se ve si está funcionando. Datos sintéticos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return nodo()},querySelectorAll(){return []},dataset:{}});
const ctx={console,setTimeout,clearTimeout,Intl,URL,encodeURIComponent,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
 document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},
 navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const ahora=Date.parse('2026-11-05T12:00:00-03:00');ctx.__ahora=ahora;
const link='https://gradehub.cl/?profe=AB3CDEFG';ctx.__link=link;
const wa=run('whatsappInvitacionAlumnos(__link)');
assert.match(wa,/^https:\/\/wa\.me\/\?text=/,'sin número: la persona elige a quién mandarlo');
const texto=decodeURIComponent(wa.split('text=')[1]);
assert.ok(texto.endsWith('\n'+link),'el link va completo al final');
assert.match(texto,/Tú eliges los ramos y puedes dejar de compartir/,'el consentimiento va en el mensaje');
ctx.__al=[{id:'a',desde:'2026-11-03T10:00:00Z',ramos:[{},{}]},{id:'b',desde:'2026-09-01T10:00:00Z',ramos:[{}]},{id:'c',desde:null,ramos:[]}];
assert.equal(run('JSON.stringify(progresoInvitacionPanel(__al,__ahora))'),'{"total":3,"semana":1,"ramos":3}','una fecha ausente no cuenta como reciente');
const con=run("invitacionAlumnosHTML({link:__link,codigo:'AB3CDEFG',alumnos:__al,ahora:__ahora})");
assert.match(con,/Invita a más alumnos/);assert.match(con,/est-sube">\+1<\/b> esta semana · 3 ramos/);
for(const id of ['alumnos-link','alumnos-whatsapp','alumnos-compartir','alumnos-copiar','alumnos-renovar'])assert.match(con,new RegExp(`id="${id}"`),id);
assert.match(con,/target="_blank" rel="noopener"/);
assert.match(con,/>Copiar invitación</,'sin hoja de compartir dice lo que hace');
ctx.navigator.share=()=>{};assert.match(run("invitacionAlumnosHTML({link:__link,codigo:'X',alumnos:[]})"),/>Compartir invitación</);
const cero=run("invitacionAlumnosHTML({link:__link,codigo:'AB3CDEFG',alumnos:[],ahora:__ahora})");
assert.match(cero,/Invita a tu primer alumno/);assert.match(cero,/Aparecen acá cuando aceptan/);assert.doesNotMatch(cero,/esta semana/);
assert.match(run("invitacionAlumnosHTML({link:'x\"><b',codigo:'<i>',alumnos:[]})"),/&lt;i&gt;/,'el código va escapado');
// Mensaje con quién escribe y para qué ramo; el consentimiento siempre al final.
const msj=run("mensajeInvitacionAlumnos({nombre:'Martina',ramo:'Cálculo II'})");
assert.match(msj,/^Hola, soy Martina\. Si me compartes tu avance de Cálculo II en GradeHub/);
assert.match(msj,/Tú eliges los ramos y puedes dejar de compartir cuando quieras\.$/);
assert.match(run('mensajeInvitacionAlumnos()'),/^Hola\. Si me compartes tu avance en GradeHub/,'sin nombre ni ramo sigue sirviendo');
assert.doesNotMatch(msj,/reprob|promedio/i);
// Ramos para el link: los de sus anuncios vivos, sin repetir; borradores no.
ctx.__anuncios=[{estado:'publicado',tenant:'uc',ramos_siglas:['mat1620','FIS1514']},{estado:'borrador',tenant:'uc',ramos_siglas:['QIM100E']},{estado:'expirado',tenant:'uc',ramos_siglas:['MAT1620','<x>']}];
const ramos=JSON.parse(run('JSON.stringify(ramosInvitacionDeAnuncios(__anuncios))'));
assert.deepEqual(ramos.map(r=>r.sigla),['MAT1620','FIS1514']);
ctx.__ramos=[{sigla:'MAT1620',nombre:'Cálculo <II>'},{sigla:'FIS1514',nombre:'Dinámica'}];
const conRamos=run("invitacionAlumnosHTML({link:__link,codigo:'AB3CDEFG',alumnos:[],nombre:'Martina',ramos:__ramos,sigla:'FIS1514'})");
assert.match(conRamos,/role="group" aria-label="Para qué ramo es el link"/);
assert.match(conRamos,/data-inv-ramo="FIS1514" aria-pressed="true"/);
assert.match(conRamos,/data-inv-ramo="" aria-pressed="false">Cualquier ramo/);
assert.match(conRamos,/Cálculo &lt;II&gt;/,'el nombre del ramo va escapado');
assert.match(conRamos,/soy Martina\. Si me compartes tu avance de Dinámica/);
assert.match(conRamos,/id="alumnos-qr">Mostrar QR</);
assert.doesNotMatch(cero,/inv-ramos/,'sin anuncios no hay selector');
// QR propio: un trazo por módulo oscuro, margen de 4 y fondo blanco.
ctx.__gen=()=>({addData(){},make(){},getModuleCount:()=>21,isDark:(f,c)=>f===0&&c<2});
const svg=run('svgQR("https://gradehub.cl/?profe=AB3CDEFG",__gen)');
assert.match(svg,/viewBox="0 0 29 29"/);assert.match(svg,/fill="#fff"/);
assert.equal((svg.match(/h1v1h-1z/g)||[]).length,2);assert.match(svg,/M4 4h1v1h-1zM5 4h1v1h-1z/);
// Notas privadas: escapadas, con aviso de privacidad, y se guardan solas.
const notaHTML=run(`notaPrivadaAlumnoHTML({nombre_visible:'Ana <b>'},{texto:'<script>x</script>',updated_at:'2026-12-13'})`);
assert.match(notaHTML,/Tus notas sobre Ana &lt;b&gt;/);assert.match(notaHTML,/&lt;script&gt;x&lt;\/script&gt;/);
assert.match(notaHTML,/Solo tú las ves\. Se borran si deja de compartir contigo\./);assert.match(notaHTML,/maxlength="2000"/);
console.log('PASS invitar alumnos: mensaje con nombre y ramo, selector, QR, WhatsApp, consentimiento, progreso, estados y escape');
