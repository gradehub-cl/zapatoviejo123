// La página del horario que alguien compartió (gradehub.cl/horario?de=usuario#…).
// Muestra la grilla sin cuenta. «Armar el mío» deja el horario en este
// navegador (nunca en una dirección que llegue al servidor) y sigue en la app
// web: ahí lo toma abrirHorarioPendiente (src/app/compartir-horario.js) después
// de entrar o crear la cuenta. El link inválido no muestra nada a medias.
(function(){
  'use strict';
  const el=id=>document.getElementById(id);
  const medir=(n,d)=>{try{gtag('event',n,d||{});}catch(e){}};
  // Lee lo mismo que leerHorarioCompartido (allá está el formato).
  function leer(codigo){
    const partes=String(codigo||'').replace(/^#/,'').split('~');
    if(!partes[1]||partes.length>9||String(codigo).length>4000)return null;
    const cab=/^1\.([a-z][a-z0-9_-]{1,19})\.(\d{4}-[12v])\.(\d{1,2})((?:-\d{4}){1,16})$/.exec(partes[0]);
    if(!cab)return null;
    const desde=Number(cab[3]),horas=Object.fromEntries(cab[4].slice(1).split('-').map((h,i)=>[desde+i,h.slice(0,2)+':'+h.slice(2)]));
    const texto=(t,n)=>t==='0'?'':decodeURIComponent(t.replace(/_/g,' ')).replace(/\s+/g,' ').trim().slice(0,n);
    const ramos=[],bloques=[];
    try{
      for(const p of partes.slice(1)){
        const c=p.split('.');
        if(c.length!==6||!/^\d{1,3}$/.test(c[1])||!/^\d{1,9}$/.test(c[2])||c.slice(4).some(x=>!/^(0|(?:[LMWJVSD]\d{1,2}){1,40})$/.test(x)))return null;
        const sigla=texto(c[0],60);
        if(!sigla||ramos.some(r=>r.sigla===sigla))return null;
        ramos.push({sigla,nombre:texto(c[3],40)||sigla,seccion:Number(c[1])||null,nrc:Number(c[2])||null});
        for(const [celdas,fijo] of [[c[5],true],[c[4],false]])for(const m of celdas.matchAll(/([LMWJVSD])(\d{1,2})/g)){
          if(!horas[m[2]])return null;
          bloques.push({sigla,dia:m[1],modulo:Number(m[2]),fijo});
        }
      }
    }catch(e){return null;}
    return bloques.length?{tenant:cab[1],periodo:cab[2],horas,ramos,bloques}:null;
  }
  if(typeof window!=='undefined')window.leerHorarioDelLink=leer;

  const DIAS=[['L','Lunes','Lu'],['M','Martes','Ma'],['W','Miércoles','Mi'],['J','Jueves','Ju'],['V','Viernes','Vi'],['S','Sábado','Sá'],['D','Domingo','Do']];
  // Todo entra como texto (textContent): el link lo puede escribir cualquiera.
  function nodo(tag,clase,texto){const n=document.createElement(tag);if(clase)n.className=clase;if(texto!==undefined)n.textContent=texto;return n;}
  // Lo que cabe en una celda del teléfono: la sigla, o el nombre acortado.
  function corto(r){
    if(r.sigla!==r.nombre&&r.sigla.length<=10||/^[A-Z]{2,5}[- ]?\d{2,5}[A-Z]?$/.test(r.sigla))return r.sigla;
    const p=r.nombre.split(' ').filter(x=>!/^(de|del|la|las|el|los|y|e|en|a|al|para|con|por)$/i.test(x)),fin=p.length>1&&/^([IVX]{1,4}|\d{1,2})$/.test(p[p.length-1])?' '+p[p.length-1]:'';
    return (p[0]||r.nombre).slice(0,8)+fin;
  }
  function pintarGrilla(h){
    const color=s=>'c'+h.ramos.findIndex(r=>r.sigla===s)%8,porSigla=new Map(h.ramos.map(r=>[r.sigla,r]));
    const dias=DIAS.filter(([d],i)=>i<5||h.bloques.some(b=>b.dia===d));
    const t=nodo('table','grilla'),cab=nodo('tr');
    const esquina=nodo('th');esquina.scope='col';esquina.append(nodo('span','oculto','Hora'));cab.append(esquina);
    for(const [,largo,breve] of dias){const th=nodo('th','',breve);th.scope='col';th.abbr=largo;th.setAttribute('aria-label',largo);cab.append(th);}
    const thead=nodo('thead');thead.append(cab);
    const tbody=nodo('tbody'),mods=h.bloques.map(b=>b.modulo);
    for(let m=Math.min(...mods);m<=Math.max(...mods);m++){
      const fila=nodo('tr'),hora=nodo('th','',h.horas[m]&&h.horas[m]!=='00:00'?h.horas[m]:String(m));hora.scope='row';fila.append(hora);
      for(const [d] of dias){
        const aca=h.bloques.filter(b=>b.dia===d&&b.modulo===m),td=nodo('td');
        if(aca.length)td.className=(aca.some(b=>b.fijo)?'con ':'ayu ')+color(aca[0].sigla);
        aca.forEach((b,i)=>{if(i)td.append(nodo('br'));td.append(corto(porSigla.get(b.sigla)));if(!b.fijo)td.append(nodo('span','oculto',' ayudantía'));});
        fila.append(td);
      }
      tbody.append(fila);
    }
    t.append(thead,tbody);el('grilla').replaceChildren(t);
    el('leyenda').hidden=h.bloques.every(b=>b.fijo);
  }
  function pintarRamos(h){
    el('ramos').replaceChildren(...h.ramos.map((r,i)=>{
      const li=nodo('li','c'+i%8),datos=nodo('div'),punto=nodo('span','punto');punto.setAttribute('aria-hidden','true');
      datos.append(nodo('b','',r.nombre));
      const meta=[r.sigla!==r.nombre?r.sigla:'',r.seccion?'Secc. '+r.seccion:''].filter(Boolean).join(' · ');
      if(meta)datos.append(nodo('small','',meta));
      li.append(punto,datos);
      if(r.nrc){
        const b=nodo('button','nrc','NRC '+r.nrc);b.type='button';b.setAttribute('aria-label',`Copiar NRC ${r.nrc} de ${r.nombre}`);
        b.addEventListener('click',async()=>{
          try{await navigator.clipboard.writeText(String(r.nrc));b.textContent='Copiado';el('estado').textContent=`NRC ${r.nrc} copiado`;setTimeout(()=>{b.textContent='NRC '+r.nrc;},1600);}
          catch(e){el('estado').textContent='No se pudo copiar';}
        });
        li.append(b);
      }
      return li;
    }));
  }
  function partir(){
    const codigo=location.hash.slice(1),h=leer(codigo);
    const q=new URLSearchParams(location.search).get('de')||'',de=/^[A-Za-z0-9._]{3,20}$/.test(q)?q.toLowerCase():'';
    const destino=de?'/?amigo='+encodeURIComponent(de):'/?horario=1';
    if(!h){
      el('titulo').textContent='El link está incompleto';
      el('resumen').textContent='Pídele a quien te lo mandó que lo comparta de nuevo, o arma el tuyo desde cero.';
      medir('horario_compartido_roto');return;
    }
    const dias=new Set(h.bloques.map(b=>b.dia)).size,n=h.ramos.length;
    el('titulo').textContent=de?`El horario de @${de}`:'Te compartieron un horario';
    document.title=el('titulo').textContent+' · GradeHub';
    el('resumen').textContent=`Toma de ramos ${h.periodo} · ${n} ramo${n===1?'':'s'} · ${dias} día${dias===1?'':'s'} con clases`;
    pintarGrilla(h);pintarRamos(h);
    el('nota').textContent='Es un plan: las secciones y los cupos pueden cambiar. Confírmalos en tu universidad antes de inscribir.';
    el('cuerpo').hidden=false;
    el('armar').textContent='Armar el mío con estos ramos';
    el('armar').href=destino;
    el('armar').addEventListener('click',()=>{
      try{localStorage.setItem('gradehub_horario_compartido',JSON.stringify({codigo,de,fecha:Date.now()}));}catch(e){}
      medir('horario_compartido_armar',{con_username:!!de});
    });
    const ua=navigator.userAgent||'';
    if(/Android|iPad|iPhone|iPod/.test(ua)){
      el('app').href='cl.gradehub.app://horario'+(de?'?de='+encodeURIComponent(de):'')+'#'+codigo;
      el('app').hidden=false;
      el('app').addEventListener('click',()=>medir('horario_compartido_app'));
    }
    medir('horario_compartido_visto',{ramos:n,con_username:!!de});
  }
  if(typeof document!=='undefined'&&el('titulo'))partir();
  // Pegar otro link en la misma pestaña cambia solo el fragmento.
  if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('hashchange',()=>location.reload());
})();
