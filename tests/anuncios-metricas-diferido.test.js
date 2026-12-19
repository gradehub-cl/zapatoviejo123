
// Las métricas y el panel de anuncios del profesor viajan en profesor.js
// (diferido), no en marketplace.js, que baja todo el mundo al abrir. Lo que
// llama el estudiante o el arranque se queda en marketplace.js.
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json'));

const MOVIDOS=['ESTADOS_ANUNCIO','ANUNCIO_YA_SE_MOSTRO','avanceCampanaAnuncio','cifrasClase','diasRestantesAnuncio',
  'embudoClase','gruposPanelClases','metricasDeAnuncio','misAnunciosClase','pausarAnuncioClase','publicoAdminAnuncio',
  'publicoAdminAnuncioHTML','renderEspacioProfesor','retomarAnuncioClase','totalesDeCortes','vigenciaAnuncio',
  'agregadosDeFilas','alcanceAnuncio'];
const QUEDAN=['registrarAlcanceAnuncio','CANALES_ALCANCE','ALCANCE_REGISTRADO','ALCANCE_EN_CURSO',
  'openEspacioProfesor','postularComoProfesor','renderProfesor'];
const define=(src,n)=>new RegExp(`^(?:async\\s+)?function\\s+${n}\\(|^const\\s+${n}=`,'m').test(src);
const bundle=b=>orden[b].map(leer).join('\n');
const marketplace=bundle('marketplace.js'),profesor=bundle('profesor.js');

chk('src/profesor/anuncios-metricas.js está en la lista de profesor.js',orden['profesor.js'].includes('src/profesor/anuncios-metricas.js'));
const noEnMarket=MOVIDOS.filter(n=>define(marketplace,n)),noEnProfe=MOVIDOS.filter(n=>!define(profesor,n));
chk('los movidos no se definen en marketplace.js'+(noEnMarket.length?': '+noEnMarket.join(', '):''),!noEnMarket.length);
chk('los movidos se definen en profesor.js'+(noEnProfe.length?': '+noEnProfe.join(', '):''),!noEnProfe.length);
chk('las entradas de estudiante y arranque siguen en marketplace.js',QUEDAN.every(n=>define(marketplace,n)&&!define(profesor,n)));
chk('profesor.js sigue fuera de index.html',!/profesor\.js/.test(leer('index.html')));

// Fuera de profesor.js solo se nombra renderEspacioProfesor, y solo desde las
// dos entradas que antes esperan cargarPanelProfesor().
const fuera=[];
for(const [b,fuentes] of Object.entries(orden)){
  if(b==='profesor.js')continue;
  for(const f of fuentes){
    const s=leer(f).replace(/\/\/[^\n]*/g,'');
    for(const n of MOVIDOS)if(new RegExp('(?<![\\w$.-])'+n+'(?![\\w$])').test(s)&&!(f==='src/marketplace/metricas-anuncios.js'&&n==='renderEspacioProfesor'))fuera.push(f+' → '+n);
  }
}
for(const f of ['index.html',...fs.readdirSync(raiz).filter(f=>f.endsWith('.html')&&f!=='index.html')]){
  const s=leer(f);for(const n of MOVIDOS)if(new RegExp('(?<![\\w$.-])'+n+'(?![\\w$])').test(s))fuera.push(f+' → '+n);
}
chk('nadie fuera de profesor.js los usa'+(fuera.length?': '+fuera.join(', '):''),!fuera.length);
const fuente=leer('src/marketplace/metricas-anuncios.js');
for(const entrada of ['renderProfesor','openEspacioProfesor']){
  const cuerpo=fuente.slice(fuente.indexOf(`async function ${entrada}(`));
  const carga=cuerpo.indexOf('await cargarPanelProfesor()'),uso=cuerpo.indexOf('renderEspacioProfesor(');
  chk(`${entrada} espera cargarPanelProfesor() antes de pintar`,carga>0&&uso>carga);
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
