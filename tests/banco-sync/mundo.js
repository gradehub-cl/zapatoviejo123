// Banco de sincronización: un mundo de mentira con varios equipos, una nube y
// un reloj virtual. Cada equipo carga la app de verdad (los mismos bundles que
// baja el navegador) con su propio almacenamiento; nada de la fusión se imita.
// Todo sale de una semilla: la misma semilla repite la misma historia, con los
// mismos cortes de red en el mismo milisegundo.
//
// Lo que se simula es lo de afuera: la red (demora, corte, respuesta que se
// pierde, error 500, sesión vencida), el almacenamiento, el reloj del equipo y
// el documento, sin dibujar pantallas.
const fs=require('fs'),vm=require('vm'),path=require('path');
const BUNDLES=['data.js','engine.js','app.js','app-session.js'];
const guiones=new Map();
function guion(raiz){
  if(!guiones.has(raiz))guiones.set(raiz,new vm.Script(BUNDLES.map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n'),{filename:path.basename(raiz)+'/app'}));
  return guiones.get(raiz);
}
// mulberry32: chico, parejo y siempre igual para la misma semilla.
function azar(semilla){
  let a=semilla>>>0;
  return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}
const copia=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const INICIO=Date.parse('2026-10-15T15:00:00Z');
const UID='u-banco';

class Mundo{
  constructor(semilla){
    this.azar=azar(semilla);this.t=0;this.n=0;this.cola=[];
    this.fila=undefined;this.escrituras=0;this.saberDe=new Map();this.resueltas=new Set();
    this.equipos=[];this.alMoverse=()=>{};
  }
  entre(a,b){return a+Math.floor(this.azar()*(b-a+1));}
  en(ms,f,de){const e={t:this.t+Math.max(0,Number(ms)||0),n:++this.n,f,de};this.cola.push(e);return e;}
  // Corre todo lo que toca hasta `ms` más adelante, en orden y de a uno.
  async avanzar(ms){
    const fin=this.t+ms;
    for(;;){
      let i=-1;
      for(let k=0;k<this.cola.length;k++){const e=this.cola[k];if(e.t<=fin&&(i<0||e.t<this.cola[i].t||e.t===this.cola[i].t&&e.n<this.cola[i].n))i=k;}
      if(i<0)break;
      const e=this.cola.splice(i,1)[0];this.t=Math.max(this.t,e.t);
      if(e.de&&e.de.muerto)continue;
      e.f();await this.asentar();
    }
    this.t=fin;
  }
  async asentar(){await new Promise(r=>setImmediate(r));this.alMoverse();}
  // ── Servidor ──
  // PostgREST con RLS: sin sesión la fila no se ve, y eso no es un error.
  leer(sesion,soloRev){
    if(!sesion||this.fila===undefined)return {data:null,error:null};
    return {data:soloRev?{rev:this.fila._rev==null?null:String(this.fila._rev)}:{data:copia(this.fila)},error:null};
  }
  escribir(data,saber){this.fila=copia(data);this.escrituras++;this.saberDe.set(this.fila._rev,saber);}
  insertar(sesion,data,saber){
    if(!sesion)return {error:{code:'42501'}};
    if(this.fila!==undefined)return {error:{code:'23505'}};
    this.escribir(data,saber);return {error:null};
  }
  actualizar(sesion,data,rev,saber){
    if(!sesion||this.fila===undefined)return {data:[],error:null};
    const actual=this.fila._rev==null?null:String(this.fila._rev);
    if(actual!==rev)return {data:[],error:null};
    this.escribir(data,saber);return {data:[{user_id:UID}],error:null};
  }
  resolver(sesion,id){
    if(!sesion)return {data:null,error:{message:'No hay sesión activa'}};
    if(this.resueltas.has(id))return {data:null,error:{message:'La propuesta ya no está disponible'}};
    this.resueltas.add(id);return {data:null,error:null};
  }
}

// ── Documento mínimo: clases, valores y oyentes de verdad, sin pintar ──
function elemento(){
  const clases=new Set(),n={value:'',checked:false,textContent:'',innerHTML:'',src:'',hidden:false,disabled:false,dataset:{},children:[],
    style:{setProperty(){},removeProperty(){}},
    classList:{add:(...c)=>c.forEach(x=>clases.add(x)),remove:(...c)=>c.forEach(x=>clases.delete(x)),
      toggle:(c,f)=>{const v=f===undefined?!clases.has(c):!!f;if(v)clases.add(c);else clases.delete(c);return v;},contains:c=>clases.has(c)},
    addEventListener(){},removeEventListener(){},appendChild:h=>h,setAttribute(){},removeAttribute(){},getAttribute:()=>null,hasAttribute:()=>false,
    querySelector:()=>elemento(),querySelectorAll:()=>[],closest:()=>null,contains:()=>false,matches:()=>false,focus(){},blur(){},remove(){},reset(){},click(){},
    getBoundingClientRect:()=>({top:0,left:0,width:0,height:0,bottom:0,right:0})};
  n.parentElement={style:{},querySelector:()=>elemento(),querySelectorAll:()=>[]};
  return n;
}
class Almacen{
  constructor(){this.datos=new Map();this.ventanas=new Set();this.saber=new Set();}
}

const PREPARAR=`
  renderHome=renderRamo=()=>{};enterApp=()=>{};enterOnboarding=()=>{};showAuthScreen=()=>{};showAppErrorScreen=()=>{};
  aplicarConsensoAuto=async()=>0;aportarPautasAlCatalogo=async()=>0;aportarPropuestaAlCatalogo=async()=>false;
  track=()=>{};vibrar=()=>{};animarPromedio=()=>{};mostrarEcoGpa=()=>{};momentoResena=()=>{};registrarErrorArranque=e=>__fallas.push(String(e&&e.stack||e));
  cargasAlEntrar=()=>{};tareasConEstadoAlEntrar=()=>{};registrarVisitaDiaria=async()=>false;publicarResumenWidgets=()=>{};
  if(typeof renderAgenda!=='undefined')renderAgenda=()=>{};else globalThis.renderAgenda=()=>{};
  showToast=(m,e,a)=>__aviso(m,!!e,a);
  ({S:()=>S,base:()=>leerBaseSync(${JSON.stringify(UID)}),
    evaluar:c=>eval(c),
    alDia:fila=>igualSync(sinRevSync(S),sinRevSync(normalize({...freshState(),...JSON.parse(fila)}))),
    entrar:nube=>{supabaseClient=nube;currentUser={id:${JSON.stringify(UID)},email:''};return afterLogin();},
    pendiente:()=>hayCambiosSinSubir(),
    ocupado:()=>!!_subida||!!_syncTimer});`;

class Equipo{
  // `raiz` es la carpeta con los bundles: así un equipo puede tener otra
  // versión de la app. `almacen` compartido = otra pestaña del mismo navegador.
  constructor(mundo,raiz,{almacen=new Almacen(),corrimiento=0,nombre='equipo'}={}){
    Object.assign(this,{mundo,raiz,almacen,corrimiento,nombre});
    this.red='ok';this.sesion=true;this.ctx=null;this.saber=new Set();
    mundo.equipos.push(this);
  }
  get abierto(){return !!this.ctx;}
  abrir({sinNube=false}={}){
    if(this.ctx)return;
    const m=this.mundo,vida={muerto:false,oyentes:{}};this.vida=vida;this.sinNube=sinNube;
    const ids={},relojes=new Map();let nReloj=0;
    const oir=(t,f)=>{(vida.oyentes[t]=vida.oyentes[t]||[]).push(f);};
    const callar=(t,f)=>{vida.oyentes[t]=(vida.oyentes[t]||[]).filter(x=>x!==f);};
    const datos=this.almacen.datos,ventana={vida,equipo:this};
    const local={getItem:k=>datos.has(k)?datos.get(k):null,
      setItem:(k,v)=>{const antes=datos.has(k)?datos.get(k):null;v=String(v);if(this.disco==='lleno'&&v.length>(antes||'').length)throw Object.assign(new Error('quota'),{name:'QuotaExceededError'});datos.set(k,v);if(antes!==v)this.almacen.avisar(ventana,k,antes,v);},
      removeItem:k=>{const antes=datos.has(k)?datos.get(k):null;datos.delete(k);if(antes!==null)this.almacen.avisar(ventana,k,antes,null);}};
    ventana.local=local;this.almacen.ventanas.add(ventana);this.ventana=ventana;
    const plazo=(f,ms,cada)=>{const id=++nReloj;const poner=()=>{relojes.set(id,m.en(ms,()=>{if(cada)poner();else relojes.delete(id);f();},vida));};poner();return id;};
    const quitar=id=>{const e=relojes.get(id);if(e){relojes.delete(id);const i=m.cola.indexOf(e);if(i>=0)m.cola.splice(i,1);}};
    const doc={getElementById:id=>ids[id]||(ids[id]=elemento()),createElement:elemento,addEventListener:oir,removeEventListener:callar,documentElement:elemento(),
      querySelector:s=>s==='.modal-sheet'?this.hojaDom||(this.hojaDom=elemento()):null,querySelectorAll:()=>[],body:elemento(),head:elemento(),visibilityState:'visible',hidden:false,activeElement:null};
    const ctx={document:doc,window:{addEventListener:oir,removeEventListener:callar,matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
      localStorage:local,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{get onLine(){return equipo.red!=='sinred';}},
      location:{origin:'',pathname:'/',hash:'',search:'',reload(){}},history:{replaceState(){}},
      setTimeout:(f,ms)=>plazo(f,ms,false),clearTimeout:quitar,setInterval:(f,ms)=>plazo(f,ms,true),clearInterval:quitar,
      console:{log(){},info(){},warn(){},error(){}},getComputedStyle:()=>({getPropertyValue:()=>''}),
      __ahora:()=>INICIO+m.t+this.corrimiento,__azar:()=>m.azar(),__fallas:this.fallas=[],
      __aviso:(texto,error,accion)=>{this.aviso={texto,error,accion,t:m.t};if(this.alAvisar)this.alAvisar(this.aviso);}};
    const equipo=this;
    vm.createContext(ctx);
    vm.runInContext(`{const R=Date;const F=class extends R{constructor(...a){super(...(a.length?a:[__ahora()]));}static now(){return __ahora();}};globalThis.Date=F;Math.random=__azar;}`,ctx);
    guion(this.raiz).runInContext(ctx);
    this.api=vm.runInContext(PREPARAR,ctx);this.ctx=ctx;this.ids=ids;this.doc=doc;
    this.saber=new Set(this.almacen.saber);
    if(!sinNube)this.api.entrar(this.cliente()).catch(e=>this.fallas.push(String(e&&e.stack||e)));
  }
  // Cerrar la app a la fuerza: los relojes no corren más y la respuesta de lo
  // que iba en camino no llega nunca, pero el servidor sí pudo recibirlo.
  matar(){
    if(!this.ctx)return;
    this.vida.muerto=true;this.almacen.ventanas.delete(this.ventana);
    this.mundo.cola=this.mundo.cola.filter(e=>e.de!==this.vida);
    this.ctx=this.api=null;
  }
  disparar(tipo,datos={}){(this.vida.oyentes[tipo]||[]).slice().forEach(f=>f(datos));}
  esconder(){this.doc.visibilityState='hidden';this.doc.hidden=true;this.disparar('visibilitychange');this.disparar('pagehide');}
  mostrar(){this.doc.visibilityState='visible';this.doc.hidden=false;this.disparar('visibilitychange');this.disparar('focus');}
  // ── Red ──
  pedir(hacer){
    const m=this.mundo,vida=this.vida,sesion=this.sesion,red=this.red==='rara'?['ok','ok','sinred','sinresp','e500','cuelga'][m.entre(0,5)]:this.red;
    const falla=msg=>({data:null,error:{message:msg,code:''}});
    return new Promise(listo=>{
      const responder=(ms,r)=>m.en(ms,()=>listo(copia(r)),vida);
      if(red==='sinred')return responder(m.entre(1,40),falla('TypeError: Failed to fetch'));
      if(red==='e500')return responder(m.entre(20,400),{data:null,error:{message:'error',code:'500'}});
      if(red==='cuelga'){
        // Se rinde a los 30 s; a veces el servidor la recibió igual, y tarde.
        if(m.azar()<.5)m.en(m.entre(100,40000),()=>hacer(sesion));
        return responder(30000,falla('AbortError'));
      }
      const ida=red==='lenta'?m.entre(800,9000):m.entre(15,300),vuelta=red==='lenta'?m.entre(800,9000):m.entre(15,300);
      m.en(ida,()=>{const r=hacer(sesion);m.en(vuelta,()=>listo(red==='sinresp'?falla('TypeError: Load failed'):copia(r)),vida);});
    });
  }
  cliente(){
    const eq=this,m=this.mundo,saber=()=>{m.alMoverse();return new Set(eq.saber);};
    const nada=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?r=>r({data:null,error:null}):nada(),apply:()=>nada()});
    return {
      auth:{getSession:async()=>({data:{session:eq.sesion?{user:{id:UID}}:null}}),signOut:async()=>({error:null}),onAuthStateChange(){}},
      rpc:(nombre,args)=>nombre==='resolver_propuesta_pauta_agente'?eq.pedir(s=>m.resolver(s,args.p_id)):Promise.resolve({data:null,error:null}),
      from(tabla){
        if(tabla!=='user_ramos')return nada();
        return {
          select:cols=>({eq:()=>({maybeSingle:()=>eq.pedir(s=>m.leer(s,/_rev/.test(cols||'')))})}),
          insert:fila=>{const d=copia(fila.data),k=saber();return eq.pedir(s=>m.insertar(s,d,k));},
          update(valores){
            const d=copia(valores.data),k=saber();let rev;
            const q={eq:(c,v)=>{if(c!=='user_id')rev=String(v);return q;},is:()=>{rev=null;return q;},select:()=>eq.pedir(s=>m.actualizar(s,d,rev,k))};
            return q;
          },
        };
      },
    };
  }
}
// `storage` le llega a las OTRAS ventanas del mismo navegador, en orden.
Almacen.prototype.avisar=function(origen,key,oldValue,newValue){
  for(const v of this.ventanas)if(v!==origen)v.equipo.mundo.en(1,()=>v.equipo.disparar('storage',{key,oldValue,newValue,storageArea:v.local}),v.vida);
};
module.exports={Mundo,Equipo,Almacen,azar,copia,UID};
