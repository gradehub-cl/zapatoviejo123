// Las suscripciones leen el .ics con una URL privada. Las pruebas verifican
// el alcance del caché, el formato del enlace y los datos de la respuesta.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const archivo = raiz + 'functions/cal/[token].js';
const src = fs.readFileSync(archivo, 'utf8');

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const octetos = s => Buffer.byteLength(s, 'utf8');

// La Function es un módulo ESM y el proyecto es commonjs: se carga en un vm,
// con las mismas APIs que le da el runtime de Cloudflare.
let ultimaPeticion = null, respuestaRPC = { ok: true, filas: [] };
const contexto = {
  TextEncoder, console, Date, URL, AbortSignal,
  fetch: async (url, init) => {
    ultimaPeticion = { url, init };
    if (!respuestaRPC.ok) return { ok: false, json: async () => null };
    return { ok: true, json: async () => respuestaRPC.filas };
  },
  Response: class { constructor(body, init) { this.body = body; this.status = (init && init.status) || 200; this.headers = (init && init.headers) || {}; } },
};
const api = vm.runInNewContext(src.replace(/export async function/, 'async function') + ';({icsFold,buildICS,onRequestGet})', contexto);
const TOKEN = 'a'.repeat(64).replace(/a/g, '0');

(async () => {

console.log('\n=== La respuesta no se guarda en caché ===');
{
  respuestaRPC = { ok: true, filas: [] };
  const r = await api.onRequestGet({ params: { token: TOKEN } });
  const cc = r.headers['Cache-Control'] || '';
  chk('el feed privado requiere una consulta nueva', /(?:^|,)\s*private(?:,|$)/.test(cc) && /(?:^|,)\s*no-store(?:,|$)/.test(cc));
  chk('la URL privada no viaja como referrer', r.headers['Referrer-Policy'] === 'no-referrer');
  chk('sigue fuera de los buscadores', /noindex/.test(r.headers['X-Robots-Tag'] || ''));
  chk('se sirve como calendario', /text\/calendar/.test(r.headers['Content-Type'] || ''));
}

console.log('\n=== El service worker guarda solo recursos de la app ===');
{
  const eventos = {}, guardados = [], buscados = [];
  let respuesta = new Response('Recurso público'), sinRed = false;
  const offline = new Response('Pantalla pública offline');
  vm.runInNewContext(fs.readFileSync(raiz + 'sw.js', 'utf8'), {
    URL, Response, setTimeout, clearTimeout, location:{origin:'https://gradehub.test'},
    self:{addEventListener:(tipo,fn)=>{eventos[tipo]=fn;}},
    caches:{match:async clave=>{
      buscados.push(typeof clave==='string'?clave:clave.url);
      return typeof clave==='string'&&clave==='/'?offline:undefined;
    },open:async()=>({put:async req=>guardados.push(req.url)})},
    fetch:async()=>{if(sinRed)throw Error('sin red');return respuesta;},
  });
  const pedir=async(ruta,{mode='cors',headers={}}={})=>{
    let gestionado;
    const pendientes=[];
    eventos.fetch({request:{url:'https://gradehub.test'+ruta,method:'GET',mode,headers:new Headers(headers)},
      respondWith:promesa=>{gestionado=promesa;},waitUntil:promesa=>pendientes.push(promesa)});
    const salida=await gestionado;
    await Promise.all(pendientes);
    return salida;
  };
  for(const mode of ['cors','navigate'])chk('una suscripción queda fuera del caché en modo '+mode,
    await pedir('/cal/'+TOKEN,{mode})===undefined && buscados.length===0 && guardados.length===0);
  chk('el enlace de conexión al agente queda fuera del caché',await pedir('/mcp/'+TOKEN)===undefined);
  chk('una petición con credenciales queda fuera del caché',await pedir('/app.js',{headers:{Authorization:'Bearer solo-prueba'}})===undefined);
  chk('el shell sigue guardando los bundles versionados',await pedir('/app.js?v=abc1234')===respuesta && guardados.length===1);
  respuesta=new Response('Recurso privado',{headers:{'Cache-Control':'private, no-store'}});
  chk('se respeta no-store incluso en una ruta de recurso',await pedir('/styles.css')===respuesta && guardados.length===1);
  respuesta=new Response('Invitación');
  chk('la navegación con parámetros se carga sin guardarla',await pedir('/?amigo=cuenta-ejemplo',{mode:'navigate'})===respuesta && guardados.length===1);
  sinRed=true;
  chk('la ruta pública sirve de respaldo offline para la navegación',await pedir('/?amigo=cuenta-ejemplo',{mode:'navigate'})===offline && buscados.at(-1)==='/');
}

console.log('\n=== Un token con mala pinta no llega a la base ===');
{
  for (const malo of ['', 'corto', TOKEN + '0', TOKEN.replace('0', 'Z'), '../../etc/passwd', TOKEN.slice(0, 63)]) {
    ultimaPeticion = null;
    const r = await api.onRequestGet({ params: { token: malo } });
    chk(`"${malo.slice(0, 18)}" se rechaza sin consultar`, r.status === 404 && ultimaPeticion === null);
  }
  ultimaPeticion = null;
  await api.onRequestGet({ params: { token: TOKEN } });
  chk('un token bien formado sí consulta', ultimaPeticion !== null);
  chk('y el token viaja en el cuerpo, no en la URL de la RPC',
    !ultimaPeticion.url.includes(TOKEN) && ultimaPeticion.init.body.includes(TOKEN));
  chk('la RPC lleva plazo y bloquea redirecciones',
    ultimaPeticion.init.redirect==='manual' && ultimaPeticion.init.signal instanceof AbortSignal);
}

console.log('\n=== Por el .ics no se escapa una nota ===');
{
  // Aunque la base algún día devolviera más columnas de las que hoy devuelve.
  respuestaRPC = { ok: true, filas: [{ ramo: 'Contabilidad', evaluacion: 'Solemne 1', peso: 30, fecha: '2026-10-16', nota: 6.4, promedio: 5.9 }] };
  const r = await api.onRequestGet({ params: { token: TOKEN } });
  chk('la evaluación sale', /Solemne 1/.test(r.body));
  chk('la nota no', !/6[.,]4/.test(r.body));
  chk('el promedio tampoco', !/5[.,]9/.test(r.body));
}

console.log('\n=== Con una universidad peruana ===');
{
  respuestaRPC = { ok: true, filas: [{ tipo: 'toma', fecha: '2027-03-10', hora: '09:00', evaluacion: 'Toma de ramos' }, { fecha: '2027-04-10', hora: '10:00', evaluacion: 'Examen parcial', ramo: 'Curso sintético', peso: 30 }] };
  const pide = async q => (await api.onRequestGet({ params: { token: TOKEN }, request: { url: 'https://gradehub.cl/cal/' + TOKEN + q } })).body;
  const pe = await pide('?pais=pe'), cl = await pide(''), raro = await pide('?pais=%0D%0AX:1');
  chk('declara la hora de Lima, si no Google corre las pruebas dos horas', pe.includes('X-WR-TIMEZONE:America/Lima') && pe.includes('DTSTART:20270410T100000'));
  chk('dice matrícula', pe.includes('SUMMARY:Matrícula') && !/toma de ramos/i.test(pe));
  chk('sin país, el calendario es el de siempre', cl.includes('X-WR-TIMEZONE:America/Santiago') && cl.includes('SUMMARY:Toma de ramos'));
  chk('un país desconocido no entra al archivo', !raro.includes('X:1') && raro.includes('America/Santiago'));
}

console.log('\n=== El plegado respeta el límite del RFC 5545 ===');
{
  // 75 OCTETOS, no caracteres: con acentos no es lo mismo, y los ramos de la
  // FEN tienen tildes en el nombre.
  const conTildes = 'SUMMARY:Introducción a la Microeconomía — Solemne 1 · áéíóúñ y más texto para pasarse';
  const partes = api.icsFold(conTildes).split('\r\n');
  chk('una línea larga se pliega', partes.length > 1);
  chk('ninguna línea pasa de 75 octetos', partes.every(p => octetos(p) <= 75));
  chk('las continuaciones empiezan con un espacio', partes.slice(1).every(p => p.startsWith(' ')));
  chk('el texto se reconstruye exacto',
    partes.map((p, i) => (i ? p.slice(1) : p)).join('') === conTildes);
  chk('ningún carácter quedó partido en dos', partes.every(p => !/�/.test(p)));
  chk('una línea corta no se toca', api.icsFold('UID:x@gradehub.cl') === 'UID:x@gradehub.cl');
  chk('el límite se mide en octetos y no en caracteres',
    octetos(partes[0]) > partes[0].length);

  const soloAscii = 'SUMMARY:' + 'a'.repeat(200);
  chk('también pliega ASCII puro', api.icsFold(soloAscii).split('\r\n').every(p => octetos(p) <= 75));
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
if (fail) process.exit(1);

})();
