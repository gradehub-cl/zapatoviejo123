// Listas de carreras de admisión 2027 (docs/listas-carreras-2027.md). Lo que no
// puede pasar: un nombre repetido o mal escrito, que una carrera prometa una
// malla que no existe, o que una cuenta que escribió su carrera a mano pierda
// algo al aparecer la lista.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const plain=x=>JSON.parse(JSON.stringify(x));

const ESPERADO={uautonoma:41,uantof:46,uoh:27,ucn:45,ucen:36,ucm:47,ust:27,umag:47,
  iacc:47,usek:21,umc:10,ipst:90};
const TRAE={uautonoma:['Derecho','Derecho Vespertino'],uantof:['Medicina','Técnico en Odontología'],uoh:['Ingeniería Civil en Computación'],ucn:['Geología'],
  ucen:['Licenciatura en Astronomía'],ucm:['Bioingeniería Médica'],ust:['Medicina Veterinaria','Psicología Advance'],umag:['Agronomía','Técnico de Nivel Superior en Acuicultura'],
  iacc:['Construcción Civil'],usek:['Obstetricia y Neonatología'],umc:['Derecho'],ipst:['Analista Programador']};
for(const [u,n] of Object.entries(ESPERADO)){
  const l=run('CARRERAS_DECLARABLES.'+u);
  assert.ok(run(`tenantsVisibles().some(([codigo])=>codigo==='${u}')`),u+' se ofrece al elegir universidad');
  assert.equal(l.length,n,u+': cantidad');
  assert.equal(new Set(l.map(c=>c.n.toLowerCase())).size,l.length,u+': sin repetidos');
  for(const c of l){
    assert.equal(c.n,c.n.normalize('NFC').trim(),u+': '+c.n);
    assert.ok(c.n.length<=120&&!/\s{2}|[|»<>]|^Carrera de|Admisión|Universidad/.test(c.n),u+' trae restos de la página: '+c.n);
    if(u!=='ucn')assert.ok(!c.malla,u+': '+c.n+' no tiene malla cargada');
    assert.ok(!/Prosecución|Continuidad|Programa Especial/.test(c.n),u+': fuera los programas para titulados: '+c.n);
  }
  for(const t of TRAE[u])assert.ok(run(`carrerasDeclarables('${u}')`).some(c=>c.n===t),u+' trae '+t);
}
// Cuenta sintética de antes: carrera escrita a mano, un ramo y una nota.
const anterior=plain(ctx.normalize({tenant:'ust',carrera:null,carreraNombre:'Derecho UST (escrita a mano)',onboardingDone:true,careerSemestre:3,
  ramos:[{id:'s-1',nombre:'Ramo Sintético',color:'#223C6A',creditos:null,seccion:null,origen:null,
    categorias:[{id:'c-1',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'n-1',nombre:'Prueba',valor:5.4,peso:1}]}],gates:[]}],historial:[]}));
const guardado=JSON.stringify(anterior);ctx.anterior=anterior;run('S=normalize(anterior)');
assert.deepEqual(plain(run('S')),JSON.parse(guardado),'normalizar no toca carrera, ramos ni notas');
assert.equal(ctx.ramoAvg(run('S.ramos[0]')),5.4);
console.log('OK listas 2027: '+Object.values(ESPERADO).reduce((a,b)=>a+b)+' carreras en '+Object.keys(ESPERADO).length+' instituciones');
