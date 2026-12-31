// Siglas UC por malla en «Planifica tu carrera»: la tabla calza con las mallas
// reales y quien ya cursó un ramo con la sigla de antes no lo pierde.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),lee=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const nuevoStub=()=>({hidden:true,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){v?this._c.add(c):this._c.delete(c);}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},clientWidth:400,dataset:{},click(){}});
const ids={};
const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>nuevoStub(),querySelectorAll:()=>[],body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(lee).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx);
// En main el plan baja aparte; en ios viene dentro de render-main.js.
for(const f of JSON.parse(lee('src/orden.json'))['plan-carrera.js']||[])run(lee(f));
run(lee('mallas-uc.js'));run(lee('cursos-uc.js'));
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const tabla=run('PLAN_SIGLAS_UC'),mallas=run('MALLAS_UC_EXTRA');
const filas=Object.entries(tabla).flatMap(([k,t])=>Object.entries(t).map(([n,v])=>({k,n,v})));

const huerfanas=filas.filter(x=>!Object.values(mallas[x.k]||{}).flat().includes(x.n));
chk('cada fila es un ramo que está en su malla'+(huerfanas[0]?` (${huerfanas[0].k}: ${huerfanas[0].n})`:''),filas.length>400&&!huerfanas.length);
chk('cada sigla trae sus créditos',filas.every(x=>x.v===null||/^[A-Z]{3}\d{3,4}[A-Z]? \d{1,2}$/.test(x.v)));
const sobra=filas.filter(x=>{ctx.__n=x.n;return (x.v||'').split(' ')[0]===(run('planSiglaPorNombre(__n)')||'');});
chk('solo guarda lo que cambia'+(sobra[0]?` (${sobra[0].k}: ${sobra[0].n})`:''),!sobra.length);
const repetidas=[],chocan=[];
for(const k of Object.keys(tabla)){
  ctx.__k=k;run("S.tenant='uc';S.carrera=__k;S.ramos=[];S.historial=[];delete S.planCarrera");
  const ramos=run('planRamosDeMalla(S)'),de=new Map();
  for(const r of ramos)if(r.sigla){if(de.has(r.sigla))repetidas.push(`${k}: ${r.nombre} y ${de.get(r.sigla)}`);de.set(r.sigla,r.nombre);}
  for(const r of ramos)if(r.siglaAntes&&de.has(r.siglaAntes))chocan.push(`${k}: ${r.nombre}`);
}
chk('dos ramos de una malla no comparten sigla'+(repetidas[0]?` (${repetidas.join('; ')})`:''),!repetidas.length);
chk('la sigla de antes no es la de otro ramo de la misma malla'+(chocan[0]?` (${chocan[0]})`:''),!chocan.length);

const de=(k,n)=>{ctx.__k=k;ctx.__n=n;return run("S.carrera=__k;(r=>r&&[r.sigla,r.creditos])(planRamosDeMalla(S).find(r=>r.nombre===__n))");};
const es=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
chk('Obligaciones de Derecho usa la sigla vigente',es(de('UC-DERECHO','Obligaciones'),['DER003C',10]));
chk('Cálculo I de Agronomía no es el de Ingeniería',es(de('UC-AGRONOMIA','Cálculo I'),['MAT1100',10]));
chk('sin sigla propia conocida no se usa la de otra escuela',es(de('UC-PLANIFICACION-URBANA','Práctica Profesional'),[null,null]));
chk('un ramo guardado conserva su sigla',run("siglaDeRamo({nombre:'Obligaciones',sigla:'DEC244',origen:{tenant:'uc',carrera:'UC-DERECHO'}},'uc')")==='DEC244');

// Historial sintético con la sigla de antes y otro nombre.
run(`S.carrera='UC-DERECHO';proximoSemestreObjetivo=()=>7;
  S.historial=[{id:'h',label:'2026-1',careerSemestre:5,ramos:[{id:'a',nombre:'Civil sintético',sigla:'DEC244',color:'#000',creditos:10,notaOficial:5,avgOverride:5,categorias:[],origen:{manual:true}}]}];`);
const o=run("planEstados(S).find(r=>r.sigla==='DER003C')");
chk('lo aprobado con la sigla de antes sigue aprobado',o.estado==='aprobado'&&!o.supuesto);
run("S.historial[0].ramos[0].notaOficial=S.historial[0].ramos[0].avgOverride=3");
chk('y lo reprobado, por repetir',run("planEstados(S).find(r=>r.sigla==='DER003C').reprobado")===true);
console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
