// El token del feed es un secreto: el campo lo muestra tapado hasta «Mostrar URL»,
// y copiar o el respaldo sin portapapeles usan siempre la URL completa (#1376).
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
const TOKEN='f'.repeat(64),URL_REAL='https://gradehub.test/cal/'+TOKEN;
function arnes({portapapeles=true}={}){
  const campo={value:'',seleccionado:null,select(){this.seleccionado=this.value;}};
  const ver={disabled:false,textContent:''};
  const pendientes=[],copias=[],avisos=[];
  const ctx={currentUser:{id:'a'},location:{origin:'https://gradehub.test'},
    document:{getElementById:id=>id==='s-cal-url'?campo:id==='s-cal-ver'?ver:null},
    supabaseClient:{rpc:()=>new Promise((resolve,reject)=>pendientes.push({resolve,reject}))},
    navigator:{clipboard:{writeText:async t=>{if(!portapapeles)throw Error('sin permiso');copias.push(t);}}},
    showToast:m=>avisos.push(m),track(){},
    showConfirm:(t,m,ok)=>ok()};
  vm.createContext(ctx);
  vm.runInContext(app.slice(app.indexOf('function enAppNativa'),app.indexOf('// La clase html.app-nativa')),ctx);
  vm.runInContext(app.slice(app.indexOf('let _feedUrl=null;'),app.indexOf('\n}',app.indexOf('function revocarFeedCalendario'))+2),ctx);
  const run=c=>vm.runInContext(c,ctx);
  const pintar=async(regenerar=false,token=TOKEN)=>{const p=run(`pintarFeedCalendario(${regenerar})`);pendientes.at(-1).resolve({data:token});await p;};
  return {ctx,campo,ver,pendientes,copias,avisos,run,pintar};
}
const tick=()=>new Promise(r=>setTimeout(r,0));
(async()=>{
  // Mientras se genera, el campo dice lo mismo que antes y «Mostrar» no hace nada.
  const h=arnes();
  const p=h.run('pintarFeedCalendario()');
  assert.equal(h.campo.value,'Generando…');
  assert.equal(h.ver.disabled,true,'sin URL no hay nada que mostrar');
  h.pendientes[0].resolve({data:TOKEN});await p;
  assert.ok(!h.campo.value.includes(TOKEN),'el campo no muestra el token');
  assert.equal(h.campo.value,'gradehub.test/cal/••••••••');
  assert.equal(h.ver.disabled,false);assert.equal(h.ver.textContent,'Mostrar URL');
  h.run('alternarFeedVisible()');
  assert.equal(h.campo.value,URL_REAL,'«Mostrar» destapa la URL completa');
  assert.equal(h.ver.textContent,'Ocultar URL');
  h.run('alternarFeedVisible()');
  assert.ok(!h.campo.value.includes(TOKEN));assert.equal(h.ver.textContent,'Mostrar URL');

  // Copiar escribe la URL completa aunque el campo esté tapado.
  h.run('copiarFeedCalendario()');await tick();
  assert.deepEqual(h.copias,[URL_REAL]);
  assert.ok(!h.campo.value.includes(TOKEN),'copiar no destapa el campo');

  // Volver a entrar a la sección (se pinta de nuevo) la deja tapada.
  h.run('alternarFeedVisible()');await h.pintar();
  assert.ok(!h.campo.value.includes(TOKEN),'al volver a la sección queda tapada');

  // «Generar una nueva» también la deja tapada; mientras tanto dice lo de siempre.
  h.run('alternarFeedVisible()');
  const nueva=h.run('revocarFeedCalendario()');
  assert.equal(h.campo.value,'Generando una nueva…');assert.equal(h.ver.disabled,true);
  h.pendientes.at(-1).resolve({data:'e'.repeat(64)});await tick();
  assert.equal(h.campo.value,'gradehub.test/cal/••••••••');

  // Sin portapapeles: se destapa y se selecciona la URL real, no la máscara.
  const s=arnes({portapapeles:false});await s.pintar();
  s.run('copiarFeedCalendario()');await tick();
  assert.equal(s.campo.seleccionado,URL_REAL,'el respaldo selecciona la URL real');
  assert.equal(s.ver.textContent,'Ocultar URL');
  assert.deepEqual(s.copias,[]);

  // Si falla, el campo dice lo de siempre y «Mostrar» queda apagado.
  const f=arnes();const pf=f.run('pintarFeedCalendario()');f.pendientes[0].reject(Error('red'));
  await pf.catch(()=>{});
  assert.equal(f.campo.value,'No disponible por ahora');assert.equal(f.ver.disabled,true);
  f.run('alternarFeedVisible()');assert.equal(f.campo.value,'No disponible por ahora');

  // Otra cuenta no destapa la URL de la anterior.
  const o=arnes();await o.pintar();o.ctx.currentUser={id:'b'};o.run('alternarFeedVisible()');
  assert.ok(!o.campo.value.includes(TOKEN));
  console.log('OK: la URL del calendario va tapada y se copia completa');
})().catch(e=>{console.error(e);process.exitCode=1;});
