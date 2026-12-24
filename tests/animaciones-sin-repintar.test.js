// Una animación que no termina nunca solo puede mover `transform` u `opacity`:
// esas las lleva la tarjeta gráfica. Con cualquier otra propiedad (fondo, grosor
// de un trazo, una variable) el teléfono rehace la pantalla 60 veces por segundo
// aunque nadie la toque: Inicio ocupaba el 88 % del procesador de un Android
// modesto, gastaba batería y se pegaba al deslizar.
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync(__dirname+'/../styles.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
const cuadros=new Map();
for(const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)){
  const props=[...m[2].matchAll(/\{([^}]*)\}/g)].flatMap(x=>x[1].split(';').map(d=>d.split(':')[0].trim()).filter(Boolean));
  cuadros.set(m[1],[...new Set(props)]);
}
const infinitas=new Set();
for(const m of css.matchAll(/animation:([^;}]*)/g))
  for(const una of m[1].split(/,(?![^(]*\))/))if(/\binfinite\b/.test(una))
    for(const palabra of una.trim().split(/\s+/))if(cuadros.has(palabra))infinitas.add(palabra);
// Entrada, portada y Wrapped: ya existían y no están en las pantallas de todos
// los días. No sumar.
const CONOCIDAS=new Set(['auth-laser','lp-laser','lp-brillo','hojaHuella']);
const LIBRES=new Set(['transform','opacity','translate','scale','rotate','animation-timing-function']);
const malas=[...infinitas].filter(n=>!CONOCIDAS.has(n)&&cuadros.get(n).some(p=>!LIBRES.has(p)));
assert.ok(infinitas.size>=5,'encuentra las animaciones que se repiten');
for(const n of ['clases-brillo','homeWrappedBurbuja','homeWrappedRelleno','avance-halo'])assert.ok(infinitas.has(n),`${n} sigue animando Inicio`);
assert.deepEqual(malas.map(n=>`${n}: ${cuadros.get(n).join(', ')}`),[],'animaciones sin fin que obligan a repintar');
console.log(`Animaciones sin repintar: ${infinitas.size} revisadas, OK`);
