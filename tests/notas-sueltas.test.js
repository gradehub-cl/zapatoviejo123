// Notas anotadas sin saber su porcentaje (`r.notasSueltas`). Lo que no puede
// fallar: que ninguna versión ni sincronización pierda una nota, que ninguna
// entre dos veces al promedio y que no se diga cuánto necesitas mientras
// quede una sin ubicar.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
let ok=0,fail=0;
const chk=(n,c,d)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n,d===undefined?'':JSON.stringify(d));}};
const copia=x=>JSON.parse(JSON.stringify(x));
const nada=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:nada(),apply:()=>nada(),set:()=>true});
const ctx={console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame(){},Intl,URL,crypto:require('crypto').webcrypto,
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:nada(),navigator:{userAgent:'',onLine:true},location:{href:'http://x/',search:'',hash:'',pathname:'/'},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},fetch:async()=>({ok:false})};
ctx.window=ctx;ctx.globalThis=ctx;ctx.self=ctx;
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','herramientas.js','app-session.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n'),ctx);
const js=s=>vm.runInContext(s,ctx);
const usar=(f,...a)=>{ctx.__a=copia(a);return js(`(${f})(...__a)`);};

const suelta=(id,nombre,valor,x={})=>({id,nombre,valor,editadaEn:'2027-04-01T12:00:00.000Z',...x});
const cat=(id,nombre,peso,x={})=>({id,nombre,peso,directNota:true,notas:[],...x});
const programa=()=>[cat('c1','Certamen 1',25),cat('c2','Certamen 2',25),cat('k','Controles',20,{slots:4}),cat('e','Examen',30)];
const estado=(ramo)=>({tenant:'udd',carrera:null,onboardingDone:true,historial:[],ramos:[{id:'r',nombre:'Ramo Propio Inventado',categorias:[],...ramo}]});
const norma=d=>usar('d=>JSON.parse(JSON.stringify(normalize(d)))',d);
const fusion=(b,l,n)=>usar('(b,l,n)=>JSON.parse(JSON.stringify(normalize(fusionarSync(normalize(b),normalize(l),normalize(n)))))',b,l,n);
const conRamo=(r,f,...a)=>usar(`(d,...a)=>{S=normalize(d);const r=S.ramos[0];return JSON.parse(JSON.stringify((${f})(r,...a)??null));}`,estado(r),...a);
const valoresDe=r=>r.categorias.flatMap(c=>c.notas).filter(n=>n.valor!==null).map(n=>n.valor);

console.log('\n[Guardado]');
{
  const r=norma(estado({notasSueltas:[suelta('a','Certamen 1',5.2,{futuro:'x'}),suelta('b','  ',4.1,{noCuenta:true,editadaEn:'ayer'}),null,'x']})).ramos[0];
  chk('normalize conserva las notas y lo que no conoce',r.notasSueltas.length===2&&r.notasSueltas[0].valor===5.2&&r.notasSueltas[0].futuro==='x',r.notasSueltas);
  chk('repara un nombre vacío y bota una fecha inválida',r.notasSueltas[1].nombre==='Nota'&&r.notasSueltas[1].noCuenta===true&&!('editadaEn' in r.notasSueltas[1]));
  chk('una cuenta que no las usa queda sin el campo',!('notasSueltas' in norma(estado({})).ramos[0]));
  chk('la lista vacía se conserva',Array.isArray(norma(estado({notasSueltas:[]})).ramos[0].notasSueltas));
  chk('un campo dañado no impide cargar',norma(estado({notasSueltas:'roto'})).ramos[0].notasSueltas.length===0);
  chk('no apagan la llegada del programa',norma(estado({notasSueltas:[suelta('a','x',5)]})).ramos[0].categorias.length===0);
  const h=norma({...estado({}),historial:[{id:'h',label:'2026-2',ramos:[{id:'v',nombre:'V',categorias:[],notasSueltas:[suelta('a" onclick="x','P',5)]}]}]}).historial[0].ramos[0];
  chk('en un semestre archivado siguen, con id saneado',h.notasSueltas[0].valor===5&&!/"/.test(h.notasSueltas[0].id),h);
}

console.log('\n[Sincronización]');
{
  const A=suelta('a','Certamen 1',5.2),B=suelta('b','Control 1',4.1);
  let f=fusion(estado({}),estado({notasSueltas:[A]}),estado({notasSueltas:[B]})).ramos[0];
  chk('dos teléfonos anotan distinto: quedan las dos',f.notasSueltas.length===2,f.notasSueltas);
  f=fusion(estado({notasSueltas:[A]}),estado({notasSueltas:[{...A,valor:5.5,editadaEn:'2027-04-02T10:00:00Z'}]}),estado({notasSueltas:[{...A,valor:5.9,editadaEn:'2027-04-03T10:00:00Z'}]})).ramos[0];
  chk('la misma nota corregida en los dos: gana la última',f.notasSueltas.length===1&&f.notasSueltas[0].valor===5.9,f.notasSueltas);

  const ubicado=(r,elecciones)=>conRamo(r,'(r,e)=>{ubicarNotasSueltas(r,e);return r;}',elecciones);
  const base={categorias:programa(),notasSueltas:[A,B]};
  const puesta=ubicado(base,[['a','c1|']]);
  for(const [t,fn] of [['local ubica, nube corrige',(x,y)=>fusion(estado(base),estado(x),estado(y))],['nube ubica, local corrige',(x,y)=>fusion(estado(base),estado(y),estado(x))]]){
    f=fn(puesta,{...base,notasSueltas:[{...A,valor:5.8,editadaEn:'2027-04-09T10:00:00Z'},B]}).ramos[0];
    chk(t+': una sola, ubicada y con el valor nuevo',f.notasSueltas.map(n=>n.id).join()==='b'&&JSON.stringify(valoresDe(f))==='[5.8]',f);
  }
  const otra=ubicado(base,[['a','c2|']]);
  otra.categorias[1].notas[0].ubicadaEn='2099-01-01T00:00:00.000Z';
  f=fusion(estado(base),estado(puesta),estado(otra)).ramos[0];
  chk('ubicada en dos lugares: cuenta una vez, en el último',JSON.stringify(valoresDe(f))==='[5.2]'&&f.categorias[1].notas.length===1,f.categorias);
  chk('fusionar de nuevo no cambia nada',JSON.stringify(fusion(estado(f),estado(f),estado(f)).ramos[0].notasSueltas)===JSON.stringify(f.notasSueltas));

  // Ubicada sobre un lugar que ya tenía fecha: el registro es el del lugar.
  const conFecha=copia(base);conFecha.categorias[3].notas=[{id:'p',nombre:'Examen',valor:null,peso:1,fecha:'2027-07-01'}];
  const enFecha=ubicado(conFecha,[['a','e|']]);
  chk('conserva la fecha del lugar',enFecha.categorias[3].notas[0].id==='p'&&enFecha.categorias[3].notas[0].fecha==='2027-07-01'&&enFecha.categorias[3].notas[0].valor===5.2,enFecha.categorias[3]);
  f=fusion(estado(conFecha),estado(enFecha),estado({...conFecha,notasSueltas:[{...A,valor:6,editadaEn:'2027-04-09T10:00:00Z'},B]})).ramos[0];
  chk('y también se reconoce si el otro teléfono la corrigió',f.notasSueltas.length===1&&JSON.stringify(valoresDe(f))==='[6]',f);

  // Notas DISTINTAS en el mismo lugar: caben una; la otra vuelve a la lista.
  const C=suelta('x','Prueba corta',3.1),dos={categorias:programa(),notasSueltas:[A,C]};
  const enLugar=(r,id,clave,hora)=>{const u=ubicado(r,[[id,clave]]);u.categorias.forEach(c=>c.notas.forEach(n=>{if(n.sueltaId===id)n.ubicadaEn=hora;}));return u;};
  const H1='2027-05-01T10:00:00.000Z',H2='2027-05-01T11:00:00.000Z';
  const fechado=copia(dos);fechado.categorias[0].notas=[{id:'p',nombre:'Certamen 1',valor:null,peso:1,fecha:'2027-07-01'}];
  for(const [t,b,clave] of [['evaluación',dos,'c1|'],['casilla',dos,'k|0'],['lugar con fecha',fechado,'c1|']]){
    const x=enLugar(b,'a',clave,H1),y=enLugar(b,'x',clave,H2);
    for(const [l,n] of [[x,y],[y,x]]){
      f=fusion(estado(b),estado(l),estado(n)).ramos[0];
      const otraVez=fusion(estado(b),estado(l),estado(f)).ramos[0];
      chk(`dos notas distintas en el mismo lugar (${t}, ${l===x?'local primero':'nube primero'}): queda la última y la otra vuelve`,
        valoresDe(f).join()==='3.1'&&f.notasSueltas.length===1&&f.notasSueltas[0].valor===5.2&&f.notasSueltas[0].id==='a'&&f.notasSueltas[0].nombre==='Certamen 1'
        &&(b!==fechado||f.categorias[0].notas[0].fecha==='2027-07-01'),f);
      chk('  y volver a sincronizar no la pierde',valoresDe(otraVez).join()==='3.1'&&otraVez.notasSueltas.map(z=>z.valor).join()==='5.2',otraVez);
    }
  }
  const directa=copia(dos);directa.categorias[0].notas=[{id:'d',nombre:'Certamen 1',valor:6.1,peso:1,editadaEn:'2027-04-30T10:00:00.000Z'}];
  for(const inv of [false,true]){
    const x=enLugar(dos,'a','c1|',H2);
    f=(inv?fusion(estado(dos),estado(directa),estado(x)):fusion(estado(dos),estado(x),estado(directa))).ramos[0];
    chk('contra una escrita directo en el lugar: esa se queda y la otra vuelve',valoresDe(f).join()==='6.1'&&f.notasSueltas.map(z=>z.valor).sort().join()==='3.1,5.2',f);
  }
  f=fusion(estado(dos),estado(enLugar(dos,'a','c1|',H1)),{...estado({}),ramos:[],historial:[{id:'h',label:'2027-1',ramos:[{id:'r',nombre:'Ramo Propio Inventado',...enLugar(dos,'x','c1|',H2)}]}]});
  {const r=f.historial[0].ramos[0];chk('si el otro teléfono ya archivó el semestre, tampoco se pierde',f.ramos.length===0&&[...valoresDe(r),...r.notasSueltas.map(z=>z.valor)].sort().join()==='3.1,5.2',f);}

  // Azar con semilla fija: dos teléfonos ubican, corrigen y escriben notas, y
  // sincronizan cuando pueden. Ninguna nota puede faltar ni estar dos veces.
  // mulberry32: el generador anterior pasaba de 2^53 y repetía los mismos casos.
  const rnd=(()=>{let e=20261223;return ()=>{e=e+0x6D2B79F5|0;let t=Math.imul(e^e>>>15,1|e);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};})(),azar=n=>Math.floor(rnd()*n);
  const perdidas=js(`(async=>{const norm=d=>normalize(JSON.parse(JSON.stringify(d)));const ramo=d=>d.ramos[0];
    return (inicial,azar,vueltas)=>{const malas=[];for(let i=0;i<vueltas;i++){
      let reloj=Date.parse('2027-05-01T10:00:00Z');const hora=()=>new Date(reloj+=60000).toISOString();
      let nube=norm(inicial);const tel=[0,1].map(()=>({s:norm(inicial),base:norm(inicial)})),esperadas=new Set(ramo(nube).notasSueltas.map(n=>n.id)),pasos=[];
      const sinc=t=>{t.s=norm(fusionarSync(norm(t.base),norm(t.s),norm(nube)));nube=norm(t.s);t.base=norm(t.s);};
      for(let p=0;p<8;p++){const k=azar(2),t=tel[k],r=ramo(t.s),que=azar(6);
        if(que===0){sinc(t);pasos.push(k+' sinc');}
        else if(que<4){const s=sueltasDelRamo(r),lug=lugaresParaSueltas(r);if(!s.length||!lug.length)continue;
          const n=s[azar(s.length)],l=lug[azar(Math.min(3,lug.length))],h=ubicarNotasSueltas(r,[[n.id,l.clave]]);if(!h)continue;
          const u=r.categorias.flatMap(c=>c.notas).find(x=>x.sueltaId===n.id);if(u)u.ubicadaEn=hora();pasos.push(k+' '+n.id+'→'+l.clave);}
        else{const todas=[...r.notasSueltas,...r.categorias.flatMap(c=>c.notas).filter(x=>x.sueltaId)];if(!todas.length)continue;
          const n=todas[azar(todas.length)];n.valor=(10+azar(61))/10;n.editadaEn=hora();pasos.push(k+' corrige '+(n.sueltaId||n.id));}
      }
      for(let v=0;v<2;v++)tel.forEach(sinc);
      for(const d of [nube,tel[0].s,tel[1].s]){const r=ramo(d),ids=[...r.notasSueltas.map(n=>n.id),...r.categorias.flatMap(c=>c.notas).filter(n=>n.valor!==null).map(n=>n.sueltaId||n.id)];
        if(ids.length!==esperadas.size||new Set(ids).size!==esperadas.size||ids.some(x=>!esperadas.has(x))){malas.push({pasos,ids});break;}}
    }return malas;};})()`)(copia(estado({categorias:programa(),notasSueltas:[A,C,suelta('q','Control 2',4.4)]})),azar,600);
  chk('600 secuencias al azar en dos teléfonos: ninguna pierde ni duplica una nota',perdidas.length===0,perdidas.slice(0,3));

  // Versión anterior de la app: conoce `...r`, pero no el campo.
  const vieja=copia(estado(base));vieja.ramos[0].categorias[3].notas=[{id:'z',nombre:'Examen',valor:6,peso:1}];
  f=fusion(estado(base),estado(puesta),vieja).ramos[0];
  chk('una app anterior que edita el ramo no borra ni duplica',f.notasSueltas.length===1&&valoresDe(f).sort().join()==='5.2,6',f);
  // La 1.0.1 además bota los campos de nota que no conoce.
  const sinMarcas=copia(puesta);sinMarcas.categorias.forEach(c=>c.notas.forEach(n=>{delete n.sueltaId;delete n.ubicadaEn;}));
  f=fusion(estado(base),estado(sinMarcas),estado({...base,notasSueltas:[{...A,valor:5.8,editadaEn:'2027-04-09T10:00:00Z'},B]})).ramos[0];
  chk('sin las marcas la reconoce por su id',f.notasSueltas.length===1&&JSON.stringify(valoresDe(f))==='[5.8]',f);
}

console.log('\n[Promedio y nota necesaria]');
{
  const A=suelta('a','Certamen 1',5.2),B=suelta('b','Control 1',4.1);
  const ver=r=>conRamo(r,'r=>({avg:ramoAvg(r),nec:notaNecesaria(r),n:notasPorUbicar(r).length,texto:textoRangoSueltas(r),corto:textoRangoSueltas(r,true),gpa:gpa(S.ramos),lee:lecturaDespuesDeNota(r),falta:loQueFaltaPorRamo(S.ramos).length,sim:simNotaNecesaria(r)})');
  let v=ver({notasSueltas:[A,B]});
  chk('solo sueltas: rango, sin promedio ni semestre',v.texto==='Entre 4,1 y 5,2'&&v.corto==='4,1 a 5,2'&&v.avg===null&&v.gpa===null&&v.nec===null,v);
  chk('una sola se muestra tal cual',ver({notasSueltas:[A]}).texto==='5,2');
  const cats=programa();cats[0].notas=[{id:'n',nombre:'Certamen 1',valor:5.2,peso:1}];
  const sin=ver({categorias:cats});v=ver({categorias:cats,notasSueltas:[B]});
  chk('sin sueltas se sigue diciendo cuánto necesitas',typeof sin.nec==='number'&&sin.falta===1);
  chk('con una por ubicar no se dice en ninguna parte',v.nec===null&&v.falta===0&&/Ubica tu Control 1/.test(v.sim.texto)&&/sin tu Control 1/.test(v.lee)&&!/necesitas \d/.test(v.lee),v);
  chk('el promedio de lo ubicado no cambia',v.avg===sin.avg);
  chk('«no cuenta» devuelve la cifra',ver({categorias:cats,notasSueltas:[{...B,noCuenta:true}]}).nec===sin.nec);
  const incompletas=[{...cats[0],peso:30},{...cats[1],peso:30}];
  chk('con ponderaciones incompletas tampoco se dice',ver({categorias:incompletas,notasSueltas:[B]}).nec===null&&typeof ver({categorias:incompletas}).nec==='number');
  const lab=(x={})=>usar('(d)=>{S=normalize(d);return notaNecesaria(S.ramos[0]);}',{...estado({}),ramos:[{id:'r',nombre:'Cátedra Inventada',categorias:cats,aporta:{ramo:'Laboratorio Inventado',peso:30,min:4}},{id:'l',nombre:'Laboratorio Inventado',categorias:[cat('i','Informe',100)],...x}]});
  const leeLab=(x={})=>usar('(d)=>{S=normalize(d);return {lee:lecturaDespuesDeNota(S.ramos[0]),ir:notaParaIrConCuatro({ramo:S.ramos[0],cat:S.ramos[0].categorias[3],nota:null})};}',{...estado({}),ramos:[{id:'r',nombre:'Cátedra Inventada',categorias:cats,aporta:{ramo:'Laboratorio Inventado',peso:30,min:4}},{id:'l',nombre:'Laboratorio Inventado',categorias:[cat('i','Informe',100)],...x}]});
  const conLab=leeLab({notasSueltas:[suelta('q','Informe',2)]});
  chk('con una del laboratorio por ubicar no dice que el ramo terminó',/ubica tu Informe en Laboratorio Inventado/.test(conLab.lee)&&!/completamente evaluado/.test(conLab.lee)&&conLab.ir===null&&/necesitas|margen/.test(leeLab().lee),conLab);
  chk('ni si la que falta ubicar es del laboratorio vinculado',typeof lab()==='number'&&lab({notasSueltas:[suelta('q','Informe',2)]})===null);
  const llenas=programa().map(c=>({...c,slots:undefined,notas:[{id:c.id+'n',nombre:c.nombre,valor:5,peso:1}]}));
  chk('con todo evaluado una suelta ya no bloquea',ver({categorias:llenas,notasSueltas:[B]}).n===0);
}

console.log('\n[Ubicar]');
{
  const A=suelta('a','Certamen 1',5.2),B=suelta('b','control I',4.1);
  const prop=(notas,cats=programa())=>Object.fromEntries(conRamo({categorias:cats,notasSueltas:notas},'r=>[...proponerLugares(r)]'));
  let p=prop([A,B]);
  chk('propone por nombre: Certamen 1 y el primer Control',p.a==='c1|'&&p.b==='k|0',p);
  chk('sin número no adivina',!('a' in prop([suelta('a','Control',5)])));
  chk('dos con el mismo nombre no comparten lugar',Object.keys(prop([A,{...A,id:'z'}])).length===1);
  const ocupado=programa();ocupado[0].notas=[{id:'n',nombre:'Certamen 1',valor:3,peso:1}];
  chk('no propone un lugar con nota',!('a' in prop([A],ocupado)));
  const r=conRamo({categorias:ocupado,notasSueltas:[A]},'r=>({h:ubicarNotasSueltas(r,[["a","c1|"]]),r})');
  chk('ni lo pisa si llega igual',r.h===null&&r.r.notasSueltas.length===1&&r.r.categorias[0].notas[0].valor===3,r);
  const d=conRamo({categorias:programa(),notasSueltas:[A,B]},'r=>{const antes=JSON.stringify(r);const h=ubicarNotasSueltas(r,[["a","c1|"],["b","k|0"]]);const m=JSON.parse(JSON.stringify(r));const bien=deshacerUbicarNotas(r,h);return {antes:JSON.parse(antes),m,bien,r,avg:ramoAvg(m),nec:notaNecesaria(m)};}');
  chk('conserva id y valor',d.m.categorias[0].notas[0].id==='a'&&d.m.categorias[2].notas[0].slot===0&&d.m.notasSueltas.length===0,d.m);
  chk('ya ubicadas, vuelve la nota necesaria',typeof d.nec==='number');
  chk('deshacer deja todo como estaba',d.bien&&JSON.stringify(d.antes)===JSON.stringify(d.r),d);
  const c=conRamo({categorias:programa(),notasSueltas:[A]},'r=>{const h=ubicarNotasSueltas(r,[["a","c1|"]]);r.categorias[0].notas[0].valor=6;return deshacerUbicarNotas(r,h);}');
  chk('si la nota cambió, deshacer no la pierde',c===false);
}
console.log('\n[Lugar repetido]');
{
  // Hoja mínima: dos selects, el párrafo del error y el botón.
  const campo=id=>{const at={'aria-describedby':'m-lugar-error'},oye=[];return {value:'c1|',dataset:{suelta:id},at,
    setAttribute:(k,v)=>{at[k]=String(v);},removeAttribute:k=>{delete at[k];},addEventListener:(_,f)=>oye.push(f),focus(){},cambiar(v){this.value=v;oye.forEach(f=>f());}};};
  const campos=[campo('a'),campo('b')],els={},el=id=>els[id]||(els[id]={hidden:true,textContent:'',innerHTML:''});
  const antes=ctx.document;
  ctx.document={getElementById:el,querySelectorAll:()=>campos};
  ctx.__a=estado({categorias:programa(),notasSueltas:[suelta('a','Certamen 1',5.2),suelta('b','Control 1',4.1)]});
  js(`S=normalize(__a);var __o=openModal,__t=track;openModal=()=>{};track=()=>{};abrirUbicarNotas('r');`);
  campos.forEach(c=>{c.value='c1|';});
  const previo=js('JSON.stringify(S.ramos[0])');
  js(`confirmarUbicarNotas('r')`);
  chk('el select repetido queda marcado y asociado al error',campos[1].at['aria-invalid']==='true'&&campos[1].at['aria-describedby']==='m-lugar-error'&&els['m-lugar-error'].hidden===false,campos[1].at);
  chk('no se guarda nada',js('JSON.stringify(S.ramos[0])')===previo);
  campos[0].cambiar('c2|');
  chk('al cambiar un select se quita la marca y se esconde el error',campos.every(c=>!('aria-invalid' in c.at)&&c.at['aria-describedby']==='m-lugar-error')&&els['m-lugar-error'].hidden===true,campos.map(c=>c.at));
  js('openModal=__o;track=__t;');ctx.document=antes;
}
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
