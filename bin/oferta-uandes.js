#!/usr/bin/env node
// Arma oferta-uandes.js con las secciones (NRC) que publica la Facultad de
// Ciencias Económicas y Empresariales de la UAndes para la toma de ramos:
// https://uandesfcee.github.io/Asignaturas202710/ (se actualiza sola desde la
// planilla de coordinación de secciones de la facultad).
//
//   node bin/oferta-uandes.js                    # descarga y escribe
//   node bin/oferta-uandes.js horario.html toma.html   # desde archivos ya bajados
//
// Solo datos de hecho de cada sección: NRC, sigla, sección, nombre, créditos,
// profesores, cátedras y ayudantía, programas y examen. El horario de pruebas
// no entra a la grilla (la página tampoco lo cuenta como tope). Una sección
// cuyos horarios no calzan con los módulos de 50 minutos de la UAndes (08:30,
// 09:30… terminan a las :20) queda sin ese bloque y se avisa abajo.
// «Sin cupos» sale de la lista que la facultad publica en Toma de Ramos.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');

const BASE='https://raw.githubusercontent.com/uandesfcee/Asignaturas202710/main/';
const FUENTE='https://uandesfcee.github.io/Asignaturas202710/';
const PERIODO='2027-1';
const SALIDA=path.join(__dirname,'..','oferta-uandes.js');
const SIGLA_RE=/^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$/;
const DIAS={LUNES:'L',MARTES:'M','MIÉRCOLES':'W',MIERCOLES:'W',JUEVES:'J',VIERNES:'V','SÁBADO':'S',SABADO:'S'};
// Programa de la planilla → texto para la persona.
const PROGRAMAS={MN:'Ing. Comercial, malla nueva',MA:'Ing. Comercial, malla antigua',EAI:'International Business'};

async function leer(arg,archivo){
  if(arg)return fs.readFileSync(arg,'utf8');
  const r=await fetch(BASE+archivo);
  if(!r.ok)throw new Error(`${archivo}: HTTP ${r.status}`);
  return r.text();
}
const normal=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// «ALGEBRA LINEAL S1» → sin el sufijo de sección.
const sinSufijo=s=>String(s||'').replace(/\s+S\d$/,'').trim();
const MENORES=new Set(['de','del','la','las','el','los','y','e','en','a','al','para','con','por','o','u']);
function tipoOracion(s){
  return String(s||'').toLowerCase().split(/\s+/).filter(Boolean).map((p,i)=>{
    if(/^(i{1,3}|iv|v|vi{0,3}|ix|x)$/.test(p))return p.toUpperCase();
    if(i&&MENORES.has(p))return p;
    return p.charAt(0).toUpperCase()+p.slice(1);
  }).join(' ');
}
// «ZAÑARTU/NAVARRO MARIO» → «Mario Zañartu Navarro». Sin informar → nada.
function profesor(s){
  s=String(s||'').trim();
  if(!s||/por confirmar|sin profesor|no tiene/i.test(s))return '';
  const m=/^([^\s/]+)\/(\S+)\s+(.+)$/.exec(s);
  const orden=m?`${m[3]} ${m[1]} ${m[2]}`:s.replace('/',' ');
  return tipoOracion(orden);
}
// ['MARTES','17:30 -19:20'] → {dias:['M'],modulos:[10,11]} o null si no hay o no calza.
function bloque(par,avisos,quien){
  const [dia,horas]=Array.isArray(par)?par:[];
  if(!dia||/NO TIENE/i.test(dia)||!horas)return null;
  const d=DIAS[String(dia).toUpperCase().trim()];
  const m=/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/.exec(String(horas).trim());
  if(!d||!m||m[2]!=='30'||m[4]!=='20'||Number(m[3])<=Number(m[1])){avisos.push(`${quien}: «${dia} ${horas}» no calza con los módulos`);return null;}
  const desde=Number(m[1])-7,hasta=Number(m[3])-8;
  if(desde<1||hasta>13){avisos.push(`${quien}: «${dia} ${horas}» fuera de los módulos`);return null;}
  const modulos=[];for(let x=desde;x<=hasta;x++)modulos.push(x);
  return {dia:d,modulos};
}
function examen(ex){
  const m=/^(\d{2})-(\d{2})-(\d{4})$/.exec(String((ex||[])[0]||'').trim());
  return m?`${m[3]}-${m[2]}-${m[1]}`:null;
}

async function main(){
  const [htmlHorario,htmlToma]=await Promise.all([leer(process.argv[2],'index.html'),leer(process.argv[3],'tomaderamos/index.html')]);
  const m=/const DATA=(\[[\s\S]*?\]);\n/.exec(htmlHorario);
  if(!m)throw new Error('No encontré los datos en la página: cambió el formato.');
  const datos=JSON.parse(m[1]);
  // NRC sin cupos: «NRC 8366, 8367 (Malla nueva)» en la sección «Cursos sin cupos».
  const texto=htmlToma.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  // Desde «Ver secciones (32 NRC)» hasta el título que sigue: todo número ahí es un NRC.
  const sinCupos=new Set();
  const iSin=texto.search(/sin cupos disponibles/i);
  const lista=iSin<0?null:/Ver secciones \(\d+ NRC\)([\s\S]*?)(?:Electivos|Fecha de toma|$)/.exec(texto.slice(iSin));
  if(lista)for(const n of lista[1].match(/\b\d{3,5}\b/g)||[])sinCupos.add(Number(n));
  // Nombres bonitos de las mallas de la app (con tildes), cuando el nombre calza.
  const ctx={};vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','mallas-uandes.js'),'utf8')+';globalThis.M=MALLAS_UANDES_EXTRA;',ctx);
  const bonitos=new Map();
  for(const c of ['COM-UA','UA-INTERNATIONAL-BUSINESS','UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL'])
    for(const l of Object.values(ctx.M[c]||{}))for(const n of l)bonitos.set(normal(n),n);

  const avisos=[],fuera=[],secciones=[];
  for(const x of datos){
    const quien=`NRC ${x.nrc} ${x.sigla}`;
    const nrc=Number(x.nrc),seccion=Number(x.sec);
    if(!SIGLA_RE.test(x.sigla)||!Number.isInteger(nrc)||nrc<1||!Number.isInteger(seccion)||seccion<1){fuera.push(`${quien} (sigla o sección no válida)`);continue;}
    const programas=String(x.prog||'').split('/').map(s=>s.trim()).filter(p=>PROGRAMAS[p]);
    if(!programas.length){fuera.push(`${quien} (programa ${x.prog})`);continue;}
    const crudo=sinSufijo(x.curso);
    const horario=[];
    for(const [k,tipo] of [['c1','CLAS'],['c2','CLAS'],['ay','AYU']]){
      const b=bloque(x[k],avisos,quien);
      if(!b)continue;
      for(const modulo of b.modulos)if(!horario.some(h=>h.tipo===tipo&&h.modulo===modulo&&h.dias.includes(b.dia)))horario.push({tipo,dias:[b.dia],modulo});
    }
    if(!horario.length){fuera.push(`${quien} (sin horario)`);continue;}
    const fila={nrc,sigla:x.sigla,seccion,nombre:bonitos.get(normal(crudo))||tipoOracion(crudo),
      creditos:Number.isInteger(x.cr)?x.cr:null,
      profesores:[profesor(x.prof1),profesor(x.prof2)].filter(Boolean),
      programas,horario};
    if(sinCupos.has(nrc))fila.sinCupos=true;
    const e=examen(x.ex);if(e)fila.examen=e;
    const req=(Array.isArray(x.req)?x.req:[]).map(r=>String(r).trim()).filter(Boolean).slice(0,6);
    if(req.length)fila.requisitos=req;
    secciones.push(fila);
  }
  secciones.sort((a,b)=>a.sigla.localeCompare(b.sigla)||a.seccion-b.seccion||a.nrc-b.nrc);
  const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Santiago'});
  const salida=`// GENERADO por bin/oferta-uandes.js el ${hoy}: no editar a mano.
// Secciones (NRC) de ${PERIODO} que publica la Facultad de Ciencias Económicas
// y Empresariales de la UAndes para la toma de ramos: ${FUENTE}
// La facultad puede cambiarlas; el armador lo dice y enlaza la página.
// Se carga BAJO DEMANDA (ofertaSeccionesCargar), solo en el armador de quien
// estudia Ing. Comercial o International Business en la UAndes.
// Módulos de 50 minutos: 1 = 08:30–09:20 … 13 = 20:30–21:20 (BLOQUES_HORARIO.uandes).
var OFERTA_UANDES=${JSON.stringify({periodo:PERIODO,fuente:FUENTE,actualizada:hoy,programas:PROGRAMAS,secciones})};
`;
  fs.writeFileSync(SALIDA,salida);
  console.log(`${secciones.length} secciones de ${new Set(secciones.map(s=>s.sigla)).size} ramos, ${sinCupos.size} NRC sin cupos → ${path.relative(process.cwd(),SALIDA)}`);
  if(fuera.length)console.log('Quedan fuera:\n  '+fuera.join('\n  '));
  if(avisos.length)console.log('Bloques que no calzan:\n  '+avisos.join('\n  '));
}
main().catch(e=>{console.error(e.message);process.exit(1);});
