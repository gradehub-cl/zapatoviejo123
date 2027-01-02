// Imagen del horario para compartir (la pide proximoImagenHorario de
// src/app/proximo-semestre.js). Clara y fija: no sigue el tema, la ven otras personas.
async function proximoImagenHorario(c,periodo){
  if(typeof document==='undefined'||typeof document.createElement!=='function')return null;
  const cv=document.createElement('canvas');
  const g=cv&&typeof cv.getContext==='function'&&cv.getContext('2d');
  if(!g||typeof cv.toBlob!=='function')return null;
  const modulos=armadorModulosValidos(),bloques=c.bloques||[];
  if(!bloques.length)return null;
  const dias=PROXIMO_DIAS_SEMANA.concat(bloques.some(b=>b.dia==='S')?['S']:[]);
  const mods=bloques.map(b=>b.modulo),desde=Math.min(...mods),hasta=Math.max(...mods);
  const nombreDia=Object.fromEntries(DIAS_HORARIO);
  const fuente='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  const W=1080,M=64,colHora=120,alto=96,cab=56,top=200;
  const filasGrilla=hasta-desde+1,listaY=top+cab+filasGrilla*alto+56;
  const H=listaY+c.ramos.length*52+120;
  cv.width=W;cv.height=H;
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  g.fillStyle='#14201e';g.font=`700 52px ${fuente}`;g.textBaseline='alphabetic';
  g.fillText(`Mi horario ${periodo}`,M,M+52);
  g.fillStyle='#4b5a57';g.font=`500 30px ${fuente}`;
  g.fillText(`${c.diasFijos} día${c.diasFijos!==1?'s':''} con clases · ${c.ventanas} ventana${c.ventanas!==1?'s':''}`,M,M+104);
  const ancho=(W-2*M-colHora)/dias.length;
  g.textAlign='center';g.font=`600 28px ${fuente}`;g.fillStyle='#4b5a57';
  dias.forEach((d,j)=>g.fillText((nombreDia[d]||d).slice(0,3),M+colHora+ancho*j+ancho/2,top+36));
  const caja=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  for(let m=desde;m<=hasta;m++){
    const y=top+cab+(m-desde)*alto;
    g.textAlign='right';g.fillStyle='#4b5a57';g.font=`500 26px ${fuente}`;
    g.fillText((modulos[m]||[])[0]||String(m),M+colHora-16,y+alto/2+9);
    dias.forEach((d,j)=>{
      const x=M+colHora+ancho*j+3,aca=bloques.filter(b=>b.dia===d&&b.modulo===m);
      caja(x,y+3,ancho-6,alto-6,14);
      if(!aca.length){g.fillStyle='#f2f4f3';g.fill();return;}
      const fija=aca.some(b=>b.fijo);
      g.fillStyle=fija?'#cfe9e4':'#ffffff';g.fill();
      if(!fija){g.lineWidth=3;g.strokeStyle='#0d7a6b';g.stroke();}
      g.textAlign='center';g.fillStyle='#14201e';g.font=`700 ${aca.length>1?22:26}px ${fuente}`;
      aca.forEach((b,k)=>g.fillText(b.sigla,x+(ancho-6)/2,y+alto/2+9+(k-(aca.length-1)/2)*28));
    });
  }
  g.textAlign='left';
  c.ramos.forEach((r,k)=>{
    const y=listaY+k*52,s=r.secciones[0];
    g.fillStyle='#14201e';g.font=`700 30px ${fuente}`;g.fillText(r.sigla,M,y);
    g.fillStyle='#4b5a57';g.font=`500 30px ${fuente}`;g.fillText(`Secc. ${s.seccion}${ofertaSinNrc()?'':` · NRC ${s.nrc}`}`,M+200,y);
  });
  g.fillStyle='#0d7a6b';g.font=`600 28px ${fuente}`;g.fillText('Armado con GradeHub · gradehub.cl',M,H-56);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  if(!blob||typeof File!=='function')return null;
  return new File([blob],`horario-${periodo}.png`,{type:'image/png'});
}
