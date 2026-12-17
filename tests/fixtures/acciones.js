// Para tests que dibujan HTML y quieren ejecutar lo que haría un toque: arma,
// desde data-accion (o data-al-…) y data-args, la llamada en JS que corre el
// despachador de src/app/acciones.js. "$this", "$valor" y "$marcado" quedan
// como this, this.value y this.checked: se evalúa con .call(elCampo).
function decodificar(s){
  return String(s).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
}
const ESPECIALES={$this:'this',$valor:'this.value',$marcado:'this.checked',$evento:'event'};
function llamadaDeAccion(fn,argsAtributo){
  const args=argsAtributo?JSON.parse(decodificar(argsAtributo)):[];
  return fn+'('+args.map(a=>typeof a==='string'&&ESPECIALES[a]?ESPECIALES[a]:JSON.stringify(a)).join(',')+')';
}
// Busca en un trozo de HTML la acción de un atributo (accion, al-cambiar…) y
// devuelve su llamada, o null si no hay.
function accionEn(html,atributo='accion'){
  const m=new RegExp('data-'+atributo+'="([^"]+)"(?:\\s+data-args="([^"]*)")?').exec(html);
  return m?llamadaDeAccion(m[1],m[2]):null;
}
module.exports={decodificar,llamadaDeAccion,accionEn};
