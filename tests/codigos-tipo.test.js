// Códigos de descuento por tipo de alumno (Lucas, 2026-12-14): primera clase y
// alumno que vuelve. El código se pide con sesión y el profe ve cuántos, nunca
// quiénes. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const raiz=path.join(__dirname,'..');
const sql=fs.readFileSync(path.join(raiz,'supabase/anuncio_codigos_tipo.sql'),'utf8');
// SQL: datos protegidos y borrado en cascada.
assert.match(sql,/create table if not exists public\.anuncio_codigos_pedidos[^;]*user_id\s+uuid not null references auth\.users\(id\) on delete cascade/s,'cada pedido cuelga de la cuenta y se borra con ella');
assert.match(sql,/anuncio_id uuid not null references public\.tutor_anuncios\(id\) on delete cascade/);
assert.match(sql,/alter table public\.anuncio_codigos_pedidos enable row level security/);
assert.match(sql,/revoke all on public\.anuncio_codigos_pedidos from public, anon, authenticated/);
assert.match(sql,/revoke select \(codigo_descuento_vuelve\) on public\.tutor_anuncios from anon, authenticated/,'el código nuevo no se lee de la tabla');
assert.doesNotMatch(sql,/grant select \([^)]*codigo_descuento_vuelve/);
assert.match(sql,/grant execute on function public\.pedir_codigo_anuncio\(uuid, text\) to authenticated;/);
assert.doesNotMatch(sql,/pedir_codigo_anuncio\(uuid, text\) to anon/,'sin sesión no se pide un código');
assert.match(sql,/if a\.autor_id <> auth\.uid\(\) then\s+insert into public\.anuncio_codigos_pedidos/,'el profe que mira su propio código no se cuenta');
assert.match(sql,/function public\.codigos_pedidos_anuncio[^$]*\$\$[^$]*a\.autor_id = auth\.uid\(\) or public\.es_administrador/s,'solo el dueño o un admin ven los conteos');
assert.match(sql,/function public\.profesor_codigos_anuncio[\s\S]*puedo_poner_descuento\(\)[\s\S]*autor_id = auth\.uid\(\)/,'solo el dueño habilitado cambia sus descuentos');
assert.doesNotMatch(sql,/sb_secret_/);
// Cliente.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const ctx={console,esc,URL,Intl};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'marketplace.js'),'utf8')+'\n'+fs.readFileSync(path.join(raiz,'profesor.js'),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
ctx.__d={primera_pct:15,primera_con_codigo:true,vuelve_pct:10,vuelve_con_codigo:false};
const filas=run('filasDescuentosClase(__d)');
assert.equal(filas.length,2);assert.equal(filas[0].tipo,'primera');assert.equal(filas[0].pct,15);
const html=run('descuentosClaseHTML(filasDescuentosClase(__d))');
assert.match(html,/data-pedir-codigo="primera"/);assert.doesNotMatch(html,/data-pedir-codigo="vuelve"/,'sin código no hay botón');
assert.match(html,/Dile que vienes de GradeHub/);
assert.match(run('descuentosClaseHTML(filasDescuentosClase(__d),{conSesion:false})'),/Inicia sesión para ver el código/);
ctx.__d={primera_pct:80,vuelve_pct:null};assert.equal(run('filasDescuentosClase(__d)').length,0,'un porcentaje fuera de rango se ignora');
assert.equal(run('filasDescuentosClase(null)').length,0);
// La tarjeta del estudiante trae el lugar de los descuentos, no el código.
ctx.__a={id:'a1',titulo:'Clase sintética',precio_clp:10000,ramos_siglas:['SYN101'],descuento_gradehub_pct:15,codigo_descuento:'PRIMERA15',contacto_tipo:'whatsapp',contacto_valor:'+56 9 1111 1111'};
const tarjeta=run('tarjetaCatalogoClase(__a,{abierta:true})');
assert.match(tarjeta,/data-codigos-clase="a1"/);assert.doesNotMatch(tarjeta,/PRIMERA15/);
// Validación del profe.
const v=x=>run(`validarCodigosAnuncio(${JSON.stringify(x)})`);
assert.equal(v({primera:{pct:'15',codigo:'primera15'},vuelve:{pct:'',codigo:''}}).datos.primera.codigo,'PRIMERA15');
assert.equal(v({primera:{pct:'',codigo:'X15'},vuelve:{pct:'',codigo:''}}).campo,'primera-pct','un código necesita porcentaje');
assert.equal(v({primera:{pct:'60',codigo:''},vuelve:{pct:'',codigo:''}}).ok,false);
assert.equal(v({primera:{pct:'15',codigo:'MISMO'},vuelve:{pct:'10',codigo:'mismo'}}).campo,'vuelve-codigo','cada tipo con su código');
assert.equal(v({primera:{pct:'15',codigo:'a b'},vuelve:{pct:'',codigo:''}}).campo,'primera-codigo');
// El porcentaje mal escrito avisa en vez de leerse como «sin descuento» y
// borrar el que había (antes type=number lo entregaba vacío).
const coma=v({primera:{pct:'15,5',codigo:''},vuelve:{pct:'',codigo:''}});
assert.equal(coma.ok,false,'«15,5» no se guarda como null');assert.equal(coma.campo,'primera-pct');assert.match(coma.error,/de 1% a 50%/);
assert.equal(v({primera:{pct:'15,5',codigo:'X15'},vuelve:{pct:'',codigo:''}}).error,coma.error,'con código, el aviso es el del rango, no el de «pon también el porcentaje»');
assert.equal(v({primera:{pct:'1e',codigo:''},vuelve:{pct:'',codigo:''}}).ok,false);
assert.equal(v({primera:{pct:'15',codigo:''},vuelve:{pct:'',codigo:''}}).datos.primera.pct,15);
assert.equal(v({primera:{pct:'15%',codigo:''},vuelve:{pct:' 10 % ',codigo:''}}).datos.primera.pct,15,'«15%» vale como 15');
assert.equal(v({primera:{pct:'',codigo:''},vuelve:{pct:'  ',codigo:''}}).datos.vuelve.pct,null,'vacío sigue siendo sin descuento');
assert.equal(v({primera:{pct:'%',codigo:''},vuelve:{pct:'',codigo:''}}).datos.primera.pct,null);
const panel=run(`descuentosProfesorHTML('a1',{primera_pct:15,primera_codigo:'PRIMERA15',vuelve_pct:null,vuelve_codigo:null},{primera:2,vuelve:0})`);
assert.doesNotMatch(panel,/data-cd="(primera|vuelve)-pct" type="number"/,'el porcentaje es texto con teclado numérico');
assert.match(panel,/data-cd="primera-pct" type="text" inputmode="numeric" maxlength="3"/);
assert.match(panel,/<b>2<\/b> personas pidieron este código/);assert.match(panel,/placeholder="10"/,'10% sugerido para quien vuelve');
// Embudo: el paso del código aparece solo si el anuncio tiene ese descuento.
const embudo=run(`cifrasClase({a:{descuento_gradehub_pct:15},campana:{vistas:186,aperturas:24,contactos:3},codigos:{primera:2,vuelve:0}},n=>'$'+n)`);
assert.match(embudo,/Pidieron el código de primera clase/);assert.doesNotMatch(embudo,/alumno que vuelve/);
// Una sola persona va en singular; varias, en plural.
const una=run(`cifrasClase({campana:{vistas:1,aperturas:1,contactos:1}},n=>'$'+n)`);
assert.match(una,/<b>1<\/b><small>persona distinta<\/small>/);assert.doesNotMatch(una,/1<\/b><small>personas/);
const varias=run(`cifrasClase({campana:{vistas:5,aperturas:5,contactos:5}},n=>'$'+n)`);
assert.match(varias,/<b>5<\/b><small>personas distintas<\/small>/);
console.log('OK códigos por tipo: SQL con RLS y cascada, «Ver código» con sesión, validación del profe y embudo');
