// Conversor de un archivo de secciones UC a SQL (carga a mano de 2027-1).
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert'),{spawnSync}=require('child_process');
const raiz=path.join(__dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'secciones-'));
const s=(x={})=>({periodo:'2027-1',nrc:1,sigla:'ZZZ100',seccion:1,nombre:"Curso d'Prueba",profesores:['Ejemplo Ana'],campus:'Oriente',creditos:10,vacantes_total:5,vacantes_disponibles:2,horario:[{raw:['L-W:2,3','CLAS','A1']}],...x});
function correr(secciones,maximo){
  for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));
  const j=path.join(dir,'a.json');fs.writeFileSync(j,JSON.stringify({periodos:[{periodo:'2027-1',secciones}]}));
  const r=spawnSync(process.execPath,['bin/secciones-uc-a-sql.js',raiz,path.join(dir,'o.sql'),j],{cwd:raiz,encoding:'utf8',env:{...process.env,MAXIMO:String(maximo||'')}});
  return {...r,partes:fs.readdirSync(dir).filter(f=>f.endsWith('.sql')).sort().map(f=>fs.readFileSync(path.join(dir,f),'utf8'))};
}
try{
  let r=correr([s(),s({nrc:2,sigla:'ZZZ200',profesores:[],horario:[]})]);
  assert.equal(r.status,0,r.stderr);
  const sql=r.partes.join('\n');
  assert.ok(sql.includes('[["L","W"],2,"CLAS","A1"],[["L","W"],3,"CLAS","A1"]'),'cada módulo queda aparte');
  assert.ok(sql.includes("Curso d''Prueba"),'el apóstrofo va escapado');
  assert.ok(sql.includes(',null,null,null,'),'lo que no vino queda sin dato, no en «no»');
  assert.ok(!/\bdelete\b|vigente=false/i.test(sql),'no da de baja nada');
  r=correr(Array.from({length:20},(_,i)=>s({nrc:i+1,sigla:'ZZZ'+(100+i)})),600);
  assert.ok(r.partes.length>3&&r.partes.every(p=>/^begin;$/m.test(p)&&/^commit;$/m.test(p)),'cada parte es su propia transacción');
  for(const mala of [{horario:[{raw:['X:2','CLAS','A1']}]},{vacantes_disponibles:9},{periodo:'2026-2'}]){
    r=correr([s(),s({nrc:2,...mala})]);
    assert.ok(r.status===1&&!r.partes.length,'ante una fila mala no escribe nada');
  }
  assert.ok(!/reserva/.test(sql),'sin reservas leídas no nombra sus columnas');
  const R=(detalle,total,disponibles)=>({detalle,total,ocupadas:total-disponibles,disponibles});
  r=correr([s({vacantes_total:9,vacantes_disponibles:8,vacantes_reservadas:[R('Vacantes libres',4,4),R('Escuela Inventada',5,4)]}),
    s({nrc:2,vacantes_reservadas:[]}),s({nrc:3,vacantes_reservadas:null}),s({nrc:4,vacantes_reservadas:[R('Escuela Inventada',9,3)]})]);
  assert.equal(r.status,0,r.stderr);
  const filas=JSON.parse(/jsonb_array_elements\('(\[\[.*?\]\])'::jsonb\) e\n/.exec(r.partes.join('\n'))[1].replace(/''/g,"'")).map(f=>f.slice(-2));
  assert.deepEqual(filas[0][0],[R('Escuela Inventada',5,4)],'las vacantes libres no son una reserva');
  assert.ok(filas[0][1],'la reserva lleva su hora');
  assert.deepEqual(filas[1][0],[],'consultada y sin reservas');
  assert.deepEqual([filas[2],filas[3]],[[null,null],[null,null]],'no consultada, o que no cuadra con los cupos: sin dato');
  assert.ok(/no cuadran.*ZZZ100-1/.test(r.stdout));
  console.log('ok secciones-uc-a-sql');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
