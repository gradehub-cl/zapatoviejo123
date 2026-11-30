const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const origen=fs.readFileSync(path.resolve(__dirname,'../functions/programa-sugerir.js'),'utf8');
const id='00000000-0000-4000-8000-000000000010';
const reclamo='00000000-0000-4000-8000-000000000023';
const usuario='00000000-0000-4000-8000-000000000001';
const token='token.sintetico.de.admin';
const pdf='%PDF-1.4\n Programa académico sintético';
const archivo={
  ruta:usuario+'/'+id+'.pdf',sigla:'SYN100',periodo:'2026-2',seccion:2,paginas:2,
  bytes:Buffer.byteLength(pdf),sha256:createHash('sha256').update(pdf).digest('hex'),autoriza_ia:true,
};
const salida={
  sigla:'SYN100',periodo:'2026-2',secciones:[2],
  evaluaciones:[{nombre:'Control 1',peso:30,pagina:1},{nombre:'Examen',peso:70,pagina:2}],
  reglas:[{texto:'Asistencia requerida',pagina:2}],faltantes:[],dudas:[],
};
const env=proveedor=>({
  PROGRAMAS_IA_PROVEEDOR:proveedor,PROGRAMAS_IA_MODELO:'modelo-sintetico',
  PROGRAMAS_IA_CLAVE:'clave-sintetica',PROGRAMAS_IA_CUPO_MENSUAL:'3',
});
const solicitud=(body={id,coordinado:false},sesion=token)=>new Request('https://example.test/programa-sugerir',{
  method:'POST',body:JSON.stringify(body),headers:{Authorization:'Bearer '+sesion},
});
function escenario(opciones={}){
  const llamadas=[],guardadas=[];
  let reservado=false;
  const pedir=async(url,opts)=>{
    const endpoint=new URL(url).pathname;
    const body=opts.body?JSON.parse(opts.body):null;
    llamadas.push({url,endpoint,body,headers:opts.headers});
    if(endpoint.endsWith('/programa_ia_archivo')){
      assert.equal(opts.headers.Authorization,'Bearer '+token);
      return Response.json({...archivo,...opciones.archivo},{status:opciones.statusArchivo||200});
    }
    if(endpoint.includes('/storage/v1/object/authenticated/programas/'))return new Response(opciones.pdf??pdf);
    if(endpoint.endsWith('/programa_ia_reservar')){
      assert.equal(body.p_cupo,3);
      if(reservado||opciones.estado)return Response.json({estado:opciones.estado||'reservado'});
      reservado=true;
      return Response.json({estado:'procesar',reclamo});
    }
    if(endpoint.endsWith('/programa_ia_finalizar')){
      assert.equal(body.p_reclamo,reclamo);
      guardadas.push(body.p_propuesta);
      return Response.json(true);
    }
    if(opciones.fallar)throw Error('Corte después de enviar');
    if(endpoint==='/v1/messages')return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(salida)}]});
    if(endpoint==='/v1/responses')return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(salida)}]}]});
    throw Error('Destino inesperado');
  };
  return {pedir,llamadas,guardadas,pagadas:()=>llamadas.filter(l=>l.url.startsWith('https://api.'))};
}

(async()=>{
  const {sugerirPrograma,validarSugerencia}=await import('data:text/javascript;base64,'+Buffer.from(origen).toString('base64'));
  const valida=validarSugerencia(salida,archivo,false);
  assert.equal(valida.importable,true);
  assert.equal(validarSugerencia({...salida,secciones:[1]},archivo,false).importable,false);
  assert.equal(validarSugerencia({...salida,periodo:'2027-1'},archivo,true).importable,false);
  assert.equal(validarSugerencia({...salida,evaluaciones:[{nombre:'Solo un control',peso:50,pagina:0}]},archivo,true).importable,false);
  assert.equal(validarSugerencia({...salida,evaluaciones:[{nombre:'Control',peso:60,pagina:1},{nombre:'Cóntról',peso:40,pagina:2}]},archivo,true).importable,false);

  const an=escenario();
  const doble=await Promise.all([sugerirPrograma(solicitud(),env('anthropic'),an.pedir),
    sugerirPrograma(solicitud(),env('anthropic'),an.pedir)]);
  assert.deepEqual((await Promise.all(doble.map(r=>r.json()))).map(r=>r.estado).sort(),['listo','reservado']);
  assert.equal(an.pagadas().length,1);
  assert.equal(an.guardadas.length,1);
  const cuerpo=an.pagadas()[0].body;
  assert.equal(Buffer.from(cuerpo.messages[0].content[0].source.data,'base64').toString(),pdf);
  assert.doesNotMatch(JSON.stringify(cuerpo),new RegExp(usuario+'|'+token+'|'+id));

  const open=escenario();
  assert.equal((await sugerirPrograma(solicitud(),env('openai'),open.pedir)).status,200);
  assert.equal(open.pagadas()[0].body.store,false);
  assert.ok(open.pagadas()[0].body.input[0].content[0].file_data.startsWith('data:application/pdf;base64,'));

  const corte=escenario({fallar:true});
  assert.equal((await sugerirPrograma(solicitud(),env('anthropic'),corte.pedir)).status,502);
  assert.deepEqual(corte.guardadas,[null]);
  assert.equal((await (await sugerirPrograma(solicitud(),env('anthropic'),corte.pedir)).json()).estado,'reservado');
  assert.equal(corte.pagadas().length,1,'un fallo ambiguo nunca vuelve a llamar al proveedor');

  for(const opciones of [{estado:'publicado'},{estado:'cupo'},{estado:'alcance'},{pdf:'archivo no coincide'},
    {archivo:{autoriza_ia:false}},{archivo:{paginas:21}},{statusArchivo:403}]){
    const prueba=escenario(opciones);
    await sugerirPrograma(solicitud(),env('anthropic'),prueba.pedir);
    assert.equal(prueba.pagadas().length,0,'nunca sale el PDF sin verificar: '+JSON.stringify(opciones));
  }
  const off=escenario();
  assert.equal((await (await sugerirPrograma(solicitud(),{},off.pedir)).json()).estado,'desactivado');
  assert.equal(off.pagadas().length,0);
  assert.equal((await sugerirPrograma(solicitud({id,coordinado:false},'invalido'),env('anthropic'),off.pedir)).status,401);
  console.log('PASS programa IA servidor: proveedores simulados, reserva antes de llamar, concurrencia, fallo, autorización y validación');
})().catch(e=>{console.error(e);process.exitCode=1;});
