// El muro en vivo de la landing: «alguien pasó», «se lo echó por décimas» y
// el mínimo de 30 cuentas. PostgreSQL real en memoria, solo cuentas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const db=new PGlite();
const u=i=>'00000000-0000-0000-0000-'+String(i).padStart(12,'0');
let pruebas=0;
const check=(nombre,cond)=>{assert.ok(cond,nombre);pruebas++;console.log('  OK   '+nombre);};
const q=async(text,params=[])=>(await db.query(text,params)).rows;
const soy=id=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
const set=(t,s,p,e)=>db.query('select curso_nota_set($1,$2,$3,$4)',[t,s,p,e]);
const set3=(t,s,p)=>db.query('select curso_nota_set($1,$2,$3)',[t,s,p]);
const fila=async id=>(await q("select estado, estado_at from curso_notas where user_id=$1 and ramo_sigla='MAT1610'",[id]))[0];
const muro=async()=>{await q('select landing_en_vivo_refrescar()');return (await q('select landing_en_vivo() as d'))[0].d.momentos;};
(async()=>{
try{
  await db.exec(leer('bin/supabase-stubs.sql'));
  await db.exec('create table public.user_ramos(user_id uuid primary key, data jsonb not null)');
  await db.exec(leer('supabase/curso_posicion.sql'));
  await db.exec(leer('supabase/curso_posicion.sql'));   // reaplicable
  await db.exec(leer('supabase/landing_en_vivo.sql').replace(/do \$\$[\s\S]*?end \$\$;/g,''));
  for(let i=1;i<=40;i++)await db.query('insert into auth.users(id) values($1)',[u(i)]);

  console.log('\n=== curso_nota_set con estado ===');
  await soy(u(1));
  await set('uc','MAT1610',5.5,'aprobado');
  check('la primera vez que llega cerrado no cuenta como recién pasado',(await fila(u(1))).estado_at===null);
  await soy(u(2));
  await set('uc','MAT1610',4.8,'abierto');await set('uc','MAT1610',4.9,'aprobado');
  check('de abierto a aprobado queda con hora',(await fila(u(2))).estado_at!==null);
  await set3('uc','MAT1610',5.0);
  const f2=await fila(u(2));
  check('una app vieja (3 argumentos) no borra lo que se sabía',f2.estado==='aprobado'&&f2.estado_at!==null);
  await set('uc','MAT1610',5.0,'inventado');
  check('un estado desconocido se ignora',(await fila(u(2))).estado==='aprobado');
  await soy(u(3));
  await set('uc','MAT1610',3.9,'abierto');await set('uc','MAT1610',3.8,'reprobado');
  await soy(u(4));
  await set('uc','MAT1610',3.0,'abierto');await set('uc','MAT1610',3.0,'reprobado');

  console.log('\n=== landing_en_vivo ===');
  check('con menos de 30 cuentas el ramo no sale',(await muro()).length===0);
  for(let i=5;i<=32;i++){await soy(u(i));await set('uc','MAT1610',5.0,'abierto');}
  const m=(await muro()).find(x=>x.sigla==='MAT1610');
  check('con 30 o más sale, con su universidad',m&&m.u==='uc');
  check('cuenta a quien pasó en las últimas horas',m.pasaron===1);
  check('el 3,8 sale como 2 décimas y el 3,0 no sale',JSON.stringify(m.por_decimas)==='[2]');
  check('no trae user_id ni notas sueltas',!/0000-0000/.test(JSON.stringify(m))&&!('promedio' in m));
  console.log(`\n${pruebas} pruebas OK`);
}catch(e){console.error(e);process.exitCode=1;}
})();
