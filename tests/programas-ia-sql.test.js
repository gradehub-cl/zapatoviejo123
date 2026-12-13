const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');

const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,0);

(async()=>{
 const db=new PGlite();
 const q=async(s,p=[])=>(await db.query(s,p)).rows;
 const val=async(s,p=[])=>(await q('select '+s+' as r',p))[0].r;
 const sesion=async(n,aal='aal1')=>{
   await db.exec('reset role');
   await q("select set_config('request.jwt.claim.sub',$1,false),set_config('prueba.aal',$2,false)",[id(n),aal]);
   await db.exec('set role authenticated');
 };
 const enviar=async(n,num,sigla,seccion,consentimiento=true)=>{
   const ruta=id(n)+'/'+id(num)+'.pdf';
   await q("insert into storage.objects(bucket_id,name,owner,metadata) values('programas',$1,$2,'{\"size\":512}')",[ruta,id(n)]);
   return val("enviar_programa('udd',null,$1,'Curso sintético','2026-2','ramo',$2,512,$3,2,true,$4,$5)",
     [sigla,ruta,String(num%10).repeat(64),seccion,consentimiento]);
 };
 const reservar=(num,coordinado=true,cupo=6,local=false)=>val('programa_ia_reservar($1,$2,$3,$4)',[id(num),coordinado,cupo,local]);
 const vista=(sigla,seccion)=>val("programa_ia_vista('udd',$1,'2026-2',$2)",[sigla,seccion]);
 const propuesta={evaluaciones:[{nombre:'Prueba',peso:100,pagina:1}],reglas:[],importable:true,faltantes:[],dudas:[]};
 try{
   await db.exec(read('bin/supabase-stubs.sql'));
   await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',current_setting('prueba.aal',true))$$;
     create table user_ramos(user_id uuid);
     alter table storage.objects add column metadata jsonb;
     grant usage on schema storage,auth to authenticated;
     grant select,insert,delete,update on storage.objects to authenticated;`);
   for(const f of ['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','programas_enviados','programas_ia'])
     await db.exec(read('supabase/'+f+'.sql'));
   await db.exec(read('supabase/programas_enviados.sql'));
   await db.exec(read('supabase/programas_ia.sql'));
   for(const n of [1,2,3])await q('insert into auth.users(id) values($1)',[id(n)]);
   await q('insert into admin.administradores(user_id) values($1)',[id(3)]);

   await sesion(1);
   assert.equal((await enviar(1,10,'SYN100',1)).id,id(10));
   assert.equal((await enviar(1,11,'SYN200',1,false)).id,id(11));
   assert.equal((await enviar(1,12,'SYN300',1)).id,id(12));
   // Desde el 11-12-2026 quien autoriza a Anthropic dispara su propia lectura,
   // pero sin autorización, en local o con el archivo de otro, no.
   await assert.rejects(reservar(11),/Sin acceso/);
   await assert.rejects(reservar(10,true,6,true),/Sin acceso/);
   assert.equal((await val('programa_ia_archivo($1)',[id(10)])).coordinado,false,'con sección y sin alcance registrado se lee la sección');
   await assert.rejects(q('select * from programas_lecturas'),/permission denied/);
   await sesion(2);
   assert.equal((await enviar(2,20,'SYN100',2)).id,id(20),'pueden existir dos archivos cuando el alcance aún no se conoce');
   assert.equal((await enviar(2,21,'SYN400',4)).id,id(21));
   assert.equal((await enviar(2,22,'SYN300',2)).id,id(22));
   await assert.rejects(reservar(10),/Sin acceso/,'el archivo de otra persona no');
   await sesion(3);
   await assert.rejects(reservar(10),/Sin acceso/);
   await sesion(3,'aal2');
   assert.equal((await reservar(11,true)).estado,'datos','el proveedor requiere autorización');
   const local=await reservar(11,true,null,true);
   assert.equal(local.estado,'procesar','el lector local no gasta cupo ni comparte el PDF');
   assert.equal(await val('programa_ia_finalizar($1,$2)',[local.reclamo,propuesta]),true);
   const pagada=await reservar(10,true,1);
   assert.equal(pagada.estado,'procesar','la lectura local no cuenta en el cupo');
   await sesion(1);
   assert.deepEqual(await vista('SYN100',1),{estado:'procesando',propuesta:null},'el remitente puede seguir la extracción activa');
   await sesion(2);
   assert.deepEqual(await vista('SYN100',2),{estado:'pendiente',propuesta:null},'otras personas solo ven la revisión pendiente');
   await sesion(3,'aal2');
   assert.equal((await reservar(20,true)).estado,'reservado','un ramo coordinado mantiene un análisis a pesar de la sección');
   assert.equal((await reservar(20,false)).estado,'alcance','el alcance confirmado no se puede cambiar en otro envío');
   assert.equal((await reservar(21)).estado,'procesar');
   assert.equal((await reservar(12,false,2)).estado,'cupo');
   const seccion1=await reservar(12,false,6),seccion2=await reservar(22,false,6);
   assert.equal(seccion1.estado,'procesar');assert.equal(seccion2.estado,'procesar');
   assert.equal(await val('programa_ia_finalizar($1,null)',[seccion2.reclamo]),true);
   assert.equal((await reservar(22,false)).estado,'reservado','un fallo no abre otro intento facturable');
   assert.equal(await val('programa_ia_finalizar($1,$2)',[pagada.reclamo,propuesta]),true);
   assert.equal(await val('programa_ia_finalizar($1,$2)',[pagada.reclamo,propuesta]),false);
   await sesion(1);
   assert.deepEqual(await vista('SYN100',1),{estado:'listo',propuesta});
   await assert.rejects(val('programa_ia_publicar($1,$2)',[id(10),'Cotejado con el programa']),/Sin acceso/);
   await sesion(2);
   assert.deepEqual(await vista('SYN100',2),{estado:'pendiente',propuesta:null},'el alumno de otra sección no ve la propuesta privada');
   assert.deepEqual(await vista('SYN300',2),{estado:'revision',propuesta:null});
   await sesion(3,'aal2');
   assert.equal(await val('programa_ia_publicar($1,$2)',[id(10),'Cotejado con el programa']),true);
   await sesion(2);
   assert.deepEqual(await vista('SYN100',2),{estado:'publicado',propuesta});
   assert.equal(await val("estado_programa_curso('udd','SYN100','2026-2',2)"),'publicado');
   await sesion(1);
   await q("delete from storage.objects where bucket_id='programas'");
   await q('select eliminar_mi_cuenta()');
   await db.exec('reset role');
   assert.equal(await val('(select count(*) from programas_propuestas where programa_id=$1)',[id(11)]),0);
   assert.equal(await val("(select programa_id is null from programas_lecturas where sigla='SYN200')"),true);
   await sesion(2);
   assert.deepEqual(await vista('SYN200',1),{estado:'revision',propuesta:null});
   assert.deepEqual(await vista('SYN100',2),{estado:'publicado',propuesta},'solo la versión compartida puede sobrevivir al borrado');

   // Lectura que dispara el propio estudiante: el alcance no lo elige él.
   await db.exec('reset role');
   await q('insert into auth.users(id) values($1)',[id(4)]);
   await sesion(4);
   assert.equal((await enviar(4,40,'SYN500',3)).id,id(40));
   const propia=await reservar(40,true,6);
   assert.equal(propia.estado,'procesar');
   await sesion(2);
   await assert.rejects(val('programa_ia_finalizar($1,$2)',[propia.reclamo,propuesta]),/Sin acceso/,'nadie más cierra su lectura');
   await sesion(4);
   assert.equal(await val('programa_ia_finalizar($1,$2,$3)',[propia.reclamo,propuesta,{ms:4200,modelo:'sintetico',entrada:900,salida:300}]),true);
   assert.deepEqual(await vista('SYN500',3),{estado:'listo',propuesta});
   assert.equal(await val('programa_ia_uso($1,$2)',[id(40),'vista']),true);
   assert.equal(await val('programa_ia_uso($1,$2,$3)',[id(40),'guardada',true]),true);
   assert.equal(await val('programa_ia_uso($1,$2,$3)',[id(40),'guardada',false]),true);
   await sesion(2);
   assert.equal(await val('programa_ia_uso($1,$2)',[id(40),'vista']),false,'solo el dueño registra su uso');
   await db.exec('reset role');
   const fila=(await q("select via,seccion,editada,medicion->>'ms' ms,terminada_at is not null terminada,editor_at is not null editor from programas_lecturas where programa_id=$1",[id(40)]))[0];
   assert.deepEqual(fila,{via:'estudiante',seccion:3,editada:true,ms:'4200',terminada:true,editor:true},'la sección queda como alcance y la primera edición manda');
   assert.equal(await val("(select coordinado from programas_alcances where sigla='SYN500')"),false);

   // Ramo sin sigla (U sin catálogo): la lectura queda privada para el envío.
   await sesion(4);
   assert.equal((await enviar(4,41,null,1)).id,id(41));
   const sinSigla=await reservar(41,false,6);
   assert.equal(sinSigla.estado,'procesar');
   assert.equal(await val('programa_ia_finalizar($1,$2)',[sinSigla.reclamo,propuesta]),true);
   assert.deepEqual(await val('programa_ia_vista_envio($1)',[id(41)]),{estado:'listo',propuesta});
   await sesion(2);
   assert.deepEqual(await val('programa_ia_vista_envio($1)',[id(41)]),{},'ni la ve otra persona');
   console.log('PASS programa IA SQL: MFA, cupo, reserva durable, secciones, publicación, borrado, lectura propia y medición');
 }finally{await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
