// Lo común de /nota-examen y /promedio. No calcula nada por su cuenta: arma un
// ramo como los de la app y se lo pasa al motor (engine.js), con las reglas de
// la universidad elegida (GH_REGLAS_NOTA_POR_TENANT). No guarda ni envía notas.
(function(global){
  'use strict';
  const sinTildes=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

  function numero(texto){
    const s=String(texto||'').trim().replace(/\s|%/g,'').replace(',','.');
    return /^\d*\.?\d+$|^\d+\.$/.test(s)?parseFloat(s):NaN;
  }
  // En Chile un 4,5 también se escribe «45». Fuera de 1,0 a 7,0 no es una nota.
  function nota(texto){
    let n=numero(texto);
    if(/^\d\d$/.test(String(texto).trim())&&n>=10&&n<=70)n/=10;
    return n>=1&&n<=7?n:NaN;
  }
  function coma(n,decimales){
    return (decimales==null?String(Math.round(n*100)/100):n.toFixed(decimales)).replace('.',',');
  }
  // Una nota necesaria sube a la décima: con una menos puede no alcanzar.
  const subirDecima=n=>Math.max(1,Math.ceil((n-1e-9)*10)/10);

  function calculo(u){
    return gh_crearCalculoRamo({normName:sinTildes,copiarRecuperativo:x=>x,definicionPresetDelRamo:()=>null,ramos:()=>[],tenant:()=>u||null});
  }
  // `partes`: [{nombre,peso,nota}], con nota null si todavía no se rinde.
  function ramo(partes,u,gates){
    return {id:'publico',nombre:'Ramo',origen:u?{tenant:u}:undefined,gates:gates||[],
      categorias:partes.map((p,i)=>({id:'c'+i,nombre:p.nombre,peso:p.peso,notas:[{id:'n'+i,nombre:p.nombre,valor:p.nota}]}))};
  }
  function oficial(valor,u){return gh_notaOficial(valor,gh_reglasNota(u||null));}

  // Lo que responde /nota-examen. `minimo` es la nota mínima que pide el
  // programa en el examen: sin ella el ramo no pasa de 3,9.
  function examen({presentacion,peso,u,meta=4,minimo=null}){
    const gates=minimo?[{type:'min_grade_required',origen:'editor',catId:'c1',min:minimo,cap:3.9}]:[];
    const c=calculo(u);
    const armar=e=>ramo([{nombre:'Presentación',peso:100-peso,nota:presentacion},{nombre:'Examen',peso,nota:e}],u,gates);
    const regla=gh_reglasNota(u||null).examenFinal;
    // Con el margen del motor: 2,3 al 6 % y 3,3 al 14 % son 3,0 justo, pero
    // llegan como 2,9999999999999996.
    const sinDerecho=!!regla&&regla.sobre==='presentacion'&&!gh_cumpleCompuerta(presentacion,regla);
    const final=e=>oficial(c.ramoAvg(armar(e)),u);
    const cruda=c.notaNecesaria(armar(null),meta);
    let necesaria=subirDecima(cruda);
    // La cifra que se muestra tiene que alcanzar de verdad: se comprueba con
    // la nota final, no solo con el despeje.
    while(necesaria<=7&&final(necesaria)<meta-1e-9)necesaria=Math.round((necesaria+.1)*10)/10;
    return {necesaria,alcanza:!sinDerecho&&necesaria<=7,sinDerecho,final};
  }

  // Promedio ponderado de lo que tiene nota y peso (porcentajes o créditos).
  function promedio(partes){
    const con=partes.filter(p=>Number.isFinite(p.nota)&&p.peso>0);
    if(!con.length)return null;
    return calculo(null).ramoAvg(ramo(con,null));
  }
  const nivel=n=>n>=5?'bien':n>=4?'borde':'mal';

  // Abrir GradeHub: el mismo camino que calculadora.html. Espera a que salga la
  // medición con un límite breve, y nunca lleva notas en la URL.
  function medirSalida(enlace,evento){
    if(!enlace)return;
    enlace.addEventListener('click',function(e){
      if(typeof gtag!=='function')return;
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){gtag('event',evento);return;}
      e.preventDefault();
      const destino=this.href;let ido=false;
      const seguir=()=>{if(ido)return;ido=true;location.href=destino;};
      setTimeout(seguir,250);
      gtag('event',evento,{event_callback:seguir,event_timeout:250});
    });
  }
  function medirUnaVez(evento){let hecho=false;return()=>{if(hecho)return;hecho=true;if(typeof gtag==='function')gtag('event',evento);};}

  const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  // Lista de filas editable (nombre, nota, peso). `alCambiar` recibe las filas leídas.
  function filas(lista,{ejemplos,peso,alCambiar}){
    let n=0;
    function agregar(enfocar){
      const i=n++,li=document.createElement('li');
      const campo=(clase,etiqueta,ayuda,modo)=>{
        const x=document.createElement('input');
        x.type='text';x.className=clase;x.autocomplete='off';x.setAttribute('aria-label',etiqueta+', fila '+(i+1));
        x.placeholder=ayuda;if(modo)x.inputMode=modo;
        x.addEventListener('input',avisar);li.appendChild(x);return x;
      };
      const ej=ejemplos[i]||[];
      const primero=campo('f-nombre','Nombre',ej[0]||'');
      campo('f-nota','Nota',ej[1]||'','decimal');
      campo('f-peso',peso,ej[2]||'','decimal');
      const b=document.createElement('button');
      b.type='button';b.className='quitar';b.setAttribute('aria-label','Quitar fila '+(i+1));b.innerHTML=X;
      b.addEventListener('click',()=>{
        const vecino=li.nextElementSibling||li.previousElementSibling;
        if(lista.children.length>1)li.remove();else li.querySelectorAll('input').forEach(x=>{x.value='';});
        const foco=(vecino||li).querySelector('input');if(foco)foco.focus();
        avisar();
      });
      li.appendChild(b);lista.appendChild(li);
      if(enfocar)primero.focus();
    }
    function leer(){
      return [...lista.children].map(li=>{
        const v=c=>li.querySelector(c),t=v('.f-nota').value.trim(),p=v('.f-peso').value.trim();
        const f={nombre:v('.f-nombre').value.trim(),nota:t?nota(t):null,peso:p?numero(p):null};
        const malaNota=Number.isNaN(f.nota),malPeso=Number.isNaN(f.peso)||f.peso>999;
        [['.f-nota',malaNota],['.f-peso',malPeso]].forEach(([c,mal])=>{mal?v(c).setAttribute('aria-invalid','true'):v(c).removeAttribute('aria-invalid');});
        f.mala=malaNota||malPeso;
        return f;
      });
    }
    function avisar(){alCambiar(leer());}
    return {agregar,leer};
  }

  global.GHCalc={numero,nota,coma,subirDecima,examen,promedio,oficial,nivel,filas,medirSalida,medirUnaVez};
})(globalThis);
