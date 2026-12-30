// Trampas para bots (supabase/trampas.sql y functions/api/[[ruta]].js) sobre
// PostgreSQL real en memoria. Solo cuentas e IPs sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const {buildSync}=require('esbuild'),vm=require('node:vm');
const raiz=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(raiz,f),'utf8'),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const A=u(1),ADMIN=u(9);
const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
const uno=async(sql,p)=>{const r=await q(sql,p);return r[0]&&Object.values(r[0])[0];};
const como=async(rol,uid,cab,aal='aal1')=>{await db.exec('reset role');
  await q("select set_config('request.jwt.claim.sub',$1,false),set_config('test.aal',$2,false),set_config('request.headers',$3,false)",[uid||'',aal,JSON.stringify(cab||{})]);
  await db.exec('set role '+rol);};
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal',current_setting('test.aal',true)) $$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);`);
  for(const f of ['clases_particulares','admin_clases','administradores'])await db.exec(read('supabase/'+f+'.sql'));
  await db.exec(read('supabase/trampas.sql'));await db.exec(read('supabase/trampas.sql'));
  paso('se aplica dos veces');
  for(const id of [A,ADMIN])await q('insert into auth.users(id) values($1)',[id]);

  // Tablas cerradas, con RLS y borrado en cascada.
  for(const t of ['trampas_eventos','trampas_cuentas']){
    await como('anon');await assert.rejects(q(`select * from public.${t}`),/permission denied/);
    await como('authenticated',A);await assert.rejects(q(`select * from public.${t}`),/permission denied/);
  }
  await como('anon');await assert.rejects(q('select * from admin.trampas_config'),/permission denied/);
  await db.exec('reset role');
  assert.equal((await q("select relname from pg_class where relname in ('trampas_eventos','trampas_cuentas') and relrowsecurity")).length,2);
  paso('nadie lee las tablas ni la sal; RLS activo');

  // El señuelo responde programas falsos y registra sin guardar la IP.
  await como('anon',null,{'x-forwarded-for':'203.0.113.7, 10.0.0.1','user-agent':'bot-sintetico/1.0','cf-ipcountry':'cl'});
  const r=await uno('select public.exportar_programas($1)',['uc']);
  assert.equal(r.programas[0].sigla,'MAT2971','responde los canarios');
  await uno('select public.programas_catalogo_completo()');
  await db.exec('reset role');
  let ev=await q('select * from public.trampas_eventos order by id');
  assert.deepEqual(ev.map(e=>e.tipo),['rpc_exportar_programas','rpc_programas_catalogo_completo']);
  assert.match(ev[0].huella,/^[0-9a-f]{64}$/);assert.equal(ev[0].huella,ev[1].huella,'misma IP, misma huella');
  assert(!JSON.stringify(ev).includes('203.0.113.7'),'nunca la IP');
  assert.equal(ev[0].pais,'CL');assert.equal(ev[0].agente,'bot-sintetico/1.0');assert.equal(ev[0].user_id,null);
  paso('señuelos: canarios, huella con sal y sin IP');

  // La Function manda la IP del visitante en x-trampa-ip.
  await como('anon',null,{'x-trampa-ip':'198.51.100.4','x-forwarded-for':'172.16.0.1'});
  await uno("select public.trampa_registrar('ruta_api','/api/programas')");
  await db.exec('reset role');
  ev=await q("select huella from public.trampas_eventos where tipo='ruta_api'");
  const sal=await uno('select sal from admin.trampas_config');
  const esperado=require('node:crypto').createHash('sha256').update(sal+'|198.51.100.4').digest('hex');
  assert.equal(ev[0].huella,esperado);
  paso('ruta web: usa la IP que manda Pages');

  // Topes: 20 por huella por hora; tipo inválido no se guarda; nunca falla.
  await como('anon',null,{'x-forwarded-for':'192.0.2.50'});
  for(let i=0;i<30;i++)await uno("select public.trampa_registrar('rpc_prueba',null)");
  await uno("select public.trampa_registrar('Tipo Malo; drop',null)");
  await uno("select public.trampa_registrar(null,null)");
  await db.exec('reset role');
  assert.equal(await uno("select count(*)::int from public.trampas_eventos where tipo='rpc_prueba'"),20);
  assert.equal(await uno("select count(*)::int from public.trampas_eventos where tipo !~ '^[a-z_]+$'"),0);
  paso('topes por huella y validación');

  // Con sesión: la cuenta queda marcada (para revisar, no bloquea).
  await como('authenticated',A,{'x-forwarded-for':'192.0.2.60'});
  await uno('select public.exportar_programas()');await uno('select public.exportar_programas()');
  await db.exec('reset role');
  assert.equal(await uno('select veces from public.trampas_cuentas where user_id=$1',[A]),2);
  paso('cuenta con sesión queda marcada');

  // Resumen solo para admin con segundo factor.
  await como('anon');await assert.rejects(q('select public.admin_trampas_resumen()'),/permission denied/);
  await como('authenticated',A);await assert.rejects(q('select public.admin_trampas_resumen()'));
  await db.exec('reset role');
  await q('insert into admin.administradores(user_id) values($1)',[ADMIN]);
  await como('authenticated',ADMIN,{},'aal1');await assert.rejects(q('select public.admin_trampas_resumen()'));
  await como('authenticated',ADMIN,{},'aal2');const res=await uno('select public.admin_trampas_resumen(7)');
  assert.equal(res.por_tipo.rpc_prueba,20);assert.equal(res.cuentas[0].veces,2);
  assert(!JSON.stringify(res).match(/[0-9a-f]{64}/),'ni la huella completa');
  paso('resumen: solo admin con segundo factor');

  // Borrar la cuenta borra sus eventos.
  await db.exec('reset role');await q('delete from auth.users where id=$1',[A]);
  assert.equal(await uno('select count(*)::int from public.trampas_eventos where user_id=$1',[A]),0);
  assert.equal(await uno('select count(*)::int from public.trampas_cuentas where user_id=$1',[A]),0);
  paso('eliminar la cuenta no deja rastros');

  // Sin falsos positivos: nada de la app llama a las trampas.
  const fuentes=[];const recorrer=d=>{for(const f of fs.readdirSync(path.join(raiz,d),{withFileTypes:true})){
    const p=path.join(d,f.name);if(f.isDirectory())recorrer(p);else if(/\.(js|html|swift)$/.test(f.name))fuentes.push(p);}};
  for(const d of ['src','functions/mcp'])recorrer(d);
  for(const f of ['index.html','profes.html','centros.html','calculadora.html','nota-examen.html','promedio.html','preguntas.html','unirse.js'])if(fs.existsSync(path.join(raiz,f)))fuentes.push(f);
  for(const f of fuentes){const t=read(f);
    assert(!/exportar_programas|programas_catalogo_completo|trampa_registrar/.test(t),f+' llama a un señuelo');
    // El MCP sí llama /api/v1/ de Canvas, pero en el host de la U, no el nuestro.
    if(!f.startsWith('functions'))assert(!/['"`]\/api\//.test(t),f+' enlaza la ruta trampa /api/');}
  {// Cada grupo de User-agent se lee por separado: todos deben prohibir /api/.
    const grupos=[];let actual=null,enAgentes=false;
    for(const l of read('robots.txt').split('\n').map(x=>x.replace(/#.*/,'').trim()).filter(Boolean)){
      if(/^User-agent:/i.test(l)){if(!enAgentes){actual=[];grupos.push(actual);}enAgentes=true;}
      else{enAgentes=false;if(actual)actual.push(l);}
    }
    assert(grupos.length>=2,'robots.txt tiene el grupo * y el de IA');
    for(const g of grupos)assert(g.includes('Disallow: /api/'),'un grupo de robots.txt no prohíbe /api/');}
  paso('ni la app ni el MCP tocan las trampas; robots.txt la prohíbe');

  // La Function: responde canarios, registra con la IP del visitante y no cachea.
  const codigo=buildSync({entryPoints:[path.join(raiz,'functions/api/[[ruta]].js')],bundle:true,write:false,format:'iife',globalName:'trampa',logLevel:'silent'}).outputFiles[0].text;
  const ctx={URL,Headers,Request,Response,AbortSignal,JSON,fetch:()=>{throw new Error('sin red');}};vm.createContext(ctx);vm.runInContext(codigo,ctx);
  let pedido=null;const pedir=async(url,op)=>{pedido={url,op};return new Response('',{status:204});};
  const resp=await ctx.trampa.onRequest({request:new Request('https://gradehub.cl/api/v1/programas?u=uc',{headers:{'CF-Connecting-IP':'203.0.113.9','User-Agent':'raspador/2'}})},pedir);
  assert.equal(resp.status,200);assert.equal(resp.headers.get('Cache-Control'),'no-store');
  assert.equal((await resp.json()).programas[0].sigla,'MAT2971');
  assert.match(pedido.url,/\/rest\/v1\/rpc\/trampa_registrar$/);
  assert.equal(pedido.op.headers['X-Trampa-IP'],'203.0.113.9');
  assert.deepEqual(JSON.parse(pedido.op.body),{p_tipo:'ruta_api',p_ruta:'/api/v1/programas'});
  const caida=await ctx.trampa.onRequest({request:new Request('https://gradehub.cl/api/x')},async()=>{throw new Error('caída');});
  assert.equal(caida.status,200,'si Supabase falla, igual responde');
  paso('Function /api/: canarios, IP del visitante y sin caché');

  console.log(`PASS trampas para bots: ${ok} pruebas`);
}catch(e){console.error(e);process.exit(1);}})();
