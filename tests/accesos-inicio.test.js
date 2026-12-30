// Prueba A/B «inicio-accesos» (Lucas, 30-12-2026): herramientas a la vista en
// Inicio o solo en la llave. Lo que no se puede romper: sin experimento nadie
// ve nada nuevo, nada salta a mitad de visita y cada quien cuenta solo cuando
// ve lo que le toca.
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const TODAS=[['calculadora','C'],['proximo','P'],['plan','L'],['opiniones','O'],['horario','H']];
const store=new Map();
// Una visita nueva: página recién cargada, con lo guardado de la anterior.
function visita(flag,{uid='u1',ramos=[{}],entre=false,lista=TODAS,llegan=true,host='gradehub.cl'}={}){
  const caja={hidden:true,innerHTML:'',dataset:{},querySelectorAll:()=>[]},vistas=[],cbs=[];
  const ph={onFeatureFlags:cb=>cbs.push(cb),reloadFeatureFlags(){},reset(){},capture(){},
    getFeatureFlag(k,o){if(!(o&&o.send_event===false))vistas.push(k);return flag;}};
  const ctx={location:{hostname:host,protocol:'https:'},console,Promise,Math,JSON,setTimeout:()=>0,clearTimeout(){},
    localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
    currentUser:{id:uid},S:{ramos},document:{getElementById:()=>caja},esc:String,iconoHerramienta:()=>'',
    herramientasInicioDisponibles:()=>lista,entreSemestresDisponible:()=>entre,__ph:ph};
  vm.createContext(ctx);vm.runInContext(leer('src/app/analitica.js')+leer('src/render-main/accesos-inicio.js'),ctx);
  const correr=c=>vm.runInContext(c,ctx);
  correr('_analiticaPropia=__ph;_analiticaPropiaEstado="lista";pintarAccesosInicio()');
  const primera=caja.innerHTML;
  if(llegan)cbs.forEach(cb=>cb());
  correr('pintarAccesosInicio()');
  return {vistas,primera,html:caja.innerHTML,hidden:caja.hidden,claves:[...caja.innerHTML.matchAll(/data-acceso="(\w+)"/g)].map(m=>m[1])};
}
let v=visita(undefined);
chk('sin experimento no se ve nada, no cuenta y no guarda',v.hidden&&!v.html&&!v.vistas.length&&!store.size);
v=visita('accesos');
chk('la primera visita sigue como siempre y no cuenta',!v.html&&!v.vistas.length&&store.size===1);
v=visita('accesos');
chk('desde la segunda salen cuatro, de inmediato',v.primera===v.html&&v.claves.join()==='calculadora,proximo,plan,opiniones');
chk('y cuenta una vez',v.vistas.join()==='inicio-accesos');
v=visita('accesos',{llegan:false});
chk('sin respuesta de PostHog no cuenta',v.claves.length===4&&!v.vistas.length);
v=visita('accesos',{entre:true,ramos:[]});
chk('entre semestres no repite el armador',v.claves.join()==='calculadora,plan,opiniones,horario');
v=visita('accesos',{ramos:[]});
chk('una cuenta sin ramos no entra a la prueba',!v.html&&!v.vistas.length);
v=visita('accesos',{uid:'u2'});
chk('otra cuenta en el mismo teléfono parte de cero',!v.html&&!v.vistas.length);
v=visita('accesos',{uid:'u2',lista:TODAS.slice(0,3)});
chk('con tres herramientas muestra dos, sin huecos',v.claves.length===2);
v=visita(undefined,{uid:'u2'});
chk('al terminar el experimento se olvida',!store.size);
v=visita(undefined,{uid:'u2'});
chk('y la visita siguiente vuelve a lo de siempre',!v.html);
visita('control');v=visita('control');
chk('control también cuenta desde la segunda visita',!v.html&&v.vistas.join()==='inicio-accesos');
store.set('gradehub_prueba_accesos','{');v=visita(undefined);
chk('un dato dañado no rompe nada',!v.html);
store.clear();v=visita('accesos',{host:'localhost'});
chk('fuera de producción no hace nada',!v.html&&!store.size);

const h=leer('src/app/herramientas-inicio.js'),p=leer('src/app/perfil-pestana.js');
chk('cada herramienta abierta dice cuál y desde dónde',/track\('herramienta_abierta',\{herramienta,desde\}\)/.test(h)
  &&/abrirHerramienta\(b\.dataset\.herramienta,'llave'\)/.test(h)&&/track\('herramienta_abierta',\{herramienta:clave,desde:'perfil'\}\)/.test(p));
console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
