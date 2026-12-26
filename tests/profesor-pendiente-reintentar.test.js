// Con la postulación en revisión, si los borradores no cargan se ofrece
// Reintentar ahí mismo, sin esconder el estado ni la salida. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const app=leer('src/app/estado-y-notas.js');
const a=app.indexOf('function falloCargaHTML'),b=app.indexOf('\n}\n',app.indexOf('function pintarFalloCarga'))+3;
assert(a>0&&b>a);
const ctx={console,Intl,Date,navigator:{onLine:true},document:{getElementById(){return null;}},
  esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
vm.createContext(ctx);
vm.runInContext(app.slice(a,b)+leer('marketplace.js')+'\n'+leer('profesor.js'),ctx);
const run=s=>vm.runInContext(s,ctx);

// La caja del fallo existe solo si la pantalla la dibujó.
function pantalla(){
  const boton={disabled:false,textContent:'Reintentar'};
  const fallo={innerHTML:'',querySelector:()=>boton};
  return {boton,fallo,innerHTML:'',querySelectorAll:()=>[],
    querySelector(sel){const m=/^\[(data-[\w-]+)\]$/.exec(sel);return m&&/fallo/.test(m[1])&&this.innerHTML.includes(m[1])?fallo:null;}};
}
run(`misAnunciosClase=async()=>__lista;campanasSeCompranAqui=()=>__compras;
  perfilProfesorActual=async()=>({ok:true,perfil:{estado:'pendiente',solicitado_at:'2026-10-12T15:00:00Z'}});`);
const falla={ok:false,error:'No pudimos consultar tus clases. Intenta de nuevo.'};
const responde={ok:true,anuncios:[{id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',estado:'borrador',titulo:'Clase sintética'}]};

(async()=>{
  for(const titulo of [true,false]){
    ctx.__compras=true;ctx.__lista=falla;
    const raiz=ctx.raiz=pantalla();
    await run(`renderEspacioProfesor(raiz,{titulo:${titulo}})`);
    assert.match(raiz.innerHTML,/pendiente de revisión/,'la postulación sigue a la vista');
    assert.match(raiz.innerHTML,/Tu borrador/);
    assert.equal(/data-accion="closeModal"/.test(raiz.innerHTML),titulo);
    assert.match(raiz.fallo.innerHTML,/No pudimos cargar tus borradores/);
    assert.match(raiz.fallo.innerHTML,/>Reintentar</);

    ctx.__lista=responde;
    raiz.boton.onclick();
    await new Promise(r=>setImmediate(r));
    assert.match(raiz.innerHTML,/Clase sintética/,'el reintento trae el borrador');
    assert.match(raiz.innerHTML,/pendiente de revisión/);
    assert.equal(/data-accion="closeModal"/.test(raiz.innerHTML),titulo,'el reintento conserva titulo');
  }
  // En la app nativa la sección no existe, tampoco cuando falla (3.1.1).
  ctx.__compras=false;ctx.__lista=falla;
  const raiz=ctx.raiz=pantalla();
  await run('renderEspacioProfesor(raiz,{titulo:true})');
  assert.match(raiz.innerHTML,/pendiente de revisión/);
  assert.doesNotMatch(raiz.innerHTML,/Tu borrador|fallo/);
  assert.equal(raiz.fallo.innerHTML,'');
  console.log('PASS profesor-pendiente-reintentar');
})().catch(e=>{console.error(e);process.exitCode=1;});
