// Por dónde llegó cada cuenta (feria o anuncio), src/app-session/canal-entrada.js.
// Solo viaja el nombre de la campaña, vence a los 30 días y recargar no cuenta doble.
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
function abrir(search,almacen={}){
  const eventos=[],oyentes={};
  const ctx={URLSearchParams,location:{search},track:(e,p)=>eventos.push([e,{...p}]),
    localStorage:{getItem:k=>k in almacen?almacen[k]:null,setItem:(k,v)=>{almacen[k]=v;}},
    document:{addEventListener:(t,f)=>{oyentes[t]=f;}}};
  vm.createContext(ctx);vm.runInContext(leer('src/app-session/canal-entrada.js'),ctx);
  return {ctx,eventos,almacen,canal:t=>ctx.canalEntrada(t)?.canal,tocar:href=>{const a={href};oyentes.click({target:{closest:()=>a}});return a;}};
}
const uno=abrir('?utm_source=instagram&utm_campaign=Meta_Enero');
chk('el anuncio queda como canal',uno.canal()==='meta-enero');
chk('la llegada se cuenta una vez',JSON.stringify(uno.eventos)==='[["canal_llegada",{"canal":"meta-enero"}]]');
chk('recargar no la cuenta de nuevo',!abrir('?utm_campaign=meta-enero',uno.almacen).eventos.length);
chk('volver sin enlace conserva el canal',abrir('',uno.almacen).canal()==='meta-enero');
chk('vence a los 30 días',uno.canal(Date.now()+31*864e5)===undefined);
const feria=abrir('?stand=Bienvenida-UC',uno.almacen);
chk('el QR de la feria manda sobre el anuncio anterior',feria.canal()==='feria-bienvenida-uc');
for(const malo of ['ana@correo.cl','<script>','a'.repeat(60),''])chk('no guarda «'+malo.slice(0,14)+'»',!abrir('?utm_campaign='+encodeURIComponent(malo)).canal());
chk('un guardado roto no bota la app',abrir('',{gradehub_canal:'{'}).canal()===undefined);
const play='https://play.google.com/store/apps/details?id=cl.gradehub.app',apple='https://apps.apple.com/cl/app/id6834207639';
const a=feria.tocar(play);
chk('Google Play recibe el canal',new URLSearchParams(new URL(a.href).searchParams.get('referrer')).get('utm_campaign')==='feria-bienvenida-uc');
chk('y el toque se cuenta',JSON.stringify(feria.eventos.at(-1))==='["canal_tienda",{"tienda":"android","canal":"feria-bienvenida-uc"}]');
chk('el enlace del App Store no cambia',feria.tocar(apple).href===apple&&feria.eventos.at(-1)[1].tienda==='ios');
const sin=abrir('');
chk('sin canal, el botón queda igual y no se cuenta',sin.tocar(play).href===play&&!sin.eventos.length);
const cuenta=leer('src/app-session/entrada-cuenta.js');
chk('signup y login llevan el canal',(cuenta.match(/origen=conCanalEntrada\(origen\);/g)||[]).length===2);
chk('se suma al origen que ya había',JSON.stringify(feria.ctx.conCanalEntrada({origen:'calculadora'}))==='{"origen":"calculadora","canal":"feria-bienvenida-uc"}');
chk('sin canal no agrega nada',sin.ctx.conCanalEntrada(undefined)===undefined);
chk('la app con el QR también lo guarda',/destino\.tipo==='stand'\)\{?[^\n]*guardarCanalEntrada\('feria-'\+destino\.feria\)/.test(leer('src/app-session/enlaces-universales.js')));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
