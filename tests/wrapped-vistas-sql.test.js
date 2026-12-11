// Quién vio el Wrapped (supabase/wrapped_vistas.sql). PostgreSQL real en memoria
// con cuentas sintéticas: una fila por cuenta y semestre, que el avance no
// retroceda, que nadie la lea desde la app, que se borre con la cuenta y que el
// resumen cuente bien. Al final, que la app la llame y respete Ajustes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite();
const u=i=>`00000000-0000-0000-0000-0000000000${String(i).padStart(2,'0')}`;
const ANA=u(1),BETO=u(2),CARO=u(3);
let pruebas=0;
const check=(nombre,cond)=>{assert.ok(cond,nombre);pruebas++;console.log('  OK   '+nombre);};
const q=async(text,params=[])=>(await db.query(text,params)).rows;
const soy=id=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);
const falla=async(text,params=[])=>{try{await db.query(text,params);return null;}catch(e){return e.message;}};
const reg=(...a)=>db.query('select public.registrar_wrapped($1,$2,$3,$4,$5)',a);
const fila=async id=>(await q('select aperturas,pantallas,llego_a,completo,compartio,plataforma from public.wrapped_vistas where user_id=$1',[id]))[0];
(async()=>{
try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  const sql=leer('supabase/wrapped_vistas.sql');
  await db.exec(sql);await db.exec(sql);
  check('se puede aplicar dos veces',true);
  for(const id of [ANA,BETO,CARO])await db.query('insert into auth.users(id) values($1)',[id]);

  console.log('=== Una fila por cuenta y semestre ===');
  await soy(ANA);
  await reg('2026-2','abrir',1,12,'ios');
  await reg('2026-2','avance',5,12,'ios');
  await reg('2026-2','abrir',1,12,'ios');
  await reg('2026-2','avance',3,12,'ios');
  let a=await fila(ANA);
  check('dos aperturas, una sola fila con 2 aperturas',a.aperturas===2&&(await q('select count(*)::int n from public.wrapped_vistas'))[0].n===1);
  check('el avance no retrocede: se queda en la pantalla 5',a.llego_a===5&&a.completo===false);
  await reg('2026-2','avance',12,12,'ios');
  await reg('2026-2','compartir',12,12,'ios');
  a=await fila(ANA);
  check('al llegar a la última queda terminado, y compartir no suma aperturas',a.completo===true&&a.compartio===true&&a.aperturas===2&&a.plataforma==='ios');
  await reg('2026-2','avance',99,12,'ios');
  check('no llega más allá del total',(await fila(ANA)).llego_a===12);
  await soy(BETO);
  await reg('2026-2','abrir',1,10,'android');
  await reg('2026-2','borrar',1,10,'android');
  await reg('2026/2','abrir',1,10,'android');
  await reg('2026-2','abrir',1,10,'consola');
  const b=await fila(BETO);
  check('eventos o periodos inventados no hacen nada; plataforma desconocida no pisa la conocida',b.aperturas===2&&b.plataforma==='android');
  await soy(null);
  await reg('2026-2','abrir',1,10,'ios');
  check('sin sesión no anota nada',(await q('select count(*)::int n from public.wrapped_vistas'))[0].n===2);

  console.log('\n=== Nadie la lee ni la escribe desde la app ===');
  await db.exec('set role authenticated');await soy(ANA);
  check('no se puede leer, ni la propia',/permission denied/.test(await falla('select * from public.wrapped_vistas')));
  check('no se puede insertar a mano',/permission denied/.test(await falla("insert into public.wrapped_vistas(user_id,periodo) values($1,'2026-2')",[CARO])));
  check('ni ver el resumen del equipo',/permission denied/.test(await falla('select * from admin.wrapped_resumen')));
  check('sí registrar lo propio',(await falla("select public.registrar_wrapped('2026-2','abrir',1,12,'ios')"))===null);
  await db.exec('reset role');
  await db.exec('set role anon');
  check('anon no puede registrar',/permission denied/.test(await falla("select public.registrar_wrapped('2026-2','abrir',1,12,'ios')")));
  await db.exec('reset role');
  check('RLS activo',(await q("select relrowsecurity r from pg_class where oid='public.wrapped_vistas'::regclass"))[0].r===true);

  console.log('\n=== Se borra con la cuenta y a los 13 meses ===');
  await soy(CARO);await reg('2026-2','abrir',1,12,'ios');
  await db.query('delete from auth.users where id=$1',[CARO]);
  check('borrar la cuenta borra su fila',!(await fila(CARO)));
  await db.query("update public.wrapped_vistas set ultima=now()-interval '14 months' where user_id=$1",[BETO]);
  await soy(ANA);await reg('2026-2','avance',2,12,'ios');
  check('una fila sin tocar en 14 meses se borra',!(await fila(BETO)));

  console.log('\n=== El resumen ===');
  await soy(BETO);await reg('2026-2','abrir',1,10,'android');
  const r=Object.fromEntries((await q("select plataforma,personas::int,terminaron::int,compartieron::int,nuevas_hoy::int,aperturas::int from admin.wrapped_resumen where periodo='2026-2'")).map(x=>[x.plataforma,x]));
  check('todas: 2 personas, 1 terminó, 1 compartió, 2 nuevas hoy',r.todas.personas===2&&r.todas.terminaron===1&&r.todas.compartieron===1&&r.todas.nuevas_hoy===2);
  check('por plataforma: 1 en iOS y 1 en Android',r.ios.personas===1&&r.android.personas===1);

  console.log('\n=== La app lo llama ===');
  const pres=leer('src/render-main/wrapped-presentacion.js'),comp=leer('src/render-main/wrapped-compartir.js');
  check('al abrir, al llegar a la última, al cerrar y al compartir',/registrarWrapped\('abrir'/.test(pres)&&/avanceWrapped\(_wrapped\);/.test(pres)&&/registrarWrapped\('compartir'/.test(comp));
  const ini=pres.indexOf('function registrarWrapped'),fin=pres.indexOf('function montarWrapped');
  const llamadas=[];const guardado={};
  const ctx={window:{Capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android'}},Promise,
    localStorage:{getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}}};
  vm.createContext(ctx);
  vm.runInContext(leer('src/app/analitica.js').slice(0,leer('src/app/analitica.js').indexOf('function track'))
    +'function enAppNativa(){return true;}const WRAPPED_PERIODO="2026-2";var currentUser={id:"u1"},supabaseClient={rpc:(n,p)=>{__l.push([n,p]);return Promise.resolve({error:null});}};'
    +pres.slice(ini,fin),Object.assign(ctx,{__l:llamadas}));
  const est={slides:[1,2,3,4],llego:3};
  vm.runInContext('avanceWrapped',ctx)(est);vm.runInContext('avanceWrapped',ctx)(est);
  check('el avance se manda una vez, con el periodo y la plataforma',llamadas.length===1&&llamadas[0][0]==='registrar_wrapped'
    &&llamadas[0][1].p_llego_a===4&&llamadas[0][1].p_pantallas===4&&llamadas[0][1].p_periodo==='2026-2'&&llamadas[0][1].p_plataforma==='android');
  vm.runInContext('avanceWrapped',ctx)({slides:[1,2],llego:1,vistaPrevia:true});
  check('la vista previa de administración no cuenta',llamadas.length===1);
  guardado.gradehub_sin_analitica='1';
  vm.runInContext('registrarWrapped',ctx)('abrir',1,4);
  check('con las estadísticas apagadas en Ajustes no se manda',llamadas.length===1);
  delete guardado.gradehub_sin_analitica;vm.runInContext('currentUser=null',ctx);
  vm.runInContext('registrarWrapped',ctx)('abrir',1,4);
  check('sin sesión no se manda',llamadas.length===1);

  console.log(`\n${pruebas} pruebas OK`);
}catch(e){console.error(e);process.exit(1);}
})();
