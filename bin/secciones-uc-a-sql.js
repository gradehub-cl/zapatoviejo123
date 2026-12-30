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
// Reservas por escuela: null si no se leyó o si no cuadra con los cupos de la
// sección, nunca un «sin reservas» inventado. La fila de vacantes libres no es reserva.
const malReservas=[];
const reservasDe=s=>{
  const r=s.vacantes_reservadas;
  if(!Array.isArray(r))return null;
  const n=x=>Number.isInteger(x)&&x>=0,lista=r.filter(x=>!/^(vacantes\s+)?libres?$/i.test(String(x?.detalle||'').trim()));
  if(lista.every(x=>x&&String(x.detalle||'').trim()&&n(x.total)&&n(x.disponibles)&&x.disponibles<=x.total)&&lista.reduce((a,x)=>a+x.disponibles,0)<=s.vacantes_disponibles)
    return lista.map(x=>({detalle:String(x.detalle).replace(/\s+/g,' ').trim().slice(0,120),total:x.total,ocupadas:n(x.ocupadas)?x.ocupadas:x.total-x.disponibles,disponibles:x.disponibles}));
  malReservas.push(s.sigla+'-'+s.seccion);return null;
};
for(const f of entradas){
  let filas,visto=fs.statSync(f).mtime.toISOString();
  if(f.endsWith('.json')){
    const j=JSON.parse(fs.readFileSync(f,'utf8'));
    const uno=j.periodos?j.periodos.find(p=>p.periodo===PERIODO):j;
    if(uno?.periodo!==PERIODO)throw Error(f+': no trae '+PERIODO);
    filas=uno.secciones;visto=j.fecha||visto;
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
      retirable:s.retirable??null,ingles:s.ingles??null,aprobacion_especial:s.aprobacion_especial??null,vista_por_ultima_vez:visto,vigente:true,vacantes_reservadas:reservasDe(s),reservas_vistas:null};
    if(fila.vacantes_reservadas)fila.reservas_vistas=visto;
    if(!/^[A-Z][A-Z0-9_]{2,11}$/.test(fila.sigla)||!fila.nombre||fila.nombre.length>200||!fila.campus||!fila.nrc||!fila.seccion||fila.creditos>1000||fila.vacantes_disponibles>fila.vacantes_total)throw Error('campo fuera de rango');
    if(s.area_fg)areas.set(s.sigla,s.area_fg);
    const ya=porNrc.get(fila.nrc);
    if(ya&&ya.sigla!==fila.sigla)throw Error('NRC repetido con otra sigla');
    const [nueva,vieja]=!ya||ya.vista_por_ultima_vez<=visto?[fila,ya]:[ya,fila];
    if(vieja)for(const k of ['formato','retirable','ingles','aprobacion_especial'])if(nueva[k]===null||nueva[k]==='')nueva[k]=vieja[k];
    if(vieja&&!nueva.vacantes_reservadas)Object.assign(nueva,{vacantes_reservadas:vieja.vacantes_reservadas,reservas_vistas:vieja.reservas_vistas});
    porNrc.set(fila.nrc,nueva);
  }catch(e){errores.push(`NRC ${s.nrc}: ${e.message}`);}}
  console.log(`${path.basename(f)}: ${filas.length}`);
}
if(errores.length||!porNrc.size){console.error('No se escribe nada:\n'+errores.slice(0,20).join('\n'));process.exit(1);}
// Compacto y en partes: la API de Supabase corta los envíos de varios MB. Cada
// parte es una transacción propia y reaplicable; el orden no importa.
const MAXIMO=Number(process.env.MAXIMO)||800e3,filas=[...porNrc.values()].sort((a,b)=>a.sigla<b.sigla?-1:a.sigla>b.sigla?1:a.nrc-b.nrc);
// Sin ninguna reserva leída no se nombran sus columnas.
const conReservas=filas.filter(f=>f.vacantes_reservadas).length;
const cols=Object.keys(filas[0]).filter(c=>conReservas||!/reserva/.test(c)),cortas=cols.filter(c=>c!=='periodo'&&c!=='vigente'),tipos={nrc:'integer',seccion:'integer',creditos:'integer',vacantes_total:'integer',vacantes_disponibles:'integer',retirable:'boolean',ingles:'boolean',aprobacion_especial:'boolean',vista_por_ultima_vez:'timestamptz',reservas_vistas:'timestamptz'};
const compacta=f=>cortas.map(c=>c==='horario'?f.horario.map(h=>[h.dias,h.modulo,h.tipo,h.sala]):f[c]);
const larga=(c,i)=>c==='profesores'?`array(select jsonb_array_elements_text(e->${i}))`
  :c==='horario'?`coalesce((select jsonb_agg(jsonb_build_object('dias',h->0,'modulo',h->1,'tipo',h->2,'sala',h->3) order by n) from jsonb_array_elements(e->${i}) with ordinality as x(h,n)),'[]'::jsonb)`
  :c==='vacantes_reservadas'?`nullif(e->${i},'null'::jsonb)`
  :tipos[c]?`(e->>${i})::${tipos[c]}`:`e->>${i}`;
const cursos=[...new Map(filas.map(f=>[f.sigla,[f.sigla,f.nombre,f.creditos,busquedaDe(f.nombre)]])).values()];
const nuevo=c=>c==='formato'?`coalesce(nullif(excluded.formato,''),t.formato)`:/^(retirable|ingles|aprobacion_especial|vacantes_reservadas|reservas_vistas)$/.test(c)?`coalesce(excluded.${c},t.${c})`:'excluded.'+c;
const partir=xs=>{const out=[[]];let n=0;for(const x of xs){const t=JSON.stringify(x).replace(/'/g,"''"),b=Buffer.byteLength(t)+1;if(n+b>MAXIMO){out.push([]);n=0;}out.at(-1).push(t);n+=b;}return out.map(p=>`'[${p.join(',')}]'::jsonb`);};
const cuerpos=[...partir(filas.map(compacta)).map(p=>`insert into public.catalogo_uc_secciones as t(${['periodo',...cortas,'vigente'].join(',')})
select '${PERIODO}',${cortas.map(larga).join(',')},true
from jsonb_array_elements(${p}) e
on conflict(periodo,nrc) do update set ${cols.slice(2).map(c=>`${c}=${nuevo(c)}`).join(',')}
where t.vista_por_ultima_vez<=excluded.vista_por_ultima_vez;`),
...partir(cursos).map(p=>`insert into public.catalogo_uc(sigla,nombre,creditos,busqueda)
select e->>0,e->>1,(e->>2)::integer,e->>3 from jsonb_array_elements(${p}) e
on conflict(sigla) do nothing;`)];
cuerpos.forEach((q,i)=>{
  const f=salida.replace(/\.sql$/,`_${i+1}.sql`);
  fs.writeFileSync(f,`-- Secciones UC ${PERIODO}, parte ${i+1} de ${cuerpos.length}. Solo agrega o actualiza. NO subir al repo.
begin;
select pg_advisory_xact_lock(hashtext('catalogo_uc_secciones'),hashtext('${PERIODO}'));
alter table public.catalogo_uc_secciones alter column retirable drop not null,alter column ingles drop not null,alter column aprobacion_especial drop not null;
${q}
commit;
`);
  console.log(path.basename(f),Math.round(fs.statSync(f).size/1000)+' KB');
});
if(malReservas.length)console.log(`Reservas que no cuadran, quedan sin dato: ${malReservas.length} (${malReservas.slice(0,8).join(', ')})`);
console.log(`${conReservas} secciones con reservas leídas (necesitan supabase/catalogo_uc_secciones.sql del 2026-12-30)`);
console.log(`${filas.length} secciones, ${cursos.length} ramos, ${areas.size} siglas con área · con MAT1610: ${cursos.some(c=>c[0]==='MAT1610')?'sí':'NO'}`);
