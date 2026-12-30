#!/usr/bin/env node
// Archivo 2027-1 de Lucas (.json) y páginas guardadas (.html) → SQL para catalogo_uc_secciones.
//   node bin/secciones-uc-a-sql.js <repo> <salida.sql> <archivo.json|pagina.html> [más archivos]
// No consulta a la UC ni a Supabase. Solo agrega o actualiza: no da de baja nada.
// Lo que el archivo no trae (modalidad, retiro, inglés, aprobación) queda vacío
// o null, nunca un «no» inventado. La salida trae profes sin filtro: NO va al repo.
const fs=require('fs'),path=require('path');
const [repo,salida,...entradas]=process.argv.slice(2),PERIODO='2027-1';
if(!entradas.length){console.error('Uso: node bin/secciones-uc-a-sql.js <repo> <salida.sql> <archivo> […]');process.exit(2);}
const {parsearBuscacursos}=require(path.resolve(repo,'bin/buscacursos-uc.js'));
const {busquedaDe}=require(path.resolve(repo,'bin/catalogo-uc-csv.js'));
const errores=[],porNrc=new Map(),areas=new Map(),SIN=/^(\(?Sin Profesores\)?|Sin informar|Por Fijar|Dirección Docente)$/i;
const horarioDe=h=>h.flatMap(x=>{
  if(!Array.isArray(x.raw)||x.raw.length!==3)throw Error('horario con otra forma');
  const [cuando,tipo,sala]=x.raw.map(v=>String(v).trim()),m=cuando.match(/^([LMWJVSD](?:-[LMWJVSD])*)?:(\d+(?:,\d+)*)?$/);
  if(!m)throw Error('horario ilegible «'+cuando+'»');
  return (m[2]?m[2].split(','):[null]).map(n=>({dias:m[1]?m[1].split('-'):[],modulo:n===null?null:Number(n),tipo,sala}));
});
for(const f of entradas){
  let filas,visto=fs.statSync(f).mtime.toISOString();
  if(f.endsWith('.json')){
    const j=JSON.parse(fs.readFileSync(f,'utf8'));
    if(j.periodo!==PERIODO)throw Error(f+': período '+j.periodo);
    filas=j.secciones;visto=j.fecha||visto;
  }else{
    const r=parsearBuscacursos(fs.readFileSync(f,'utf8'));
    if(r.periodoSeleccionado!==PERIODO)throw Error(f+': período '+r.periodoSeleccionado);
    if(r.recortado)errores.push(f+': resultados recortados');
    filas=r.secciones;
  }
  for(const s of filas){try{
    if(s.periodo&&s.periodo!==PERIODO)throw Error('período '+s.periodo);
    const horario=f.endsWith('.json')&&s.horario.some(h=>h.raw)?horarioDe(s.horario):s.horario,ent=k=>{if(!Number.isInteger(s[k])||s[k]<0)throw Error(k);return s[k];};
    const fila={periodo:PERIODO,nrc:ent('nrc'),sigla:s.sigla,seccion:ent('seccion'),nombre:s.nombre,profesores:[...new Set(s.profesores)].filter(p=>p&&!SIN.test(p)),campus:s.campus,
      formato:s.formato||'',creditos:ent('creditos'),vacantes_total:ent('vacantes_total'),vacantes_disponibles:ent('vacantes_disponibles'),horario,
      retirable:s.retirable??null,ingles:s.ingles??null,aprobacion_especial:s.aprobacion_especial??null,vista_por_ultima_vez:visto,vigente:true};
    if(!/^[A-Z][A-Z0-9_]{2,11}$/.test(fila.sigla)||!fila.nombre||fila.nombre.length>200||!fila.campus||!fila.nrc||!fila.seccion||fila.creditos>1000||fila.vacantes_disponibles>fila.vacantes_total)throw Error('campo fuera de rango');
    if(s.area_fg)areas.set(s.sigla,s.area_fg);
    const ya=porNrc.get(fila.nrc);
    if(ya&&ya.sigla!==fila.sigla)throw Error('NRC repetido con otra sigla');
    const [nueva,vieja]=!ya||ya.vista_por_ultima_vez<=visto?[fila,ya]:[ya,fila];
    if(vieja)for(const k of ['formato','retirable','ingles','aprobacion_especial'])if(nueva[k]===null||nueva[k]==='')nueva[k]=vieja[k];
    porNrc.set(fila.nrc,nueva);
  }catch(e){errores.push(`NRC ${s.nrc}: ${e.message}`);}}
  console.log(`${path.basename(f)}: ${filas.length}`);
}
if(errores.length||!porNrc.size){console.error('No se escribe nada:\n'+errores.slice(0,20).join('\n'));process.exit(1);}
const filas=[...porNrc.values()],lit=x=>`'${JSON.stringify(x).replace(/'/g,"''")}'::jsonb`,cols=Object.keys(filas[0]);
const cursos=[...new Map(filas.map(f=>[f.sigla,{sigla:f.sigla,nombre:f.nombre,creditos:f.creditos,busqueda:busquedaDe(f.nombre)}])).values()];
const nuevo=c=>c==='formato'?`coalesce(nullif(excluded.formato,''),t.formato)`:/^(retirable|ingles|aprobacion_especial)$/.test(c)?`coalesce(excluded.${c},t.${c})`:'excluded.'+c;
fs.writeFileSync(salida,`-- Secciones UC ${PERIODO}. Solo agrega o actualiza. Reaplicable. NO subir al repo.
begin;
select pg_advisory_xact_lock(hashtext('catalogo_uc_secciones'),hashtext('${PERIODO}'));
alter table public.catalogo_uc_secciones alter column retirable drop not null,alter column ingles drop not null,alter column aprobacion_especial drop not null;
insert into public.catalogo_uc_secciones as t(${cols.join(',')})
select ${cols.map(c=>'e.'+c).join(',')}
from jsonb_populate_recordset(null::public.catalogo_uc_secciones,${lit(filas)}) e
on conflict(periodo,nrc) do update set ${cols.slice(2).map(c=>`${c}=${nuevo(c)}`).join(',')}
where t.vista_por_ultima_vez<=excluded.vista_por_ultima_vez;
insert into public.catalogo_uc(sigla,nombre,creditos,busqueda)
select e.sigla,e.nombre,e.creditos,e.busqueda from jsonb_populate_recordset(null::public.catalogo_uc,${lit(cursos)}) e
on conflict(sigla) do nothing;
commit;
`);
console.log(`${filas.length} secciones, ${cursos.length} ramos, ${areas.size} siglas con área · con MAT1610: ${porNrc.size&&cursos.some(c=>c.sigla==='MAT1610')?'sí':'NO'}`);
