// Cuenta de centro de alumnos (fase 1, Lucas 2026-12-13). La cuenta es del
// centro; cada miembro entra con la suya y se cambia desde Perfil, como en
// Instagram. Estas pruebas cuidan lo que no se negocia: nada en gradehub_v1,
// RLS y FK con cascada en toda tabla, y que el navegador no escriba estado.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const leer=f=>fs.readFileSync(raiz+f,'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const src=leer('src/marketplace/centros.js').replace(/^\s*\/\/.*$/gm,''),sql=leer('supabase/centros_alumnos.sql');
const app=leer('app.js'),html=leer('index.html'),orden=JSON.parse(leer('src/orden.json'));

console.log('=== El centro activo no toca los datos del estudiante ===');
chk('vive en su propia clave', /CLAVE_CENTRO_ACTIVO='gradehub_centro_activo'/.test(src));
chk('nunca escribe gradehub_v1 ni S', !/gradehub_v1/.test(src) && !/\bS\.[a-zA-Z]+\s*=[^=]/.test(src) && !/\bsave\(\)/.test(src));
chk('si deja de ser miembro, vuelve a su cuenta', /if\(centroActivoId\(\)&&!centroActivo\(\)\)ponerClaveLocal\(CLAVE_CENTRO_ACTIVO,''\)/.test(src));
chk('sin sesión no hay modo centro', /function modoCentro\(\)\{return !!\(sesionCentro\(\)&&centroActivo\(\)\);\}/.test(src));

console.log('\n=== Pestañas como el centro ===');
chk('la pestaña existe y está escondida', /id="screen-centro" class="screen" hidden/.test(html) && /id="nav-centro"[^>]*hidden/.test(html));
chk('como el centro solo hay Centro y Perfil', /const nuevas=enCentro\?\['centro','perfil'\]/.test(app));
chk('se registra antes del fin de marketplace.js', orden['marketplace.js'].indexOf('src/marketplace/centros.js')===orden['marketplace.js'].length-2);
chk('el login ofrece «Soy centro de alumnos»', /id="auth-centro" (data-accion="alternarEntradaCentro"|onclick="alternarEntradaCentro\(\)")>Soy centro de alumnos</.test(html));

console.log('\n=== SQL ===');
const tablas=[...sql.matchAll(/create table if not exists public\.(\w+)/g)].map(m=>m[1]);
chk('cinco tablas', tablas.length===5);
chk('todas con RLS y sin grants directos', tablas.every(t=>sql.includes(`alter table public.${t} enable row level security;`)&&sql.includes(`revoke all on public.${t} from public, anon, authenticated;`)));
chk('toda columna de usuario apunta a auth.users', !/uuid (not null )?references auth\.users\(id\)(?! on delete (cascade|set null))/.test(sql));
chk('miembros se borran con la cuenta', /user_id     uuid not null references auth\.users\(id\) on delete cascade/.test(sql));
chk('una sola presidencia', /unique index if not exists centro_miembros_una_presidencia[\s\S]{0,80}where rol = 'presidencia'/.test(sql));
chk('el admin no queda expuesto al navegador', /revoke all on function admin\.revisar_centro\(uuid, text\) from public, anon, authenticated;/.test(sql));
chk('ninguna función abre a anon', !/grant execute on function public\.\w+\([^)]*\) to anon/.test(sql));
chk('el directorio muestra el @, nunca el correo', /centro_directiva[\s\S]{0,600}usernames/.test(sql) && !/centro_directiva[\s\S]{0,600}email/.test(sql));

console.log('\n=== Avisos a tu carrera (fase 2) ===');
chk('el servidor entrega por universidad, sin carrera ni año del estudiante', /function public\.avisos_centros\(p_tenant text\)/.test(sql) && !/avisos_centros\([^)]*carrera/.test(sql));
chk('el celular filtra por carrera y año', /function avisosCentroParaMi\(lista\)[\s\S]{0,400}includes\(S\.carrera\)[\s\S]{0,120}a\.anio!==anio/.test(src));
chk('tope de 2 cada 7 días en el servidor, contando retirados', /recientes >= 2/.test(sql) && /where centro_id = p_centro and created_at > now\(\) - interval '7 days';/.test(sql));
chk('el alcance no guarda quién vio', !/create table[^;]*centro_aviso_(vistas|recibos)/.test(sql) && /set vistas = vistas \+ 1/.test(sql));
chk('silenciar y cerrar viven en claves propias', /CLAVE_CENTROS_SILENCIADOS='gradehub_centros_silenciados'/.test(src));
chk('revisar centros desde la app exige admin con segundo factor', ['admin_centros','admin_revisar_centro','admin_retirar_aviso_centro'].every(f=>new RegExp(`function public\\.${f}\\([\\s\\S]{0,500}perform admin\\.exigir_administrador\\(\\)`).test(sql)));
chk('Inicio pinta los avisos del centro', /renderAvisosCentroInicio\(\)/.test(leer('render-main.js')) && /id="home-centro"/.test(html));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
if(fail)process.exit(1);
