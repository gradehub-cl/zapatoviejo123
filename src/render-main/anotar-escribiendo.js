// ─── ANOTAR ESCRIBIENDO (Lucas, 2026-12-31: «quiero que la app resulte mágica») ──
// «5,4 en la I2 de Cálculo» se guarda en su casilla, y el mensaje del curso con
// las fechas llena la Agenda. Antes: entrar al ramo, buscar la evaluación, tocar.
//
// Todo se lee en el teléfono: el texto no se guarda ni sale de acá. Nunca escribe
// sola: muestra en qué ramo y evaluación cae cada cosa, y guarda la persona. Ante
// la duda pregunta el ramo en vez de adivinar, y lo que ya tiene dato no se pisa
// sin decirlo. «Deshacer» devuelve cada nota y fecha como estaba.
//
// Son dos partes: leerAnotaciones (texto → lista, sin pantalla) y la hoja.
const ANOTAR_MAX_TEXTO=6000,ANOTAR_MAX=40;
// [tipo, cómo se escribe, letra que vale solo pegada a un número, familia]. Los de
// la misma familia se confunden al hablar: «la prueba 2» de quien rinde
// interrogaciones es la Interrogación 2, si el ramo no tiene pruebas.
const ANOTAR_TIPOS=[
  ['interrogacion','interrogacion(?:es)?|interro|int','i','prueba'],
  ['prueba','pruebas?|pba','p','prueba'],
  ['solemne','solemnes?|sol','s','prueba'],
  ['certamen','certamen(?:es)?|cert','','prueba'],
  ['parcial','parcial(?:es)?','','prueba'],
  ['pep','peps?','','prueba'],
  ['examen','examen(?:es)?|exam|ex','','examen'],
  ['control','control(?:es)?|ctrl','c','control'],
  ['quiz','quiz(?:z|zes|es)?','q','control'],
  ['tarea','tareas?','t','tarea'],
  ['entrega','entregas?','e','tarea'],
  ['laboratorio','laboratorios?|labs?','l','laboratorio'],
  ['informe','informes?','','informe'],
  ['taller','taller(?:es)?','','taller'],
  ['ayudantia','ayudantias?|ayud','','ayudantia'],
  ['proyecto','proyectos?|proy','','proyecto'],
  ['trabajo','trabajos?','','trabajo'],
  ['ensayo','ensayos?','','ensayo'],
  ['presentacion','presentacion(?:es)?|ppt','','presentacion'],
  ['actividad','actividad(?:es)?','','actividad'],
  ['caso','casos?','','caso'],
  ['participacion','participacion','','participacion'],
];
const ANOTAR_ORDINAL={primer:1,primera:1,primero:1,segunda:2,segundo:2,tercer:3,tercera:3,tercero:3,cuarta:4,cuarto:4,quinta:5,quinto:5,sexta:6,sexto:6};
const ANOTAR_NUMERO={cero:0,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9};
const ANOTAR_MES={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,set:9,oct:10,nov:11,dic:12};
const ANOTAR_DIA={domingo:0,dom:0,lunes:1,lun:1,martes:2,mar:2,miercoles:3,mie:3,mier:3,jueves:4,jue:4,viernes:5,vie:5,sabado:6,sab:6};
const ANOTAR_ROMANO={i:1,ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8};
// Lo que acompaña a una nota o a una fecha y no nombra ni al ramo ni a la evaluación.
const ANOTAR_RELLENO=new Set('de del la el los las lo un una y e o en con al para por me mi mis nota notas saque sacar tuve puse fue es son sera seran queda hora horas hrs hr fecha fechas dia sala que se nos nuestra curso ramo final hoy ya tengo hay a mas su sus este esta proximo proxima hola chicos chiques chicas todos todas les dejo recuerden evaluaciones evaluacion semestre calendario'.split(' '));

// Mismo largo que el original: así un trozo hallado acá se corta igual allá.
function anotarPlano(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ /g,' ');}
function anotarIso(a,m,d){
  const f=new Date(Date.UTC(a,m-1,d));
  return f.getUTCMonth()===m-1&&f.getUTCDate()===d?f.toISOString().slice(0,10):null;
}
const anotarDiaSemana=iso=>new Date(iso+'T12:00:00Z').getUTCDay();
const anotarMas=(iso,n)=>new Date(Date.parse(iso+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
// Sin año, el más cercano a hoy: en diciembre «8 de marzo» es el próximo.
function anotarSinAnio(m,d,hoy){
  const a=Number(hoy.slice(0,4));
  return [a-1,a,a+1].map(x=>anotarIso(x,m,d)).filter(Boolean)
    .sort((x,y)=>Math.abs(Date.parse(x)-Date.parse(hoy))-Math.abs(Date.parse(y)-Date.parse(hoy)))[0]||null;
}

// ── Lo que trae un trozo ──
// Cada lector devuelve lo que encontró y el texto sin eso, para que «25 de
// octubre» no se lea después como una nota ni «18:30» como un día.
function anotarHora(t){
  let hora=null;
  const poner=(todo,h,m,ampm)=>{
    let hh=Number(h);const mm=Number(m||0);
    if(hora||hh>23||mm>59)return hora?' ':todo;
    if(/p/.test(ampm||'')&&hh<12)hh+=12;
    // Nadie rinde a las 3 de la mañana: «a las 3» es a las 15:00.
    else if(!ampm&&hh>=1&&hh<=6)hh+=12;
    hora=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    return ' ';
  };
  t=t.replace(/(?:a las?\s+)?\b(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm|a\.m\.?|p\.m\.?)?(?:\s*(?:hrs?|horas|h)\b)?(?:\s*(?:a|-|–|hasta(?: las)?)\s*\d{1,2}:\d{2}(?:\s*(?:hrs?|horas|h)\b)?)?/g,poner)
    .replace(/\ba las?\s+(\d{1,2})(?:[.](\d{2}))?(?:\s*(am|pm|a\.m\.?|p\.m\.?))?(?:\s*(?:hrs?|horas|h)\b)?/g,poner)
    .replace(/\b(\d{1,2})(?:[.](\d{2}))?\s*(?:hrs?|horas|h)\b/g,poner)
    .replace(/\b(\d{1,2})()\s*(am|pm)\b/g,poner);
  return {hora,t};
}
function anotarFecha(t,hoy){
  let fecha=null,choca=false,dow=null;
  const DIAS='domingo|dom|lunes|lun|martes|miercoles|mier|mie|jueves|jue|viernes|vie|sabado|sab';
  const fijar=(f,todo)=>{if(!f)return todo;if(!fecha)fecha=f;return ' ';};
  const quitarDia=()=>{t=t.replace(new RegExp(`\\b(?:el |este |proximo |mar(?=\\.? \\d))?(${DIAS}|mar(?=\\.?,? \\d))\\b\\.?`),(todo,d)=>{dow=ANOTAR_DIA[d];return ' ';});};
  t=t.replace(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g,(x,a,m,d)=>fijar(anotarIso(+a,+m,+d),x))
    .replace(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2}|20\d{2})\b/g,(x,d,m,a)=>fijar(anotarIso(a.length===2?2000+ +a:+a,+m,+d),x))
    .replace(/\b(\d{1,2})(?:\s*°)?(?:\s+de|\s*-)?\s*(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)[a-z]*\.?(?:\s*(?:de[l]?|-|,)?\s*(20\d{2}))?/g,(x,d,m,a)=>fijar(a?anotarIso(+a,ANOTAR_MES[m],+d):anotarSinAnio(ANOTAR_MES[m],+d,hoy),x))
    .replace(/\b(\d{1,2})\/(\d{1,2})\b/g,(x,d,m)=>+m>=1&&+m<=12?fijar(anotarSinAnio(+m,+d,hoy),x):x);
  if(fecha){
    quitarDia();
    // El mensaje dice «martes 15» y el 15 es miércoles: se avisa, no se elige.
    choca=dow!==null&&dow!==anotarDiaSemana(fecha);
    return {fecha,choca,t};
  }
  t=t.replace(/\bpasado manana\b/g,x=>fijar(anotarMas(hoy,2),x)).replace(/\bmanana\b/g,x=>fijar(anotarMas(hoy,1),x))
    .replace(/\b(?:es |para )hoy\b/g,x=>fijar(hoy,x)).replace(/\bayer\b/g,x=>fijar(anotarMas(hoy,-1),x)).replace(/\banteayer\b/g,x=>fijar(anotarMas(hoy,-2),x));
  if(fecha)return {fecha,choca,t};
  // «viernes 25»: el próximo 25 que cae viernes. «el 25» solo: el próximo 25.
  t=t.replace(new RegExp(`\\b(?:(${DIAS}|mar)\\.?,?\\s+|(?:es |para |cae |hasta )?el (?:dia )?)(\\d{1,2})\\b(?![.,]\\d)`),(x,d,n)=>{
    if(+n<1||+n>31)return x;
    const base=d===undefined?0:-7;
    for(let i=base;i<=190;i++){const f=anotarMas(hoy,i);if(Number(f.slice(8))===+n&&(d===undefined||anotarDiaSemana(f)===ANOTAR_DIA[d]))return fijar(f,x);}
    return x;
  });
  if(fecha)return {fecha,choca,t};
  t=t.replace(new RegExp(`\\b(?:(?:el|este|proximo|para el|es el)\\s+)+(${DIAS})\\b(?:\\s+(que viene|proximo))?`),(x,d)=>{
    for(let i=1;i<=7;i++){const f=anotarMas(hoy,i);if(anotarDiaSemana(f)===ANOTAR_DIA[d])return fijar(f,x);}
    return x;
  });
  return {fecha,choca,t};
}
// Todas las evaluaciones que nombra el trozo, con su número y dónde están.
function anotarMenciones(t){
  const out=[];
  for(const [tipo,palabras,letra,familia] of ANOTAR_TIPOS){
    const formas=[`(?:(${Object.keys(ANOTAR_ORDINAL).join('|')}|[1-9](?:ra|da|ta|era|°|ª))\\s+)?\\b(?:${palabras})(?=\\b|\\d)\\.?(?:\\s*(?:n°|nº|numero|nro\\.?|#))?(?:\\s*[-_]?\\s*(\\d{1,2}|i{1,3}|iv|v|vi{1,3})\\b(?![.,]\\d|\\s*%|/))?`];
    if(letra)formas.push(`()(?<![a-z\\d])${letra}[ -]?(\\d{1,2})\\b(?![.,]\\d|\\s*%|/|:\\d)`);
    for(const forma of formas)for(const m of t.matchAll(new RegExp(forma,'g'))){
      if(out.some(x=>m.index<x.fin&&m.index+m[0].length>x.ini))continue;
      const n=m[2]?ANOTAR_ROMANO[m[2]]||Number(m[2]):m[1]?ANOTAR_ORDINAL[m[1]]||parseInt(m[1],10):null;
      out.push({tipo,familia,numero:n,ini:m.index,fin:m.index+m[0].length});
    }
  }
  return out.sort((a,b)=>a.ini-b.ini);
}
// En «Taller de Integración», «taller» nombra al ramo: si hay otra evaluación en el
// trozo y esa palabra va sin número, no cuenta como evaluación.
function anotarMencionesSinRamo(t,ramos){
  const todas=anotarMenciones(t);if(todas.length<2)return todas;
  const nombres=new Set(ramos.flatMap(r=>anotarPalabras(anotarPlano(r.nombre))));
  const otras=todas.filter(m=>m.numero!==null||!nombres.has(t.slice(m.ini,m.fin).trim()));
  return otras.length?otras:todas;
}
// La nota escrita: «5,4», «5.4», «54» o con palabras («cinco coma cuatro»).
function anotarValor(t){
  const m=[...t.replace(/\d+(?:[.,]\d+)?\s*%/g,x=>' '.repeat(x.length)).matchAll(/(?<![\d.,/])\d{1,3}(?:[.,]\d{1,2})?(?![\d/]|[.,]\d)/g)];
  // Con decimales manda sobre un entero suelto: «i2 2026 5,4».
  const x=m.find(y=>/[.,]/.test(y[0]))||m[0];
  return x?x[0]:null;
}
const anotarPalabras=t=>t.replace(/[^a-zñ0-9 ]/g,' ').split(/\s+/).filter(Boolean);

// ── A qué ramo y a qué evaluación ──
// Cuánto se parece cada ramo a lo escrito. «calculo», «progra» y «electro» sirven;
// «Cálculo 1» no es Cálculo II. Una letra cambiada se perdona desde cinco letras.
// Con un solo número en el trozo, «I2 cálculo 5» es un 5 y no Cálculo 5.
const anotarNumeroRamo=p=>/^[1-8]$/.test(p)?Number(p):ANOTAR_ROMANO[p]||null;
function anotarRamos(palabras,ramos,unNumero=false){
  const numero=anotarNumeroRamo;
  const junto=palabras.join('');
  const puntos=ramos.map(r=>{
    const sigla=anotarPlano(r.sigla||siglaDeRamo(r)||'').replace(/[^a-z0-9]/g,'');
    if(sigla.length>=4&&junto.includes(sigla))return {r,p:100};
    const suyas=anotarPalabras(anotarPlano(r.nombre)),utiles=suyas.filter(x=>x.length>2&&!ANOTAR_RELLENO.has(x)),num=suyas.map(numero).find(Boolean)||null;
    let p=0;
    palabras.forEach((x,i)=>{
      if(x.length<3||ANOTAR_RELLENO.has(x)||numero(x))return;
      let mejor=0;
      utiles.forEach((u,j)=>{
        let comun=0;while(comun<x.length&&x[comun]===u[comun])comun++;
        const v=x===u?3:comun===x.length?2:comun>=5&&x.length-comun<=1?1.5:x.length>=5&&(letrasDeDiferencia(x,u,1)<=1||letrasDeDiferencia(x,u.slice(0,x.length),1)<=1)?1.5:0;
        mejor=Math.max(mejor,v&&v+(j===0?.2:0));
      });
      if(!mejor)return;
      const n=numero(palabras[i+1]||'');
      if(n&&num&&n!==num&&!(unNumero&&/\d/.test(palabras[i+1]))){p-=10;return;}
      p+=mejor+(n&&n===num?2:0);
    });
    return {r,p};
  }).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
  return puntos.filter(x=>x.p>=puntos[0].p-.05).map(x=>x.r);
}
// Los lugares de un ramo donde cabe una nota o una fecha.
function anotarLugares(r){
  const out=[];
  (r.categorias||[]).forEach(cat=>{
    if(typeof categoriaEximida==='function'&&categoriaEximida(r,cat))return;
    const notas=Array.isArray(cat.notas)?cat.notas:[];
    const lugar=(nombre,slot,nota,nueva)=>{
      const m=anotarMenciones(anotarPlano(nombre))[0]||{},deCat=anotarMenciones(anotarPlano(cat.nombre))[0]||{};
      const solo=/(\d{1,2})\s*$/.exec(nombre);
      out.push({ramo:r,cat,slot,nota:nota||null,nueva:!!nueva,nombre,tipo:m.tipo||deCat.tipo||null,familia:m.familia||deCat.familia||null,
        numero:m.numero??(solo?Number(solo[1]):null),clave:[r.id,cat.id,slot??'',nueva?'nueva'+nombre:nota&&slot===null&&cat.directNota===false?nota.id:''].join('|')});
    };
    if(cat.slots>1)for(let i=0;i<cat.slots;i++){const n=notas.find(x=>x.slot===i);lugar(n?nombreNotaCasilla(r,cat,n):etiquetaCasilla(r,cat,i),i,n);}
    else if(cat.directNota===false&&!seVeComoNotaSola(r,cat)){
      notas.forEach(n=>lugar(n.nombre,null,n));
      const usados=new Set(notas.map(n=>normName(n.nombre)));
      for(let i=0,puestas=0;puestas<6&&i<40;i++){const x=etiquetaCasilla(r,cat,i);if(!usados.has(normName(x))){lugar(x,null,null,true);puestas++;}}
    }else lugar(cat.nombre,null,notas[0]);
  });
  return out;
}
const anotarFechaDe=l=>l.slot===null&&!(l.nota&&l.cat.directNota===false)&&!l.nueva?l.cat:l.nota;
const anotarVacio=(l,que)=>que==='valor'?!l.nota||l.nota.valor==null:!(anotarFechaDe(l)||{}).fecha;
// La mejor evaluación del ramo para lo que se nombró. `usados`: las que ya tomó
// otra línea del mismo texto, para que dos «control 5,0» vayan a dos controles.
function anotarLugar(r,mencion,palabras,que,usados){
  const libres=anotarLugares(r).filter(l=>!usados.has(l.clave+que));
  const calidad=l=>{
    // Las palabras de más del nombre desempatan «Control de lectura 2» y «Control 2».
    const extra=anotarPalabras(anotarPlano(l.nombre+' '+l.cat.nombre)).filter(x=>x.length>3&&!ANOTAR_RELLENO.has(x));
    return palabras.filter(x=>x.length>3&&extra.some(e=>e.startsWith(x)||x.startsWith(e))).length;
  };
  let lista;
  if(mencion){
    const calza=l=>mencion.numero===null||l.numero===mencion.numero||l.numero===null&&mencion.numero===1&&l.slot===null;
    lista=libres.filter(l=>l.tipo===mencion.tipo&&calza(l));
    if(!lista.length)lista=libres.filter(l=>l.familia===mencion.familia&&calza(l));
  }else lista=libres.filter(l=>anotarPalabras(anotarPlano(l.nombre)).some(x=>x.length>3&&!ANOTAR_RELLENO.has(x)&&palabras.includes(x)));
  if(!lista.length)return null;
  const mejor=Math.max(...lista.map(calidad));
  lista=lista.filter(l=>calidad(l)===mejor);
  // Sin número, la que sigue: la primera sin nota (o sin fecha).
  return lista.find(l=>anotarVacio(l,que))||lista[0];
}

// ── Del texto a la lista ──
function anotarTrozos(texto,ramos){
  const lineas=String(texto||'').normalize('NFC').slice(0,ANOTAR_MAX_TEXTO).split(/[\n;•]+/).map(l=>l
    // «[12/3/26, 10:22] Juan: » y «12/3/26, 10:22 - Juan: »: quién y cuándo lo mandó.
    .replace(/^\s*\[?\d{1,2}[/-]\d{1,2}[/-]\d{2,4},? \d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s?m\.?)?\]?\s*(?:-\s*)?[^:\n]{1,40}:\s/i,'')
    .replace(/[*_~`]/g,' ').trim()).filter(Boolean);
  // Dentro de una línea, una coma o un «y» separa dos cosas solo si las dos nombran
  // una evaluación: «I1 5,4, I2 6,0» sí; «I2 de Cálculo, viernes 25, 18:30» no.
  return lineas.flatMap((linea,n)=>{
    const partes=linea.split(/,(?!\d)|\s+y\s+(?=\S)|\s\|\s|\t/).map(x=>x.trim()).filter(Boolean),out=[];
    let previo='';
    for(const p of partes){
      if(!anotarMenciones(anotarPlano(p)).length){if(out.length&&!previo)out[out.length-1]+=' , '+p;else previo+=(previo?' , ':'')+p;continue;}
      out.push((previo?previo+' , ':'')+p);previo='';
    }
    if(previo)out.push(previo);
    return out.flatMap(x=>{
      // «I1 5,4 I2 6,0» sin comas: un trozo por evaluación si la nota va después.
      const una=(x.match(/\d[.,]\d/g)||[]).length<2,m=una?anotarMencionesSinRamo(anotarPlano(x),ramos):anotarMenciones(anotarPlano(x));
      // Una sola nota en la línea es una sola evaluación: «presentación oral 3 taller
      // 5,5» nombra el ramo «Taller», no dos cosas.
      if(m.length<2||(x.match(/\d[.,]\d/g)||[]).length===1&&!/\d\s*(?:de\s+)?(?:ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)|\d[/-]\d/i.test(x))return [x];
      const antes=anotarPlano(x).slice(0,m[0].ini);
      if(anotarValor(antes))return m.map((y,i)=>x.slice(i?m[i-1].fin:0,i===m.length-1?x.length:y.fin));
      return m.map((y,i)=>x.slice(i?y.ini:0,m[i+1]?.ini??x.length));
    }).map(t=>({texto:t,linea:n}));
  });
}
// `dudas`: el ramo que la persona eligió para un trozo ambiguo (por su texto).
function leerAnotaciones(texto,{ramos=S.ramos,hoy=fechaHorarioChile(new Date()),ramoId=null,dudas={}}={}){
  const items=[],usados=new Set();let actual=(ramos||[]).find(r=>r.id===ramoId)||null,lineaRamo=-1,sinLeer=0;
  if(!(ramos||[]).length)return {items,sinLeer};
  for(const {texto:crudo,linea} of anotarTrozos(texto,ramos).slice(0,ANOTAR_MAX*2)){
    if(items.length>=ANOTAR_MAX)break;
    let t=anotarPlano(crudo).replace(/\b([a-z]+) (?:coma|punto) ([a-z]+|\d)\b/g,(x,a,b)=>a in ANOTAR_NUMERO&&(b in ANOTAR_NUMERO||/\d/.test(b))?ANOTAR_NUMERO[a]+','+(ANOTAR_NUMERO[b]??b):x);
    let sala=null;
    t=t.replace(/\b(?:en (?:la )?)?salas?:?\s+([a-z]{0,3}[- ]?\d{1,4}[a-z]?)\b/,(x,s)=>{sala=s.toUpperCase().replace(/\s/g,'');return ' ';});
    const h=anotarHora(t),f=anotarFecha(h.t,hoy);t=f.t;
    const m=anotarMencionesSinRamo(t,ramos)[0]||null;
    // «Control de lectura 2»: el número va después del apellido de la evaluación.
    const q=m&&m.numero===null&&/^(\s*(?:de\s+)?([a-z]{4,})\s+)(\d{1,2})\b(?![.,]\d)/.exec(t.slice(m.fin));
    if(q&&ramos.some(r=>(r.categorias||[]).some(c=>anotarPalabras(anotarPlano(c.nombre)).includes(q[2])))){
      m.numero=Number(q[3]);const i=m.fin+q[1].length;t=t.slice(0,i)+' '.repeat(q[3].length)+t.slice(i+q[3].length);
    }
    const resto=m?t.slice(0,m.ini)+' '.repeat(m.fin-m.ini)+t.slice(m.fin):t;
    // El número del ramo («Cálculo 2») no es una nota.
    const palabras=anotarPalabras(resto.replace(/\d+[.,]\d+|\d+\s*%/g,' ')),cuales=anotarRamos(palabras,ramos,(resto.match(/\d+(?:[.,]\d+)?/g)||[]).length===1);
    let sinRamo=resto;
    for(const r of cuales){
      const p=anotarPalabras(anotarPlano(r.nombre)),num=p.map(anotarNumeroRamo).find(Boolean);
      if(num)for(const x of p.filter(x=>x.length>2))sinRamo=sinRamo.replace(new RegExp(`\\b(${x.slice(0,3)}[a-z]*\\s+)${num}\\b(?![.,]\\d)`),'$1 ');
    }
    const crudoValor=anotarValor(sinRamo.replace(/\b[a-z]{2,4}\d{3,4}[a-z]?\b|\b20\d{2}(?:-\d)?\b/g,' '));
    if(!m&&!f.fecha&&!crudoValor){
      if(cuales.length===1){actual=cuales[0];lineaRamo=linea;}
      else if(!cuales.length&&palabras.some(x=>!ANOTAR_RELLENO.has(x)))sinLeer++;
      continue;
    }
    const que=crudoValor?'valor':'fecha';
    if(!crudoValor&&!f.fecha){
      // Nombró la evaluación y falta el resto: se muestra mientras escribe.
      if(m)items.push({texto:crudo,estado:'incompleta',ramo:cuales.length===1?cuales[0]:actual,mencion:m});
      continue;
    }
    // A quién le habla: lo que dice el trozo, lo elegido a mano, o el ramo de la
    // línea de arriba. Si ninguno, los que tengan esa evaluación.
    let candidatos=cuales;
    const elegido=ramos.find(r=>r.id===dudas[crudo]);
    if(elegido)candidatos=[elegido];
    else if(!cuales.length)candidatos=actual?[actual]:ramos;
    const buscar=rs=>rs.map(r=>anotarLugar(r,m,palabras,que,usados)).filter(Boolean);
    let lugares=buscar(candidatos);
    // El ramo de la línea de arriba no la tiene: puede ser de otro.
    if(!lugares.length&&!cuales.length&&!elegido&&actual){const otros=buscar(ramos);if(otros.length)lugares=otros;}
    const base={texto:crudo,fecha:f.fecha,choca:f.choca,hora:f.fecha?h.hora:null,sala:f.fecha?sala:null};
    if(!lugares.length){
      if(!m&&!cuales.length){sinLeer++;continue;}
      if(cuales.length===1){actual=cuales[0];lineaRamo=linea;}
      items.push({...base,estado:'sin_lugar',ramo:candidatos.length===1?candidatos[0]:null,mencion:m});continue;
    }
    // Varios ramos con esa evaluación: si solo uno la tiene pendiente, es ese.
    const pendientes=lugares.filter(l=>anotarVacio(l,que));
    const l=lugares.length===1?lugares[0]:!cuales.length&&pendientes.length===1?pendientes[0]:null;
    if(!l){items.push({...base,estado:'duda',opciones:lugares.map(x=>x.ramo),mencion:m});continue;}
    if(cuales.length||elegido){actual=l.ramo;lineaRamo=linea;}
    const leida=crudoValor?leerNotaEnCategoria(crudoValor,l.ramo,l.cat):null;
    if(leida&&!Number.isFinite(leida.valor)){items.push({...base,...l,estado:'nota_invalida',crudo:crudoValor});continue;}
    usados.add(l.clave+que);if(f.fecha)usados.add(l.clave+'fecha');
    const antes=l.nota&&l.nota.valor!=null?l.nota.valor:null,cuando=anotarFechaDe(l)||{};
    const cambiaNota=!!leida&&(leida.valor!==antes),cambiaFecha=!!f.fecha&&(cuando.fecha!==f.fecha||!!base.hora&&cuando.hora!==base.hora||!!sala&&cuando.sala!==sala);
    items.push({...base,...l,estado:cambiaNota||cambiaFecha?'lista':'igual',crudo:crudoValor,valor:leida?leida.valor:null,puntos:leida?.puntos||null,
      cambiaNota,cambiaFecha,pisaNota:cambiaNota&&antes!==null?antes:null,pisaFecha:cambiaFecha&&cuando.fecha&&cuando.fecha!==f.fecha?cuando.fecha:null});
  }
  return {items,sinLeer};
}

// ── Guardar ──
// Escribe un ítem en `r` (el ramo de verdad o una copia, para mostrar cómo
// quedaría) y devuelve cómo dejarlo como estaba.
function anotarEscribir(r,x){
  const cat=(r.categorias||[]).find(c=>c.id===x.cat.id);if(!cat)return null;
  cat.notas=Array.isArray(cat.notas)?cat.notas:[];
  const copia=o=>JSON.parse(JSON.stringify(o)),deshacer={ramoId:r.id,catId:cat.id,notaId:null,antes:null,quedo:null,cat:null};
  const lista=cat.directNota===false&&!seVeComoNotaSola(r,cat);
  let n=x.slot!==null?cat.notas.find(y=>y.slot===x.slot):x.nueva?null:x.nota?cat.notas.find(y=>y.id===x.nota.id):cat.notas[0];
  const enNota=x.cambiaNota||x.slot!==null||lista;
  if(enNota){
    if(n)deshacer.antes=copia(n);
    else{
      n=x.slot!==null?notaDeCasilla(r,cat,x.slot):asignarCalificacionNota({id:uid(),nombre:lista?x.nombre:cat.nombre,peso:1},'',null);
      if(x.slot===null)cat.notas.push(n);
    }
    deshacer.notaId=n.id;
  }
  if(x.cambiaNota)asignarPuntosNota(asignarCalificacionNota(n,x.crudo,x.valor),x.puntos);
  if(x.cambiaFecha){
    const item=x.slot!==null||lista?n:cat;
    if(item===cat)deshacer.cat=Object.fromEntries(['fecha','hora','sala','fechaOrigen','horaOrigen','fechaQuitada','horaQuitada'].map(k=>[k,cat[k]]));
    // Sin hora escrita, el mismo día conserva la que tenía.
    marcarFechaUsuarioSiCambio(item,x.fecha,x.hora||(item.fecha===x.fecha?item.hora:null));
    if(x.sala)asignarSalaEvaluacion(item,x.sala);
    deshacer.fecha=item.fecha;
  }
  deshacer.quedo=n?n.valor??null:null;
  return deshacer;
}
// Solo repone lo que sigue como quedó: si entremedio cambió en otro lado, no se toca.
function anotarReponer(listas){
  let dejadas=0;
  [...listas].reverse().forEach(d=>{
    const cat=S.ramos.find(r=>r.id===d.ramoId)?.categorias.find(c=>c.id===d.catId);if(!cat){dejadas++;return;}
    if(d.notaId){
      const i=(cat.notas||[]).findIndex(n=>n.id===d.notaId);
      if(i<0||(cat.notas[i].valor??null)!==d.quedo){dejadas++;return;}
      if(d.antes)cat.notas[i]=d.antes;else cat.notas.splice(i,1);
    }
    if(d.cat&&cat.fecha===d.fecha)for(const k in d.cat)if(d.cat[k]===undefined)delete cat[k];else cat[k]=d.cat[k];
  });
  return dejadas;
}
function anotarRepintar(){
  renderHome();
  if(currentRamoId&&S.ramos.some(r=>r.id===currentRamoId))renderRamo();
  if(typeof renderAgenda==='function')renderAgenda();
}
function anotarGuardar(items){
  const cierreAntes=typeof estadoCierreWrapped==='function'?estadoCierreWrapped():null;
  const promedios=new Map(),vueltas=[],hechos=[];
  for(const x of items){
    // El ramo se busca de nuevo: al sincronizar puede ser otro objeto.
    const r=S.ramos.find(y=>y.id===x.ramo.id);if(!r)continue;
    if(!promedios.has(r))promedios.set(r,ramoAvg(r));
    const d=anotarEscribir(r,x);if(d){vueltas.push(d);hechos.push({...x,ramo:r});}
  }
  closeModal();if(!hechos.length)return;
  save();
  const notas=hechos.filter(x=>x.cambiaNota),fechas=hechos.filter(x=>x.cambiaFecha);
  // Los mismos nombres que en la ficha: así los tableros siguen contando las notas.
  notas.forEach(()=>track('set_nota_directa',{desde:'escribiendo'}));
  track('anotar_escribiendo',{notas:notas.length,fechas:fechas.length});
  anotarRepintar();
  if(notas.length){vibrar('nota');momentoResena('nota');}
  const r=hechos[0].ramo,cuantas=(n,x)=>`${n} ${x}${n===1?'':'s'}`;
  const texto=notas.length&&(cierreAntes&&avisoCierreTrasNota(cierreAntes,notas.at(-1).ramo))
    ||(hechos.length===1?notas.length?lecturaDespuesDeNota(r,promedios.get(r)):`${hechos[0].nombre}, ${anotarTextoFecha(hechos[0])}. Ya está en tu Agenda`
      :`Guardamos ${[notas.length&&cuantas(notas.length,'nota'),fechas.length&&cuantas(fechas.length,'fecha')].filter(Boolean).join(' y ')}`);
  showToast(texto,false,{etiqueta:'Deshacer',alTocar:()=>{
    const dejadas=anotarReponer(vueltas);save();track('deshacer_nota');anotarRepintar();
    showToast(dejadas?'Algo cambió entremedio y lo dejamos como está':'Todo como estaba',!!dejadas);
  }});
}

// ── La hoja ──
function anotarTextoFecha(x){
  const d=formatEventDate(x.fecha);
  return `${d.dow} ${d.day} ${d.mon}${x.hora?`, ${x.hora}`:''}${x.sala?`, sala ${x.sala}`:''}`;
}
// Ejemplos con sus propios ramos: enseñan cómo se escribe mejor que una ayuda.
function anotarEjemplos(){
  const corto=r=>{const p=r.nombre.split(/[:(]/)[0].trim().split(/\s+/);return p.length>1&&p[0].length>3&&/^([IVX]+|\d)$/.test(p[1])?p.slice(0,2).join(' '):p.length>3?p.find(x=>x.length>6)||p[0]:p.join(' ');};
  const pendientes=que=>S.ramos.map(r=>anotarLugares(r).find(l=>l.tipo&&anotarVacio(l,'valor')&&(que==='valor'||anotarVacio(l,'fecha')))).filter(Boolean);
  const a=pendientes('valor')[0],b=pendientes('fecha').find(l=>l.ramo!==a?.ramo)||pendientes('fecha')[0];
  const max=escalaNotas().max,nota=max>20?'72':max>10?'14':'5,4';
  return [a&&`${nota} en ${a.nombre} de ${corto(a.ramo)}`,b&&`${b.nombre} de ${corto(b.ramo)} el viernes a las 18:30`].filter(Boolean);
}
function abrirAnotarEscribiendo({ramoId=null,desde='inicio'}={}){
  if(!(S.ramos||[]).length)return;
  const caja=document.getElementById('modal-content'),fuera=new Set(),puestas=new Set(),dudas={};let leido={items:[],sinLeer:0};
  const ejemplos=anotarEjemplos();
  // Sus estilos viven acá y no en styles.css, que baja entero al abrir la app.
  caja.innerHTML=`<style>
    .an-texto{display:block;width:100%;min-height:76px;max-height:32vh;padding:13px 14px;border:1px solid var(--border2);border-radius:14px;background:var(--card);color:var(--fg);font:400 1.0625rem/1.4 var(--font-ui);resize:none}
    .an-texto:focus-visible{outline:2px solid var(--primary);outline-offset:1px}
    .an-ayuda{margin:18px 0 6px;color:var(--fg2);font-size:.8125rem;line-height:1.4}
    .an-lista{margin:14px 0 0;padding:0;list-style:none;border-radius:14px;background:var(--card);overflow:hidden}
    .an-lista:empty{display:none}
    .an-lista>li+li{border-top:1px solid var(--border)}
    .an-fila{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:11px 14px;border:0;background:none;color:var(--fg);font:inherit;text-align:left}
    button.an-fila{cursor:pointer}
    .an-fila:focus-visible{outline:2px solid var(--primary);outline-offset:-3px;border-radius:14px}
    .an-que{flex:1;min-width:0;display:grid;gap:2px;overflow-wrap:anywhere;hyphens:auto}
    .an-que strong{font-size:1rem;font-weight:600;line-height:1.25}
    .an-que span{color:var(--fg2);font-size:.8125rem;line-height:1.35}
    .an-que .an-ojo{color:var(--fg);font-weight:500}
    .an-nota{font-size:1.75rem;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
    .an-cuando{max-width:46%;text-align:right;font-size:.9375rem;font-weight:600;line-height:1.25;font-variant-numeric:tabular-nums}
    .an-marca{flex:none;width:24px;height:24px;display:grid;place-items:center;border:1.5px solid var(--fg3);border-radius:50%}
    .an-marca svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}
    [aria-checked=true] .an-marca{border-color:var(--primary);background:var(--primary);color:var(--primary-fg,#fff)}
    [aria-checked=true] .an-marca svg{visibility:visible}
    [aria-checked=false] :is(.an-nota,.an-cuando,.an-que strong){opacity:.55}
    .an-elegir{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 13px}
    .an-elegir button,.an-ejemplo{min-height:44px;padding:9px 14px;border:1px solid var(--border2);border-radius:12px;background:var(--card);color:var(--fg);font:500 .9375rem/1.3 var(--font-ui);text-align:left;cursor:pointer}
    .an-ejemplo{display:block;width:100%;margin-top:8px;border-color:transparent}
  </style>
  <h2 class="modal-title" id="modal-titulo">Escríbelo y lo anotamos</h2>
  <textarea class="an-texto" id="an-texto" rows="2" maxlength="${ANOTAR_MAX_TEXTO}" aria-label="Notas o fechas" aria-describedby="an-ayuda" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="${esc(ejemplos[0]?.length<34?ejemplos[0]:'Una nota o una fecha')}"></textarea>
  <ul class="an-lista" id="an-lista"></ul>
  <div id="an-ayuda"></div><p class="sr-only" id="an-estado" role="status"></p>
  <div class="modal-btns"><button type="button" class="btn-cancel" data-an="cancelar">Cancelar</button><button type="button" class="btn-confirm" data-an="guardar" disabled>Guardar</button></div>`;
  const texto=caja.querySelector('#an-texto'),lista=caja.querySelector('#an-lista'),ayuda=caja.querySelector('#an-ayuda'),guardar=caja.querySelector('[data-an=guardar]');
  const llave=x=>x.clave+x.texto;
  // Lo que reemplaza una nota, o la fecha de algo ya rendido, parte apagado, salvo que
  // sea lo único que se escribió: ahí corregir es justo lo que se pidió. Una fecha
  // que se movió va prendida, con la de antes a la vista.
  const va=x=>x.estado==='lista'&&!fuera.has(llave(x))&&(puestas.has(llave(x))||x.pisaNota===null&&(x.pisaFecha===null||x.nota?.valor==null)||leido.items.length===1);
  const fila=(x,i)=>{
    const nombreMencion=x.mencion?x.texto.replace(/\s+/g,' ').trim():x.texto,ramo=x.ramo?.nombre||'';
    if(x.estado==='duda')return `<li><div class="an-fila"><span class="an-que"><strong>${esc(nombreMencion)}</strong><span>¿De qué ramo es?</span></span></div><div class="an-elegir">${x.opciones.map(r=>`<button type="button" data-an-ramo="${esc(r.id)}" data-i="${i}">${esc(r.nombre)}</button>`).join('')}</div></li>`;
    if(x.estado==='incompleta')return leido.items.length===1?'':`<li><div class="an-fila"><span class="an-que"><strong>${esc(nombreMencion)}</strong><span>Falta la nota o la fecha</span></span></div></li>`;
    if(x.estado==='sin_lugar')return `<li><div class="an-fila"><span class="an-que"><strong>${esc(nombreMencion)}</strong><span>${ramo?`No encontramos esa evaluación en ${esc(ramo)}`:'No encontramos esa evaluación en tus ramos'}</span></span></div></li>`;
    if(x.estado==='nota_invalida')return `<li><div class="an-fila"><span class="an-que"><strong>${esc(x.nombre)}</strong><span>${esc(ramo)}</span><span class="an-ojo">«${esc(x.crudo)}» no es una nota ${esc(rangoNotasTexto())}</span></span></div></li>`;
    const avisos=[x.estado==='igual'?'Ya está anotada así':'',x.pisaNota!==null?`Reemplaza tu ${fmtNota(x.pisaNota)}`:'',x.pisaFecha?`Antes: ${anotarTextoFecha({fecha:x.pisaFecha})}`:'',
      x.choca?`Ojo: ese día cae ${TOMAS_DIAS[anotarDiaSemana(x.fecha)]}`:'',x.puntos?textoPuntosNota(x.puntos):''].filter(Boolean);
    const valor=x.valor!==null&&x.valor!==undefined?`<span class="an-nota" style="color:${getColor(x.valor)}">${esc(fmtNota(x.valor))}</span>`:'';
    const cuando=x.fecha?`<span class="an-cuando">${esc(anotarTextoFecha(x))}</span>`:'';
    const dentro=`<span class="an-que"><strong>${esc(x.nombre)}</strong><span>${esc(ramo)}</span>${anotarEfecto(x)}${avisos.map(a=>`<span class="an-ojo">${esc(a)}</span>`).join('')}${valor&&cuando?`<span>${esc(anotarTextoFecha(x))}</span>`:''}</span>${valor||cuando}`;
    if(x.estado==='igual')return `<li><div class="an-fila">${dentro}</div></li>`;
    return `<li><button type="button" class="an-fila" role="checkbox" aria-checked="${va(x)}" data-an-fila="${i}"><span class="an-marca" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>${dentro}</button></li>`;
  };
  // Con una sola nota, cómo queda el ramo antes de guardar.
  function anotarEfecto(x){
    if(!x.cambiaNota||leido.items.length>1)return '';
    const antes=ramoAvg(x.ramo),copia=JSON.parse(JSON.stringify(x.ramo));
    try{anotarEscribir(copia,x);}catch(e){return '';}
    const despues=ramoAvg(copia);
    if(despues===null)return '';
    const a=antes===null?null:fmtNotaRamo(x.ramo,antes),d=fmtNotaRamo(copia,despues);
    return `<span>${a===null||a===d?`Tu promedio ${a===d?'sigue en':'queda en'} ${d}`:`Tu promedio pasa de ${a} a ${d}`}</span>`;
  }
  const pintar=()=>{
    leido=leerAnotaciones(texto.value,{ramoId,dudas});
    const listas=leido.items.filter(va),escrito=!!texto.value.trim();
    lista.innerHTML=leido.items.map(fila).join('');
    guardar.disabled=!listas.length;
    guardar.textContent=listas.length>1?`Guardar ${listas.length}`:'Guardar';
    ayuda.innerHTML=!escrito?`<p class="an-ayuda">Una nota, una fecha, o el mensaje del curso con todas las fechas. Por ejemplo:</p>${ejemplos.map(e=>`<button type="button" class="an-ejemplo" data-an-ejemplo>${esc(e)}</button>`).join('')}`
      :!leido.items.length||leido.items.every(x=>x.estado==='incompleta')?'<p class="an-ayuda">Escribe la evaluación, el ramo y su nota o su fecha.</p>'
      :leido.sinLeer?`<p class="an-ayuda">Hay ${leido.sinLeer} ${leido.sinLeer===1?'parte que no entendimos':'partes que no entendimos'}. No se guarda${leido.sinLeer===1?'':'n'}.</p>`:'';
    texto.style.height='auto';texto.style.height=Math.max(76,texto.scrollHeight+2)+'px';
  };
  // A quien usa lector de pantalla se le dice cuando deja de escribir, no por letra.
  let decir;
  const anunciar=()=>{clearTimeout(decir);decir=setTimeout(()=>{const e=document.getElementById('an-estado');if(!e)return;const l=leido.items.filter(va);
    e.textContent=l.length===1?`${l[0].nombre} de ${l[0].ramo.nombre}: ${[l[0].valor!==null?fmtNota(l[0].valor):'',l[0].fecha?anotarTextoFecha(l[0]):''].filter(Boolean).join(', ')}`:l.length?`${l.length} listas para guardar`:'';},700);};
  const mandar=()=>{const l=leido.items.filter(va);if(l.length)anotarGuardar(l);};
  texto.addEventListener('input',()=>{pintar();anunciar();});
  // Enter guarda cuando es una sola línea; al pegar o escribir una lista, baja de línea.
  texto.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&(e.metaKey||e.ctrlKey||!texto.value.includes('\n')&&leido.items.length===1&&va(leido.items[0]))){e.preventDefault();mandar();}});
  caja.querySelector('[data-an=cancelar]').addEventListener('click',()=>closeModal());
  guardar.addEventListener('click',mandar);
  ayuda.addEventListener('click',e=>{const b=e.target.closest('[data-an-ejemplo]');if(!b)return;texto.value=b.textContent;pintar();anunciar();texto.focus();});
  lista.addEventListener('click',e=>{
    const ramo=e.target.closest('[data-an-ramo]'),f=e.target.closest('[data-an-fila]');
    if(ramo){dudas[leido.items[ramo.dataset.i].texto]=ramo.dataset.anRamo;pintar();anunciar();guardar.focus({preventScroll:true});return;}
    if(!f)return;
    const x=leido.items[f.dataset.anFila],k=llave(x);
    if(va(x)){fuera.add(k);puestas.delete(k);}else{fuera.delete(k);puestas.add(k);}
    pintar();lista.querySelector(`[data-an-fila="${f.dataset.anFila}"]`)?.focus({preventScroll:true});
  });
  pintar();openModal();enfocarEnHoja(texto);track('anotar_escribiendo_abrir',{desde});
}

// ── La hora y la sala, propuestas al poner una fecha ──
// Las otras interrogaciones del ramo fueron a las 18:30, o ese día hay clase del
// ramo: se ofrece bajo el campo y la persona decide. La llama sincronizarHora.
function horaPropuesta(r,nombre,fecha){
  const tipo=anotarMenciones(anotarPlano(nombre||''))[0]?.tipo;
  const otras=tipo?(r.categorias||[]).flatMap(c=>[c,...(c.notas||[])].filter(x=>x.hora&&x.fecha&&x.fecha!==fecha&&(anotarMenciones(anotarPlano(x.nombre||''))[0]||anotarMenciones(anotarPlano(c.nombre))[0])?.tipo===tipo)):[];
  if(otras.length){
    const horas=new Set(otras.map(x=>x.hora)),salas=new Set(otras.map(x=>x.sala||''));
    // Si cada una fue a una hora distinta no hay costumbre que proponer.
    if(horas.size>1)return null;
    const sala=salas.size===1?[...salas][0]:'';
    return {hora:otras[0].hora,sala,texto:`${otras.length===1?`${otras[0].nombre} fue`:'Las otras fueron'} a las ${otras[0].hora}${sala?` en ${sala}`:''}`};
  }
  const dia=['D','L','M','W','J','V','S'][anotarDiaSemana(fecha)],b=(r.horario||[]).filter(x=>(x.dias||[]).includes(dia)&&HORA_RE.test(x.inicio||''));
  return b.length===1?{hora:b[0].inicio,sala:b[0].sala||'',texto:`Ese día tienes clase a las ${b[0].inicio}${b[0].sala?` en ${b[0].sala}`:''}`}:null;
}
function sugerirHora(idBase){
  const f=document.getElementById(idBase+'-fecha'),h=document.getElementById(idBase+'-hora'),s=document.getElementById(idBase+'-sala'),caja=f?.closest('.modal-input,[style]');
  document.getElementById(idBase+'-propuesta')?.remove();
  if(!f?.value||!h||h.value||!caja||!/^m-(nota|cat|casilla-\d+)$/.test(idBase))return;
  const r=S.ramos.find(x=>x.id===(f.closest('[data-ramo-id]')?.dataset.ramoId||currentRamoId));if(!r)return;
  const nombre=document.getElementById(idBase+'-name')?.value||f.getAttribute('aria-label')||document.getElementById('modal-titulo')?.textContent||'';
  const p=horaPropuesta(r,nombre.replace(/^Fecha de /,''),f.value);if(!p)return;
  const fila=document.createElement('p');
  fila.id=idBase+'-propuesta';fila.style.cssText='display:flex;flex:1 1 100%;align-items:center;gap:8px;margin:0;font-size:.8125rem;line-height:1.35;color:var(--fg2)';
  const texto=document.createElement('span'),b=document.createElement('button');
  texto.style.flex='1';texto.textContent=p.texto;b.type='button';b.textContent='Usar';
  b.style.cssText='flex:0 0 auto;min-height:44px;padding:0 14px;background:var(--card);border:1px solid var(--border2);border-radius:8px;color:var(--fg);font-size:.8125rem;font-weight:600;cursor:pointer';
  b.onclick=()=>{h.value=p.hora;if(s&&!s.value)s.value=p.sala;fila.remove();(s||h).focus({preventScroll:true});};
  h.addEventListener('input',()=>fila.remove(),{once:true});
  fila.append(texto,b);caja.append(fila);
}
