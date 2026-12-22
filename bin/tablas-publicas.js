#!/usr/bin/env node
// Escribe las tablas fijas de las páginas públicas. Van en el HTML, no por
// JavaScript, para que Google y quien no espera el script las lean. Los números
// salen del motor: tests/paginas-publicas.test.js falla si alguien los edita a
// mano o si el motor cambia y no se vuelve a correr esto.
//
//   node bin/tablas-publicas.js
const fs=require('node:fs'),path=require('node:path');
const raiz=path.join(__dirname,'..');

function motor(){
  const src=path.join(raiz,'engine.js');
  Object.assign(globalThis,require(src));
  require(path.join(raiz,'calculadoras.js'));
  return globalThis.GHCalc;
}

function tablaExamen(){
  const G=motor(),pesos=[20,25,30,40,50,60];
  const filas=[];
  for(let p=30;p<=54;p+=2){
    const celdas=pesos.map(w=>{
      const r=G.examen({presentacion:p/10,peso:w});
      return r.alcanza?`<td data-p="${p/10}" data-w="${w}">${G.coma(r.necesaria,1)}</td>`
        :`<td class="no" data-p="${p/10}" data-w="${w}"><span aria-hidden="true">–</span><span class="oculto">no alcanza</span></td>`;
    });
    filas.push(`<tr><th scope="row">${G.coma(p/10,1)}</th>${celdas.join('')}</tr>`);
  }
  return `<table><thead><tr><th scope="col"><span class="oculto">Presentación</span></th>${pesos.map(w=>`<th scope="col">${w}%</th>`).join('')}</tr></thead><tbody>\n${filas.join('\n')}\n</tbody></table>`;
}

// Cuántos puntos enteros hacen falta para cada nota, según el total de la prueba.
function tablaEscala(exigencia){
  const G=motor(),notas=[3,4,5,6,7],totales=[10,20,25,30,40,50,60,80,100];
  const minimo=(total,meta)=>{
    for(let x=0;x<=total;x++)if(gh_notaDesdePuntaje(x,total,{exigencia}).nota>=meta)return x;
  };
  return `<table><thead><tr><th scope="col">Total</th>${notas.map(n=>`<th scope="col">${G.coma(n,1)}</th>`).join('')}</tr></thead><tbody>\n`+
    totales.map(t=>`<tr><th scope="row">${t} puntos</th>${notas.map(n=>`<td>${minimo(t,n)}</td>`).join('')}</tr>`).join('\n')+'\n</tbody></table>';
}

const TABLAS=[
  ['nota-examen.html','tabla-examen',tablaExamen],
  ['calculadora.html','tabla-60',()=>tablaEscala(.6)],
  ['calculadora.html','tabla-50',()=>tablaEscala(.5)],
];

function poner(texto,marca,tabla){
  const re=new RegExp(`(<!-- ${marca}:inicio[^>]*-->\\n)[\\s\\S]*?(<!-- ${marca}:fin -->)`);
  if(!re.test(texto))throw new Error('falta la marca '+marca);
  return texto.replace(re,(_,a,b)=>a+tabla+'\n'+b);
}
// Cada página con sus tablas al día, sin escribir nada.
function paginas(){
  const salida={};
  for(const [archivo,marca,armar] of TABLAS){
    const antes=salida[archivo]??fs.readFileSync(path.join(raiz,archivo),'utf8');
    salida[archivo]=poner(antes,marca,armar());
  }
  return salida;
}

if(require.main===module)for(const [archivo,texto] of Object.entries(paginas())){fs.writeFileSync(path.join(raiz,archivo),texto);console.log(archivo+' al día');}
module.exports={paginas};
