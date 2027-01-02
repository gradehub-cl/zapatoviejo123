#!/usr/bin/env node
// Arma oferta-fen.js con las secciones que muestra «Mi Hurario», la página de
// la Secretaría de Estudios de la FEN (U. de Chile) para armar el horario:
// https://mihurario.fen.uchile.cl/ (pide la clave de la facultad).
//
//   node bin/oferta-fen.js secciones.txt
//
// El texto sale de la página abierta por una persona de Ing. Comercial, en «Ver
// todos los cursos». Tres listas, una línea por dato y campos separados por «|»:
//   @@S  sigla|sección|nombre|créditos|área|pre o post|categoría|en|X|profes|bloques
//        («X»: sin vacantes para Ing. Comercial; bloque CM1 = cátedra martes 1)
//   @@E  sigla/sección|martes 4 de mayo|12:00|15:00   (solemne)
//   @@R  sigla|requisito,requisito
// Solo datos de cada sección; nada de quien tenía la página abierta. La
// categoría no se usa: depende de la carrera y mención de esa persona.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),FUENTE='https://mihurario.fen.uchile.cl/',PERIODO='2027-1';
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const normal=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const MENORES=new Set(['de','del','la','las','el','los','y','e','en','a','al','para','con','por','o','u','of','and','the','in']);
const tipoOracion=s=>String(s||'').toLowerCase().split(/\s+/).filter(Boolean).map((p,i)=>
  /^(i{1,3}|iv|v|vi{0,3}):?$/.test(p)?p.toUpperCase():i&&MENORES.has(p)?p:p.replace(/(^|[-/("])(\p{L})/gu,(x,a,b)=>a+b.toUpperCase())).join(' ').replace(/\b(Afe|Cfa)\b/g,x=>x.toUpperCase());
const sinPrefijo=s=>s.replace(/^EN(?=[A-Z]{3}\d)/,'');
// Un número propio y estable por sección (la FEN no usa NRC): sale de la sigla y
// la sección, así el plan guardado la reconoce tras actualizar el archivo.
function idSeccion(sigla,seccion){
  let h=2166136261;
  for(const c of `${sigla}/${seccion}`)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  return 100000000+h%899999999;
}
function parte(texto,a,b){return texto.split(a+'\n')[1].split('\n'+b)[0].split('\n').filter(Boolean).map(l=>l.split('|'));}
function main(){
  const texto=fs.readFileSync(process.argv[2],'utf8').replace(/\r/g,'');
  const filas=parte(texto,'@@S','@@E'),solemnes=new Map(),requisitos=new Map(parte(texto,'@@R','@@FIN').map(([s,r])=>[sinPrefijo(s),r.split(',').map(sinPrefijo)]));
  for(const [clave,dia,inicio,fin] of parte(texto,'@@E','@@R')){
    const m=/(\d{1,2}) de (\p{L}+)$/u.exec(dia),mes=m?MESES.indexOf(m[2])+1:0;
    if(!mes)throw new Error('Fecha que no entiendo: '+dia);
    const dos=n=>String(n).padStart(2,'0');
    solemnes.set(sinPrefijo(clave),{fecha:`${PERIODO.slice(0,4)}-${dos(mes)}-${dos(m[1])}`,inicio,fin});
  }
  // El nombre que ya usa la app para esa sigla; si no, el de la malla con tildes.
  const ctx={};vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(raiz,'data.js'),'utf8')+';globalThis.C=CREDITOS_FEN;globalThis.M=MALLA;',ctx);
  const porSigla=new Map(Object.entries(ctx.C).filter(([,v])=>v[1]).map(([n,v])=>[v[1],n]).reverse()),deMalla=new Map();
  for(const c of Object.values(ctx.M))for(const l of Object.values(c))for(const n of l)deMalla.set(normal(n),n);
  const nombres=new Map(filas.map(f=>[sinPrefijo(f[0]),porSigla.get(sinPrefijo(f[0]))||deMalla.get(normal(f[2]))||tipoOracion(f[2])]));
  const fuera=[],secciones=[],ids=new Set();
  for(const [crudo,sec,,cr,,,,,sinIC,profes,bloques] of filas){
    const sigla=sinPrefijo(crudo),seccion=Number(sec);
    if(!/^[A-Z]{3}[0-9]{3,4}$/.test(sigla)||!Number.isInteger(seccion)||seccion<1)throw new Error('Sección no válida: '+crudo+'/'+sec);
    const horario=(bloques||'').split(',').filter(Boolean).map(b=>{
      const m=/^([CA])([LMWJVS])(10|[1-9])$/.exec(b);
      if(!m)throw new Error('Bloque que no entiendo: '+b);
      return {tipo:m[1]==='C'?'CLAS':'AYU',dias:[m[2]],modulo:Number(m[3])};
    });
    if(!horario.length){fuera.push(crudo+'/'+sec);continue;}
    const nrc=idSeccion(sigla,seccion);
    if(ids.has(nrc))throw new Error('Dos secciones con el mismo número: '+crudo);
    ids.add(nrc);
    const s={nrc,sigla,seccion,nombre:nombres.get(sigla),creditos:Number(cr)||null,
      profesores:profes.split(',').map(p=>p.trim()).filter(p=>p&&!/por asignar/i.test(p)).map(tipoOracion),programas:[sinIC?'OTRA':'IC'],horario};
    const sol=solemnes.get(`${sigla}/${sec}`);if(sol)s.solemne=sol;
    const req=(requisitos.get(sigla)||[]).map(r=>nombres.get(r)||porSigla.get(r)||r);if(req.length)s.requisitos=req;
    secciones.push(s);
  }
  secciones.sort((a,b)=>a.sigla.localeCompare(b.sigla)||a.seccion-b.seccion);
  const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Santiago'});
  fs.writeFileSync(path.join(raiz,'oferta-fen.js'),`// GENERADO por bin/oferta-fen.js el ${hoy}: no editar a mano.
// Secciones de ${PERIODO} de «Mi Hurario», Secretaría de Estudios de la FEN
// (U. de Chile): ${FUENTE}. La facultad puede cambiarlas.
// \`nrc\` NO es un NRC: es un número nuestro para distinguir secciones.
// Se carga BAJO DEMANDA (ofertaSeccionesCargar), solo en el armador de la FEN.
var OFERTA_FEN=${JSON.stringify({periodo:PERIODO,fuente:FUENTE,actualizada:hoy,programas:{IC:'',OTRA:'Sin vacantes para Ingeniería Comercial'},secciones})};
`);
  console.log(`${secciones.length} secciones de ${new Set(secciones.map(s=>s.sigla)).size} ramos → oferta-fen.js`);
  if(fuera.length)console.log('Sin horario, quedan fuera: '+fuera.join(', '));
}
main();
