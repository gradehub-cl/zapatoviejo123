// Correos temporales y alias de reenvío no crean cuentas (Lucas, 2026-12-15).
// La lista del cliente y la del servidor tienen que ser la misma, y el correo
// oculto de «Entrar con Apple» nunca puede quedar bloqueado.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);c?ok++:fail++;};

const ctx={};vm.createContext(ctx);
const fuenteFn=leer('src/app-session/login-registro.js').match(/function esCorreoBloqueado\(correo\)\{[\s\S]*?\n\}/)[0];
vm.runInContext(leer('src/data/correos-bloqueados.js')+'\n'+fuenteFn+';this.T=GH_CORREOS_TEMPORALES;this.A=GH_CORREOS_ALIAS_BLOQUEADOS;this.f=esCorreoBloqueado;',ctx);
const {T,A,f}=ctx;
const cliente=[...T,...A];
chk('la lista no está vacía',T.length>50&&A.length>5);
chk('sin dominios repetidos',new Set(cliente).size===cliente.length);
chk('todos en minúsculas y sin espacios',cliente.every(d=>d===d.toLowerCase().trim()&&/^[a-z0-9.-]+\.[a-z]+$/.test(d)));

const sql=leer('supabase/correos_bloqueados.sql');
const servidor=[...sql.matchAll(/^\s+'([a-z0-9.-]+)',?$/gm)].map(m=>m[1]);
chk('el servidor tiene la misma lista que el cliente',servidor.length===cliente.length&&cliente.every(d=>servidor.includes(d)));

for(const d of ['privaterelay.appleid.com','icloud.com','gmail.com','hotmail.com','outlook.com','uc.cl','estudiante.uc.cl','miuandes.cl','udd.cl','alumnos.uai.cl','ug.uchile.cl','mozmail.com','duck.com','proton.me','protonmail.com'])
  chk(`no bloquea ${d}`,!cliente.includes(d)&&!f('ana@'+d));
chk('bloquea Mailinator',f('x@mailinator.com'));
chk('bloquea mayúsculas y espacios',f('  X@YOPmail.com '));
chk('bloquea subdominios de un alias',f('a@lucas.anonaddy.com'));
chk('bloquea el alias de Proton Pass',f('gradehub.algo@passmail.net'));
chk('no confunde un dominio que solo termina parecido',!f('a@notmailinator.com'));
chk('sin @ no es bloqueado',!f('mailinator.com')&&!f('')&&!f(null));

chk('el servidor frena altas y cambios de correo',/before insert or update of email on auth\.users/.test(sql));
chk('el trigger es security definer (si no, Auth no puede llamarlo y fallan todos los registros)',/function public\.rechazar_correo_bloqueado\(\)[\s\S]*?security definer/.test(sql));
chk('ni anon ni authenticated ejecutan las funciones',/revoke all on function public\.es_correo_bloqueado\(text\) from public, anon, authenticated;/.test(sql)&&/revoke all on function public\.rechazar_correo_bloqueado\(\) from public, anon, authenticated;/.test(sql));
chk('no está marcado como manual (es reaplicable)',!/sql-produccion:\s*manual/.test(sql));

const registro=leer('src/app-session/login-registro.js');
chk('crear cuenta revisa el correo antes de mandarlo',/esCorreoBloqueado\(email\)/.test(registro));
chk('cambiar el correo también lo revisa',/esCorreoBloqueado\(correo\)/.test(leer('src/app-session/correo-y-clave.js')));
const fuenteMsg=registro.match(/function mensajeCorreoBloqueado\(correo\)\{[\s\S]*?\n\}/)[0];
const traducciones=leer('src/app-session/entrada-y-traducciones.js');
const ctxM={};vm.createContext(ctxM);
vm.runInContext(leer('src/data/correos-bloqueados.js')+'\n'+traducciones.match(/var MSG_CORREO_BLOQUEADO[^\n]*\n[^\n]*\nvar MSG_CORREO_TEMPORAL[^\n]*\nvar MSG_CORREO_ALIAS[^\n]*/)[0]+'\n'+fuenteMsg+';this.m=mensajeCorreoBloqueado;',ctxM);
chk('un temporal explica que se borra solo y qué hacer',/temporal/.test(ctxM.m('a@yopmail.com'))&&/recuperar/.test(ctxM.m('a@yopmail.com'))&&/Apple o Google/.test(ctxM.m('a@yopmail.com')));
chk('un alias explica que es un alias y qué hacer',/alias/.test(ctxM.m('a@passmail.net'))&&/cuentas falsas/.test(ctxM.m('a@passmail.net'))&&/Apple o Google/.test(ctxM.m('a@sub.anonaddy.com')));
chk('el mensaje del servidor también dice por qué',/temporales/.test(traducciones)&&/cuentas falsas/.test(traducciones));
chk('cambiar el correo explica el motivo',/estadoCambioCorreo\(mensajeCorreoBloqueado\(correo\),true\)/.test(leer('src/app-session/correo-y-clave.js')));
chk('el error del servidor se traduce',/correo_bloqueado/.test(leer('src/app-session/entrada-y-traducciones.js')));
chk('la lista está en el bundle de datos',JSON.parse(leer('src/orden.json'))['data.js'].includes('src/data/correos-bloqueados.js'));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
