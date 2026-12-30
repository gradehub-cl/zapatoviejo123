// Admin › Programas: un período mal escrito avisa en español, sin la burbuja del navegador (#1376).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ids={};
const c={console,Intl,URL,setTimeout,clearTimeout,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||nodo(),createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://example.invalid',pathname:'/',hash:''}};
vm.createContext(c);
for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),c);
const run=s=>vm.runInContext(s,c);
run('var currentUser=null;S.tenant="uc";');

async function montar(){
  const llamadas=[];let envio=null,html='';
  const campo={value:'2026-2',attrs:{},focused:false,setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){this.focused=true}};
  const aviso={textContent:'',hidden:true};
  ids['pautas-banco-periodo']=campo;ids['pautas-banco-periodo-error']=aviso;
  const form={elements:{tenant:{value:'uc'},periodo:campo,buscar:{value:''}},addEventListener(t,f){if(t==='submit')envio=f;}};
  const resultados={textContent:'',innerHTML:'',isConnected:true,querySelectorAll(){return []}};
  const caja={dataset:{},isConnected:true,querySelector(s){return s==='form'?form:resultados},set innerHTML(v){html=v},get innerHTML(){return html},querySelectorAll(){return []}};
  c.supabaseClient={storage:{from:()=>({list:async()=>({data:[],error:null})})},rpc:async(n,p)=>{llamadas.push({n,p});return {data:[],error:null};}};
  c.__caja=caja;
  await run('renderAdminPautas(__caja)');
  llamadas.length=0; // la carga inicial no cambia
  const enviar=async v=>{campo.value=v;aviso.hidden=true;aviso.textContent='';campo.focused=false;delete campo.attrs['aria-invalid'];llamadas.length=0;envio({preventDefault(){}});await new Promise(r=>setTimeout(r,5));};
  return {html:()=>html,campo,aviso,llamadas,enviar};
}

test('el formulario trae novalidate y conserva pattern, required y maxlength',async()=>{
  const m=await montar();
  const form=m.html().match(/<form class="pautas-banco-filtros"[^>]*>/)[0];
  assert.match(form,/\bnovalidate\b/);
  assert.match(m.html(),/id="pautas-banco-periodo"[^>]*pattern="\[0-9\]\{4\}-\[12v\]"[^>]*maxlength="6"[^>]*required/);
  assert.match(m.html(),/aria-describedby="pautas-banco-periodo-error"/);
  assert.match(m.html(),/<p class="calif-error" role="alert" id="pautas-banco-periodo-error" hidden><\/p>/);
});
test('un período mal escrito avisa en español y no consulta',async()=>{
  const m=await montar();
  for(const v of ['2026-3','2026 2','']){
    await m.enviar(v);
    assert.equal(m.llamadas.filter(l=>l.n==='admin_pautas_banco').length,0,`«${v}» no debe llamar a la RPC`);
    assert.equal(m.aviso.hidden,false);
    assert.match(m.aviso.textContent,/2026-1, 2026-2 o 2026-v/);
    assert.equal(m.campo.attrs['aria-invalid'],'true');
    assert.equal(m.campo.focused,true);
  }
});
test('un período válido busca, también con espacios (se busca sin ellos)',async()=>{
  const m=await montar();
  for(const [v,esperado] of [['2026-1','2026-1'],['2026-v','2026-v'],[' 2026-2 ','2026-2']]){
    await m.enviar(v);
    const l=m.llamadas.filter(x=>x.n==='admin_pautas_banco');
    assert.equal(l.length,1,`«${v}» debe llamar a la RPC`);
    assert.equal(l[0].p.p_periodo,esperado);
    assert.equal(m.aviso.hidden,true);
  }
});
