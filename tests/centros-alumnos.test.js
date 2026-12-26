// Cuenta de centro de alumnos (fase 1, Lucas 2026-12-13). La cuenta es del
// centro; cada miembro entra con la suya y se cambia desde Perfil, como en
// Instagram. Estas pruebas cuidan lo que no se negocia: nada en gradehub_v1,
// RLS y FK con cascada en toda tabla, y que el navegador no escriba estado.
// Zona fija antes de crear ninguna fecha: las ayudantías se muestran en hora de Chile.
process.env.TZ='America/Santiago';
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const leer=f=>fs.readFileSync(raiz+f,'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const src=leer('src/marketplace/centros.js').replace(/^\s*\/\/.*$/gm,''),sql=leer('supabase/centros_alumnos.sql');
const app=leer('app.js'),html=leer('index.html'),orden=JSON.parse(leer('src/orden.json'));
// La hora de Chile sale de horario-clases.js (va en app.js, antes que marketplace.js).
const horarioChile=(()=>{const h=leer('src/app/horario-clases.js'),f=n=>h.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))[0];
  return h.match(/const ZONA_HORARIO=[^\n]*\n/)[0]+h.match(/const FORMATO_HORARIO_CHILE=[\s\S]*?\);\n/)[0]+h.match(/const horaHorarioValida=[^\n]*\n/)[0]
    +['partesHorarioChile','fechaHorarioChile','instanteHorarioChile'].map(f).join('\n')+'\n';})();

console.log('=== El centro activo no toca los datos del estudiante ===');
chk('vive en su propia clave', /CLAVE_CENTRO_ACTIVO='gradehub_centro_activo'/.test(src));
chk('nunca escribe gradehub_v1 ni S', !/gradehub_v1/.test(src) && !/\bS\.[a-zA-Z]+\s*=[^=]/.test(src) && !/\bsave\(\)/.test(src));
chk('si deja de ser miembro, vuelve a su cuenta', /if\(centroActivoId\(\)&&!centroActivo\(\)\)ponerClaveLocal\(CLAVE_CENTRO_ACTIVO,''\)/.test(src));
chk('sin sesión no hay modo centro', /function modoCentro\(\)\{return !!\(sesionCentro\(\)&&centroActivo\(\)\);\}/.test(src));

console.log('\n=== Pestañas como el centro ===');
chk('la pestaña existe y está escondida', /id="screen-centro" class="screen" hidden/.test(html) && /id="nav-centro"[^>]*hidden/.test(html));
chk('como el centro solo hay Centro y Perfil', /const nuevas=enCentro\?\['centro','perfil'\]/.test(app));
chk('se registra antes del fin de marketplace.js', orden['marketplace.js'].indexOf('src/marketplace/centros.js')===orden['marketplace.js'].length-2);
chk('el login ofrece «Soy centro de alumnos»', /id="auth-centro" data-accion="alternarEntradaCentro">Soy centro de alumnos</.test(html));

console.log('\n=== SQL ===');
const tablas=[...sql.matchAll(/create table if not exists public\.(\w+)/g)].map(m=>m[1]);
chk('diez tablas', tablas.length===10);
chk('todas con RLS y sin grants directos', tablas.every(t=>sql.includes(`alter table public.${t} enable row level security;`)&&sql.includes(`revoke all on public.${t} from public, anon, authenticated;`)));
chk('toda columna de usuario apunta a auth.users', !/uuid (not null )?references auth\.users\(id\)(?! on delete (cascade|set null))/.test(sql));
chk('miembros se borran con la cuenta', /user_id     uuid not null references auth\.users\(id\) on delete cascade/.test(sql));
chk('una sola presidencia', /unique index if not exists centro_miembros_una_presidencia[\s\S]{0,80}where rol = 'presidencia'/.test(sql));
chk('el admin no queda expuesto al navegador', /revoke all on function admin\.revisar_centro\(uuid, text\) from public, anon, authenticated;/.test(sql));
chk('ninguna función abre a anon', !/grant execute on function public\.\w+\([^)]*\) to anon/.test(sql));
chk('el directorio muestra el @, nunca el correo', /centro_directiva[\s\S]{0,600}usernames/.test(sql) && !/centro_directiva[\s\S]{0,600}email/.test(sql));

console.log('\n=== Avisos a tu carrera (fase 2) ===');
chk('el servidor entrega por universidad, sin carrera ni año del estudiante', /function public\.avisos_centros\(p_tenant text\)/.test(sql) && !/avisos_centros\([^)]*carrera/.test(sql));
chk('el celular filtra por carrera y año', /function avisosCentroParaMi\(lista\)[\s\S]{0,400}esDeMiCarreraCentro\(carreras\)[\s\S]{0,120}a\.anio!==anio/.test(src));
chk('tope de 2 cada 7 días en el servidor, contando retirados', /recientes >= 2/.test(sql) && /where centro_id = p_centro and created_at > now\(\) - interval '7 days';/.test(sql));
chk('el alcance no guarda quién vio', !/create table[^;]*centro_aviso_(vistas|recibos)/.test(sql) && /set vistas = vistas \+ 1/.test(sql));
chk('silenciar y cerrar viven en claves propias', /CLAVE_CENTROS_SILENCIADOS='gradehub_centros_silenciados'/.test(src));
chk('revisar centros desde la app exige admin con segundo factor', ['admin_centros','admin_revisar_centro','admin_retirar_aviso_centro'].every(f=>new RegExp(`function public\\.${f}\\([\\s\\S]{0,500}perform admin\\.exigir_administrador\\(\\)`).test(sql)));
chk('Inicio pinta los avisos del centro', /renderAvisosCentroInicio\(\)/.test(leer('render-main.js')) && /id="home-centro"/.test(html));

console.log('\n=== Choques y ramos críticos (fase 3) ===');
chk('la base de la carrera no se puede pedir desde el navegador', /revoke all on function public\.centro_base\(uuid, text\) from public, anon, authenticated;/.test(sql) && !/grant execute on function public\.centro_base/.test(sql));
chk('bajo 30 cuentas no se muestra nada', ['centro_choques','centro_ramos_criticos'].every(f=>new RegExp(`function public\\.${f}\\([\\s\\S]{0,2000}if v_base < 30 then`).test(sql)));
chk('cada choque junta al menos 5 personas', /having count\(\*\) >= 5\s*\),\s*pares/.test(sql) && (sql.match(/having count\(\*\) >= 5/g)||[]).length>=3);
chk('cada ramo crítico junta al menos 30', /from notas group by sigla having count\(\*\) >= 30/.test(sql));
chk('porcentajes de a 5 y personas a la decena', /\* 5\)::integer as bajo/.test(sql) && /'personas', \(a\.personas \/ 10\) \* 10/.test(sql));
chk('las cuentas de profesor no cuentan', /coalesce\(u\.data->>'tipoCuenta', ''\) <> 'profesor'/.test(sql));
chk('se recalcula a lo más cada 6 horas', (sql.match(/calculado_at > now\(\) - interval '6 hours'/g)||[]).length===2);
chk('solo miembros de un centro aprobado y carreras propias', /function public\.centro_validar[\s\S]{0,500}estado <> 'aprobado'[\s\S]{0,200}centro_rol\(p_centro\) is null[\s\S]{0,200}any \(c\.carreras\)/.test(sql));
chk('la pantalla dice cuántos, nunca quiénes', /Ves cuántos, nunca quiénes/.test(src));

console.log('\n=== Ayudantías y QR de bienvenida (fase 4) ===');
chk('las ayudantías llegan por universidad y el celular decide por sus ramos', /function public\.ayudantias_centros\(p_tenant text\)/.test(sql) && /function ayudantiasCentroParaMi\(lista\)[\s\S]{0,300}esAyudantiaDelRamo\(a,r\)/.test(src));
chk('«Me apunto» no guarda quién', !/create table[^;]*ayudantia_(inscritos|asistentes)/.test(sql) && /set interesados = greatest\(0, interesados \+/.test(sql));
chk('techo de 7 ayudantías por semana y fechas de los próximos 45 días', /recientes >= 7/.test(sql) && /interval '45 days'/.test(sql));
chk('el QR no se resuelve sin sesión', /grant execute on function public\.centro_bienvenida\(text\) to authenticated;/.test(sql));
chk('solo cuentas nuevas suman a la bienvenida', /created_at > now\(\) - interval '2 days'/.test(sql));
chk('el QR solo propone universidad y carrera si la persona no eligió', /function aplicarBienvenidaCentro\(\)[\s\S]{0,700}obStep>2\|\|selectedTenant\)return;/.test(src) && !/function aplicarBienvenidaCentro\(\)[\s\S]{0,1400}S\.(tenant|carrera)=/.test(src));
chk('el código de bienvenida vive en su propia clave', /CLAVE_BIENVENIDA_CENTRO='gradehub_bienvenida_centro'/.test(src));

console.log('\n=== Verificado por el CA y encuestas (fase 5) ===');
chk('el voto no se guarda junto a quién votó', /create table if not exists public\.centro_encuesta_votos \(\s*encuesta_id[^,]*,\s*user_id[^,]*,\s*primary key \(encuesta_id, user_id\)\s*\);/.test(sql));
chk('resultados solo desde 10 votos', /total >= 10 and \(e\.retirado_at is not null or e\.hasta <= now\(\)\)/.test(sql));
// Revisión de seguridad 2026-12-14: en vivo, mirar antes y después de un voto dice qué votó.
chk('y solo con la encuesta cerrada: votar no devuelve resultados', /'ya_habia_votado', ya, 'total', null, 'votos', null/.test(sql));
chk('vota solo gente de la universidad del centro', /esta encuesta es para otra universidad/.test(sql));
chk('el mínimo de 30 no se completa con cuentas recién creadas', /function public\.centro_base[\s\S]{0,1200}au\.created_at <= now\(\) - interval '14 days'/.test(sql));
chk('la invitación revisa el tope y el estado al canjear', /function public\.centro_unirme[\s\S]{0,1400}máximo de 15 personas/.test(sql));
chk('a los estudiantes no les llegan resultados con la encuesta', /function public\.encuestas_centros\(p_tenant text\)[\s\S]{0,200}pregunta text, opciones text\[\], hasta timestamptz\)/.test(sql));
chk('el sello solo va sobre el programa intacto', /const sello=def&&!pautaEditada\(r\)&&typeof selloCentroDeRamo==='function'/.test(leer('render-main.js')));
chk('un error en el programa le llega a Administración con segundo factor', /function public\.admin_programas_con_error\(\)[\s\S]{0,300}perform admin\.exigir_administrador\(\)/.test(sql));
chk('el sello no toca ponderaciones', !/function (enviarVerificacionCentro|abrirVerificacionCentro)[\s\S]{0,1600}(r|ramo)\.categorias\s*=/.test(src));

console.log('\n=== Onboarding del centro ===');
chk('al volver a la app se avisa que aprobaron el centro', /centrosCargando=null;\s*revisarAprobacionCentro\(\);/.test(src) && /vistos\[c\.id\]==='pendiente'/.test(src));
chk('el estado visto vive en su propia clave, no en gradehub_v1', /CLAVE_CENTROS_VISTOS='gradehub_centros_vistos'/.test(src));
chk('en revisión, rechazado y suspendido tienen salida a la cuenta propia', (src.match(/\$\{volver\}/g)||[]).length>=3);
chk('un centro rechazado puede postular de nuevo', /c\.estado==='rechazado'[\s\S]{0,800}data-accion="abrirPostulacionCentro"/.test(src));
// Lucas 2026-12-15: postular no va en Perfil; se entra por /centros (?centro) o el login.
const perfilCentros=(src.match(/function htmlCentrosEnPerfil\(\)\{[\s\S]*?\n\}/)||[''])[0];
chk('Perfil no ofrece postular a centro de alumnos', perfilCentros&&!/abrirPostulacionCentro|Soy de un centro/.test(perfilCentros) && /if\(!propios\.length\)return htmlTraspasoPendiente\(\)/.test(perfilCentros));
chk('sigue habiendo por dónde postular: ?centro y el login', /p\.has\('centro'\)/.test(src) && /id="auth-centro"/.test(leer('index.html')));
chk('el link de la página no abre una segunda postulación', /centrosPropios\(\)\.find\(c=>c\.estado!=='rechazado'\)/.test(src));

console.log('\n=== Administración ve todo lo del centro (15-12) ===');
const sqlAdmin=leer('supabase/centros_admin.sql');
chk('cada función del panel exige admin con segundo factor', ['admin_centros_resumen','admin_centro_detalle','admin_retirar_ayudantia_centro','admin_retirar_encuesta_centro'].every(f=>new RegExp(`function public\\.${f}\\([\\s\\S]{0,300}perform admin\\.exigir_administrador\\(\\)`).test(sqlAdmin)&&new RegExp(`revoke all on function public\\.${f}\\([^)]*\\) from public, anon;`).test(sqlAdmin)));
chk('las encuestas muestran resultados solo cerradas y desde 10 votos', /case when e\.total >= 10 and \(e\.retirado_at is not null or e\.hasta <= now\(\)\) then to_jsonb\(e\.votos\) end/.test(sqlAdmin));
chk('nunca quién votó ni quién se apuntó', !/centro_encuesta_votos/.test(sqlAdmin.replace(/^--.*$/gm,'')));
chk('retirar desde el panel queda anotado', (sqlAdmin.match(/insert into admin\.acciones/g)||[]).length===2);
chk('el SQL es reaplicable y va en una transacción', /^begin;/m.test(sqlAdmin)&&/^commit;/m.test(sqlAdmin)&&!/create table|drop /i.test(sqlAdmin.replace(/^--.*$/gm,'')));
chk('el panel pide el detalle y deja retirar avisos, ayudantías y encuestas', /rpc\('admin_centro_detalle'/.test(src)&&['admin_retirar_aviso_centro','admin_retirar_ayudantia_centro','admin_retirar_encuesta_centro'].every(f=>src.includes(`'${f}'`)));
chk('sin el SQL nuevo, la lista se ve como antes (sin «Ver todo»)', /\$\{resumen\?`<button type="button" class="clase-accion" data-admin-centro-ver/.test(src));
chk('«Ver todo» se anuncia abierto o cerrado', /data-admin-centro-ver aria-expanded="false" aria-controls=/.test(src)&&/setAttribute\('aria-expanded',String\(abrir\)\)/.test(src));

console.log('\n=== Revisión de bugs 14-12 ===');
const salida=leer('src/app-session/salida-cuenta.js');
chk('cerrar sesión olvida el centro activo y lo cargado', /olvidarCentros\(\)/.test(salida) && /function olvidarCentros\(\)\{[\s\S]{0,200}ponerClaveLocal\(CLAVE_CENTRO_ACTIVO,''\)[\s\S]{0,120}centrosCache=null/.test(src) && /function olvidarCentros\(\)\{[\s\S]{0,600}centroDirectiva=\{\}[\s\S]{0,400}avisosCentroInicio=null/.test(src));
chk('unirse lleva al centro que devolvió el servidor', /unido=data&&data\.centro/.test(src) && /find\(c=>c\.id===unido\)/.test(src));
chk('sacar y salir piden confirmación', /function quitarMiembroCentro\(userId\)\{[\s\S]{0,300}showConfirm\(/.test(src) && /function salirDeCentro\(\)\{[\s\S]{0,200}showConfirm\(/.test(src));
chk('un voto que no llegó se puede repetir', /if\(!llego\)\{[\s\S]{0,120}delete v\[id\]/.test(src));
chk('sacar a alguien cancela su traspaso pendiente', /function public\.centro_quitar_miembro[\s\S]{0,900}update public\.centro_traspasos set estado = 'cancelado'[\s\S]{0,120}a_user = p_user/.test(sql));
{
  const cuerpo=leer('src/marketplace/centros.js').match(/function selloCentroDeRamo\(r\)\{[\s\S]*?\n\}/)[0];
  const ctx={S:{tenant:'uc'},normName:x=>String(x).toLowerCase(),verificacionesCentroInicio:[{ramo_key:'cálculo i',centro:'CAi'}]};
  vm.runInNewContext(cuerpo+';this.sello=selloCentroDeRamo;',ctx);
  chk('sello en un ramo de la U de la cuenta', ctx.sello({nombre:'Cálculo I',origen:{tenant:'uc'}})==='CAi' && ctx.sello({nombre:'Cálculo I'})==='CAi');
  chk('sin sello en un ramo de otra U con el mismo nombre', ctx.sello({nombre:'Cálculo I',origen:{tenant:'uandes'}})===null);
}

console.log('\n=== Esqueleto de carga de las listas (web y app) ===');
// Hasta el 2026-12-22 la web seguía con «Cargando…»/«Calculando…» y solo la app
// pintaba el esqueleto. Cambió la regla: lo nuevo va a las dos (CLAUDE.md).
{
  const fuente=leer('src/marketplace/centros.js'),base=leer('src/app/estado-y-notas.js'),css=leer('styles.css');
  const fn=(f,n)=>f.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))[0];
  const cuerpo=horarioChile+['esc','esqueletoHTML','falloCargaHTML'].map(n=>fn(base,n)).join('\n')
    +['filasEsqueletoCentro','hayEsqueletoCentro','claveEstadisticasCentro','diaLocalCentro','fechaCortaCentro','decimalCentro','familiaCarreraCentro','destinosCentro','htmlEstadisticasCentro','cuandoAyudantia','htmlAyudantiasCentro','htmlResultadosEncuesta','htmlEncuestasCentro','avisosSemanaCentro','nombreCarreraCentro','htmlAvisosCentro'].map(n=>fn(fuente,n)).join('\n')
    +'\nconst TOPE_AVISOS_CENTRO=2;let centroAyudantias={},centroEncuestas={},centroAvisos={},centroEstadisticas={},centroCarreraVista={},centroGeneracionVista={},centroGeneraciones={};'
    +'\nthis.pintar=(nativa,cargado)=>{enApp=nativa;const l=cargado?[]:undefined;centroAyudantias={c1:l};centroEncuestas={c1:l};centroAvisos={c1:l};const c={id:"c1",carreras:["ing"]};return {ayu:htmlAyudantiasCentro(c),enc:htmlEncuestasCentro(c),avi:htmlAvisosCentro(c),est:htmlEstadisticasCentro(c)};};';
  const ctx={enApp:false};ctx.enAppNativa=()=>ctx.enApp;
  vm.runInNewContext(cuerpo,ctx);
  const liHoy='<li class="centro-item"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  const app_=ctx.pintar(true,false),web=ctx.pintar(false,false),listo=ctx.pintar(true,true);
  const filas=h=>(h.match(/<li class="centro-item[^"]*"><span class="centro-miembro-t"><span class="esq esq-barra"><\/span><span class="esq esq-barra corta"><\/span><\/span><\/li>/g)||[]).length;
  [['ayu','Cargando ayudantías',''],['enc','Cargando encuestas',''],['avi','Cargando avisos',' centro-lista-avisos']].forEach(([k,etiqueta,clase])=>{
    chk(`app: «${etiqueta}» con role="status", dos filas y sin «Cargando…»`, app_[k].includes(`<div class="esqueleto centro-esqueleto" role="status" aria-label="${etiqueta}"><div aria-hidden="true"><ul class="centro-lista${clase}">`) && filas(app_[k])===2 && !app_[k].includes('Cargando…'));
    chk(`web: ${k} pinta el mismo esqueleto que la app`, web[k]===app_[k] && !web[k].includes(liHoy));
    chk(`app: ${k} ya cargada no deja esqueleto`, !/esq|Cargando/.test(listo[k]));
  });
  chk('app: las cifras anuncian choques y ramos críticos con dos filas .centro-stat cada una', ['Calculando choques','Calculando ramos críticos'].every(e=>app_.est.includes(`<div class="esqueleto centro-esqueleto centro-esqueleto-stats" role="status" aria-label="${e}"><div aria-hidden="true"><ul class="centro-lista centro-lista-stats">`)) && (app_.est.match(/<li class="centro-item centro-stat">/g)||[]).length===4 && !app_.est.includes('Calculando…'));
  chk('web: las cifras pintan el mismo esqueleto que la app, sin «Calculando…»', web.est===app_.est && !web.est.includes('Calculando…'));
  chk('el esqueleto de los centros ya no pregunta por la app', /function hayEsqueletoCentro\(\)\{return typeof esqueletoHTML==='function';\}/.test(fuente) && !/esqueletoCentroEnApp/.test(fuente));
  chk('el CSS va junto a .centro-lista, sin !important ni grises fijos', /\.centro-miembro-t span\{[^}]*\}\n\/\*[^*]*\*\/\n\.centro-esqueleto \.centro-miembro-t\{/.test(css) && !css.split('\n').filter(l=>l.startsWith('.centro-esqueleto')).some(l=>/!important|#[0-9a-f]{3,6}|rgb/i.test(l)));
}

console.log('\n=== Una ayudantía se muestra con el día de su hora local ===');
{
  const fuente=leer('src/marketplace/centros.js');
  const fn=n=>(fuente.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))||[''])[0];
  const ctx={};
  vm.runInNewContext(horarioChile+['diaLocalCentro','fechaCortaCentro','cuandoAyudantia'].map(fn).join('\n')+'\nthis.corta=fechaCortaCentro;this.cuando=cuandoAyudantia;this.diaLocal=typeof diaLocalCentro==="function"?diaLocalCentro:null;',ctx);
  // Ayudantía inventada: martes 22-12-2026 a las 21:30 de Chile, guardada en UTC.
  const noche=ctx.cuando('2026-12-23T00:30:00+00:00');
  chk('de noche en verano: martes 22, no miércoles 23', noche.startsWith('mar 22 dic') && noche.includes('21:30'));
  chk('de día no cambia', ctx.cuando('2026-12-22T15:00:00+00:00')==='mar 22 dic, 12:00');
  chk('de noche en invierno: martes 7 de julio a las 20:30', ctx.cuando('2026-07-08T00:30:00+00:00')==='mar 7 jul, 20:30');
  chk('una fecha civil pura queda igual', ctx.corta('2026-12-22')==='mar 22 dic' && ctx.corta('2026-12-22','sin-dia')==='22 dic');
  chk('lo que no es fecha no pinta nada', ctx.cuando('no-es-fecha')==='' && ctx.corta('no-es-fecha')==='');
  chk('«hasta» (timestamptz) también usa el día local', !!ctx.diaLocal && ctx.corta(ctx.diaLocal('2026-12-23T02:59:00+00:00'))==='mar 22 dic' && ctx.diaLocal('no-es-fecha')==='' && ctx.corta(ctx.diaLocal(null))==='');
  chk('las tres líneas de «hasta» pasan por el día local', (fuente.match(/fechaCortaCentro\(diaLocalCentro\([ae]\.hasta\)\)/g)||[]).length===3 && !/fechaCortaCentro\([ae]\.hasta\)/.test(fuente));
  // Admin › Centros: postulación inventada el domingo 20-12-2026 a las 22:30 de Chile.
  chk('admin: un instante de noche se lee con el día de Chile', !!ctx.diaLocal && ctx.corta(ctx.diaLocal('2026-12-21T01:30:00+00:00'))==='dom 20 dic' && ctx.corta(ctx.diaLocal('2026-12-21T01:30:00+00:00'),'sin-dia')==='20 dic');
  const admin5=['m.desde','d.traspaso.created_at','v.revisado_at','c.revisado_at','c.solicitado_at'];
  // Admin › Centros: la hora va en 24 h y el plural concuerda.
  {
    const base=leer('src/app/estado-y-notas.js');
    const fb=(f,n)=>f.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))[0];
    const cuerpo=horarioChile+fb(base,'esc')+['cifraCentroAdmin','pluralCentroAdmin','fechaHoraCentroAdmin','aQuienCentroAdmin','itemsCentroAdmin','detalleCentroAdminHTML','htmlResultadosEncuesta','diaLocalCentro','fechaCortaCentro','decimalCentro'].map(n=>fn(n)||(fuente.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[^\\n]*\\}'))||[''])[0]).join('\n')
      +'\nconst ROL_CENTRO_ADMIN={presidencia:"Presidencia",directiva:"Directiva"};this.hora=fechaHoraCentroAdmin;this.detalle=detalleCentroAdminHTML;';
    const cx={nombreCarreraCentro:k=>k||'Todas sus carreras'};vm.runInNewContext(cuerpo,cx);
    const h=cx.hora('2026-12-22T15:00:00+00:00');
    chk('admin: la hora va en 24 h («22 dic 12:00», sin «m.»)', h==='22 dic 12:00' && !h.includes('m.'));
    const av=(v,s)=>cx.detalle({centro:{},avisos:[{id:'a',titulo:'T',cuerpo:'C',desde:'2026-12-22T15:00:00+00:00',hasta:'2027-12-22T15:00:00+00:00',vistas:v,silencios:s}]});
    chk('admin: «1 lo vio · 1 lo silenció»', av(1,1).includes('1 lo vio · 1 lo silenció'));
    chk('admin: «2 lo vieron · 0 lo silenciaron»', av(2,0).includes('2 lo vieron · 0 lo silenciaron'));
  }
  chk('admin: «desde», traspaso, «revisado» y «postuló» pasan por el día local', admin5.every(c=>fuente.includes('fechaCortaCentro(diaLocalCentro('+c+')') && !fuente.includes('fechaCortaCentro('+c)));
}

console.log('\n=== Lo que prometen los correos a los centros (22-12) ===');
{
  const fuente=leer('src/marketplace/centros.js');
  const fn=n=>{const t=fuente.slice(fuente.indexOf('\nfunction '+n+'(')+1),una=t.split('\n')[0];return una.endsWith('}')?una:t.slice(0,t.indexOf('\n}')+2);};
  const carreras=[{n:'Derecho',malla:'X-DERECHO',hastaIngreso:2026},{n:'Derecho (plan 2027)',malla:'X-DERECHO-2027',desdeIngreso:2027},
    {n:'Ingeniería Civil',malla:'ING'},{n:'Ingeniería Civil · Major en Software',malla:'ING-SW',soloAjustes:true},{n:'Diseño Gráfico'}];
  const ctx={S:{},guardado:{},normName:x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),
    carrerasDeclarables:(t,g)=>carreras.filter(c=>!Number.isInteger(g)||(g>=(c.desdeIngreso??-Infinity)&&g<=(c.hastaIngreso??Infinity))),
    URLSearchParams};
  ctx.ponerClaveLocal=(k,v)=>{ctx.guardado[k]=v;};
  vm.runInNewContext("const CLAVE_ENTRADA_CENTRO='e',CLAVE_BIENVENIDA_CENTRO='b';"+['familiaCarreraCentro','claveNombreCentro','claveCarreraCentro','esDeMiCarreraCentro','gruposCarreraCentro','destinosCentro','carrerasBienvenidaCentro','guardarEntradaCentro','siglaLimpiaCentro','esAyudantiaDelRamo'].map(fn).join('\n')
    +';this.f={esDeMiCarreraCentro,gruposCarreraCentro,destinosCentro,carrerasBienvenidaCentro,guardarEntradaCentro,esAyudantiaDelRamo};',ctx);
  const f=ctx.f,soy=(s,claves)=>{ctx.S=s;return f.esDeMiCarreraCentro(claves);};
  chk('el aviso llega al novato con el plan nuevo de la misma carrera',soy({carrera:'X-DERECHO-2027'},['X-DERECHO'])&&soy({carrera:'X-DERECHO'},['X-DERECHO-2027']));
  chk('y no a otra carrera ni a un profesor',!soy({carrera:'ING'},['X-DERECHO'])&&!soy({carrera:'X-DERECHO',tipoCuenta:'profesor'},['X-DERECHO']));
  chk('una carrera sin malla también recibe',soy({carrera:null,carreraNombre:'Diseño Gráfico'},['NOMBRE-DISENO-GRAFICO'])&&!soy({carrera:null,carreraNombre:null},['NOMBRE-']));
  const g=f.gruposCarreraCentro('x');
  chk('postular muestra una fila por carrera, con planes y majors adentro',g.length===3&&g.find(x=>x.n==='Derecho').claves.length===2&&g.find(x=>x.n==='Ingeniería Civil').claves.includes('ING-SW'));
  chk('ninguna fila queda sin clave',g.every(x=>x.claves.every(k=>/^[A-Za-z0-9_-]{2,80}$/.test(k))));
  chk('los destinos no repiten el plan',f.destinosCentro({carreras:['X-DERECHO','X-DERECHO-2027','ING']}).length===2);
  const qr=(cl,gen)=>f.carrerasBienvenidaCentro('x',cl,gen).map(c=>c.malla).join();
  chk('el QR propone el plan del año de ingreso',qr(['X-DERECHO'],2027)==='X-DERECHO-2027'&&qr(['X-DERECHO'],2026)==='X-DERECHO');
  chk('un centro con majors tiene una sola carrera de entrada',qr(['ING','ING-SW'],2027)==='ING');
  f.guardarEntradaCentro(new URLSearchParams('?centro=abcdefghij'));f.guardarEntradaCentro(new URLSearchParams('?bienvenida=ab12cd34'));
  chk('invitación y QR se guardan desde el link',ctx.guardado.e==='codigo:ABCDEFGHIJ'&&ctx.guardado.b==='AB12CD34');
  // El link de la directiva pregunta antes de canjear el código.
  {
    const llamadas=[];let pregunta=null;
    const c=vm.createContext({currentUser:{id:'a'},unirmeACentro:x=>{llamadas.push(x);},showConfirm:(t,d,fn,o)=>{pregunta={fn,o};}});
    vm.runInContext(/function confirmarUnirmeACentro\([\s\S]*?\n\}/.exec(src)[0],c);
    vm.runInContext("confirmarUnirmeACentro('ABCDEFGHIJ')",c);
    chk('al entrar con el link se pasa por la pregunta',/return confirmarUnirmeACentro\(entrada\.slice\(7\)\)/.test(src)&&(src.match(/unirmeACentro\(/g)||[]).length===2);
    chk('abrir el link de la directiva solo pregunta',!!pregunta&&!llamadas.length&&pregunta.o.danger===false);
    pregunta.fn();chk('al confirmar se canjea el código',llamadas.join()==='ABCDEFGHIJ');
    vm.runInContext("currentUser={id:'b'}",c);pregunta.fn();chk('si cambió la cuenta, no se une',llamadas.length===1);
  }
  chk('la ayudantía calza por sigla o, sin sigla, por nombre',f.esAyudantiaDelRamo({sigla:'MAT1620',ramo:'x'},{nombre:'Cálculo II',sigla:'mat-1620'})&&f.esAyudantiaDelRamo({sigla:'ZZ1',ramo:'Calculo II'},{nombre:'Cálculo II'})&&!f.esAyudantiaDelRamo({sigla:'MAT1610',ramo:'Cálculo II'},{nombre:'Cálculo II',sigla:'MAT1620'}));
  const enlaces=leer('src/app-session/enlaces-universales.js');
  chk('la app instalada atiende la invitación y el QR',/p\.has\('centro'\)\|\|p\.has\('bienvenida'\)/.test(enlaces)&&/tipo==='centro'[\s\S]{0,120}guardarEntradaCentro/.test(enlaces));
  chk('choques por generación con el mismo mínimo de 30',/delete from centro_base_tmp where \(data->>'generacion'\) is distinct from p_generacion::text;\s*end if;\s*select count\(\*\) into v_base/.test(sql));
  chk('las personas de los choques van de a 5',(sql.match(/personas \/ 5\) \* 5/g)||[]).length===3);
  chk('una fecha imposible no bota los choques',!/fecha::date/.test(sql)&&/make_date\(/.test(sql));
  chk('la ficha del ramo muestra la ayudantía',/id="ramo-centro"/.test(html)&&/pintarAyudantiasRamo\(r\)/.test(leer('render-main.js')));
  const pagina=leer('centros.html');
  chk('la página no promete lo que la app no hace',!/en vivo|sin tope|cuántos la vieron/.test(pagina));
}

// Va al final: publicar es asíncrono.
console.log('\n=== Ayudantías y avisos con la hora de Chile, no la del teléfono ===');
(async()=>{
  // Datos inventados: una ayudantía el viernes 8-01-2027 a las 18:30 de Chile
  // (21:30 UTC) y un aviso publicado a las 22:10 de Chile del 8 (01:10 UTC del 9).
  const fuente=leer('src/marketplace/centros.js'),base=leer('src/app/estado-y-notas.js');
  const fn=n=>(fuente.match(new RegExp('\\n(?:async )?function '+n+'\\([^)]*\\)\\{(?:[^\\n]*\\}\\n|[\\s\\S]*?\\n\\})'))||[''])[0];
  const fb=n=>base.match(new RegExp('\\nfunction '+n+'\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'))[0];
  const campos={},llamadas=[];
  const ctx={campos,llamadas,closeModal(){},showToast(){},cargarAyudantiasCentro(){},centroActivo:()=>({id:'c-sintetico'}),
    document:{getElementById:id=>id in campos?campos[id]:null},
    supabaseClient:{rpc:async(n,a)=>{llamadas.push([n,a]);return {error:null};}}};
  vm.runInNewContext(horarioChile+fb('esc')+['diaLocalCentro','fechaCortaCentro','cuandoAyudantia','fechaHoraCentroAdmin','siglaLimpiaCentro','avisosSemanaCentro','htmlAvisosCentro','enviarAyudantiaCentro'].map(fn).join('\n')
    +'\nconst TOPE_AVISOS_CENTRO=2;let centroAyudantias={},centroAvisos={};'
    +'\nthis.f={diaLocalCentro,cuandoAyudantia,fechaHoraCentroAdmin,enviarAyudantiaCentro,avisos:l=>{centroAvisos={c1:l};return htmlAvisosCentro({id:"c1"});},ahora:t=>{Date.now=()=>t;}};',ctx);
  const f=ctx.f,zonaOriginal=process.env.TZ;
  const publicar=async(dia,hora)=>{
    Object.assign(campos,{'centro-ay-sigla':{value:'MAT1620'},'centro-ay-ramo':{value:'Cálculo II'},'centro-ay-lugar':{value:'Sala B-21'},
      'centro-ay-dia':{value:dia},'centro-ay-hora':{value:hora},'centro-error':{textContent:''}});
    llamadas.length=0;await f.enviarAyudantiaCentro();
    return {inicio:llamadas[0]&&llamadas[0][1].p_inicio,error:campos['centro-error'].textContent};
  };
  const vistas=[];
  for(const zona of ['UTC','Asia/Tokyo','America/Santiago']){
    process.env.TZ=zona;
    f.ahora(Date.parse('2027-01-01T12:00:00Z'));
    const p=await publicar('2027-01-08','18:30');
    f.ahora(Date.parse('2027-08-25T12:00:00Z'));
    const salto=await publicar('2027-09-05','00:30');
    vistas.push(JSON.stringify([f.cuandoAyudantia('2027-01-08T21:30:00Z'),f.diaLocalCentro('2027-01-09T01:10:00Z'),f.fechaHoraCentroAdmin('2027-01-09T01:10:00Z'),
      /<span class="num">([^<·]*)/.exec(f.avisos([{id:'a',titulo:'Aviso',desde:'2027-01-09T01:10:00Z',hasta:'2027-01-09T01:10:00Z',vistas:0}]))[1].trim(),p,salto]));
  }
  process.env.TZ=zonaOriginal;
  const [ayu,dia,admin,aviso,p,salto]=JSON.parse(vistas[0]);
  chk('la ayudantía de las 21:30 UTC es «vie 8 ene, 18:30», no del 9', ayu==='vie 8 ene, 18:30');
  chk('un aviso de las 22:10 de Chile queda en el 8 de enero', dia==='2027-01-08' && admin==='8 ene 22:10' && /^8 ene/.test(aviso));
  chk('publicar «2027-01-08» «18:30» manda 21:30 UTC', p.inicio==='2027-01-08T21:30:00.000Z' && p.error==='');
  chk('la hora que no existe en el salto de septiembre no se publica', salto.inicio===undefined && /no existe en Chile/.test(salto.error));
  chk('UTC, Tokio y Santiago ven y publican lo mismo', vistas.every(v=>v===vistas[0]));
  // fechaCortaCentro sí usa el reloj del teléfono, pero con una fecha civil al mediodía, no un instante.
  const instantes=fuente.replace(fn('fechaCortaCentro'),'');
  chk('ningún instante del centro se lee con la zona del teléfono', !/toLocale(Date|Time)String\('es-CL',\{(?!timeZone)/.test(instantes) && !/getFullYear\(\)|new Date\(`\$\{/.test(instantes));
})().then(()=>{
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
if(fail)process.exit(1);
});
