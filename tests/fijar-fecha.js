// Fija el día en que corre una prueba. `require('./fijar-fecha')('2026-12-22')`
// va en la primera línea de las que usan datos de un semestre concreto (ramos
// de 2026-2, programas con fechas, cursos de Canvas).
//
// Sin esto la prueba pasa hoy y falla el día que cambia el semestre, aunque
// nadie haya tocado el código. En el ensayo de marzo (22-12-2026), con el reloj
// en el 3 de marzo de 2027 fallaban 15 archivos, y como publicar exige la suite
// en verde, ese día no se habría podido subir ningún arreglo.
//
// El reloj avanza normal desde las 12:00 de Chile de ese día. Vale para Node y
// para los contextos de `vm` que se creen después; si la prueba pasa su propio
// `Date` en el contexto, manda el suyo.
const vm=require('vm');
module.exports=function fijarFecha(dia){
  const Real=Date,corrido=Real.parse(dia+'T15:00:00Z')-Real.now();
  if(!Number.isFinite(corrido))throw new Error('fijar-fecha: día inválido «'+dia+'»');
  const fabrica=`(corrido=>{const Real=Date;
    const Fijo=new Proxy(Real,{
      construct:(t,a,n)=>Reflect.construct(t,a.length?a:[Real.now()+corrido],n===Fijo?t:n),
      apply:()=>new Real(Real.now()+corrido).toString(),
      get:(t,k)=>k==='now'?()=>Real.now()+corrido:Reflect.get(t,k)});
    Object.defineProperty(Real.prototype,'constructor',{value:Fijo,writable:true,configurable:true});
    globalThis.Date=Fijo;})`;
  const crear=vm.createContext;
  vm.createContext=function(caja,...resto){
    const propio=!!(caja&&typeof caja==='object'&&Object.prototype.hasOwnProperty.call(caja,'Date'));
    const ctx=crear.call(vm,caja,...resto);
    if(!propio)vm.runInContext(fabrica,ctx)(corrido);
    return ctx;
  };
  vm.runInThisContext(fabrica)(corrido);
};
