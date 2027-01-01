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
  es_programa:true,sigla:'SYN100',periodo:'2026-2',secciones:[2],
  evaluaciones:[{nombre:'Control',grupo:'Cátedra',cantidad:3,peso_cada_una:10,pagina:1},{nombre:'Examen',grupo:'',cantidad:1,peso_cada_una:70,pagina:2}],
  formula_literal:'NF = 0,3·C + 0,7·E',
  requisitos:[{tipo:'minimo_evaluacion',aplica_a:['Examen'],valor:3.5,efecto:'la nota final queda en máximo 3,9',pagina:2}],
  complejidad:'intermedia',motivo_complejidad:'',confianza:0.95,faltantes:[],dudas:[],detalles:[],
};
// Lectura dudosa del modelo principal: pesos que no suman 100.
const dudosa={...salida,evaluaciones:[{nombre:'Control',grupo:'',cantidad:3,peso_cada_una:0.1,pagina:1},{nombre:'Examen',grupo:'',cantidad:1,peso_cada_una:0.7,pagina:2}]};
const env=(proveedor,respaldo)=>({
  PROGRAMAS_IA_PROVEEDOR:proveedor,PROGRAMAS_IA_MODELO:'modelo-sintetico',
  ...(respaldo?{PROGRAMAS_IA_MODELO_RESPALDO:'respaldo-sintetico'}:{}),
  PROGRAMAS_IA_CLAVE:'clave-sintetica',PROGRAMAS_IA_CUPO_MENSUAL:'3',
});
const solicitud=(body={id,coordinado:false},sesion=token)=>new Request('https://example.test/programa-sugerir',{
  method:'POST',body:JSON.stringify(body),headers:{Authorization:'Bearer '+sesion},
});
function escenario(opciones={}){
  const llamadas=[],guardadas=[],reservas=[],mediciones=[];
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
      reservas.push(body);
      if(reservado||opciones.estado)return Response.json({estado:opciones.estado||'reservado'});
      reservado=true;
      return Response.json({estado:'procesar',reclamo});
    }
    if(endpoint.endsWith('/programa_ia_finalizar')){
      assert.equal(body.p_reclamo,reclamo);
      guardadas.push(body.p_propuesta);mediciones.push(body.p_medicion);
      return Response.json(true);
    }
    if(endpoint==='/v1/messages/count_tokens'){
      assert.equal(opts.headers['x-api-key'],'clave-sintetica');
      if(opciones.conteo==='error')return new Response('error',{status:500});
      return Response.json({input_tokens:opciones.tokens??20000});
    }
    if(opciones.fallar)throw Error('Corte después de enviar');
    if(endpoint==='/v1/messages'){
      const lectura=body.model==='respaldo-sintetico'?(opciones.respaldo??salida):(opciones.principal??salida);
      if(lectura==='rechazo')return Response.json({stop_reason:'refusal',content:[]});
      return Response.json({stop_reason:'end_turn',usage:{input_tokens:1000,output_tokens:200},content:[{type:'text',text:JSON.stringify(lectura)}]});
    }
    if(endpoint==='/v1/responses')return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(salida)}]}]});
    throw Error('Destino inesperado');
  };
  return {pedir,llamadas,guardadas,reservas,mediciones,pagadas:()=>llamadas.filter(l=>l.url.startsWith('https://api.')&&l.endpoint!=='/v1/messages/count_tokens'),
    conteos:()=>llamadas.filter(l=>l.endpoint==='/v1/messages/count_tokens')};
}

(async()=>{
  const {sugerirPrograma,validarSugerencia}=await import('data:text/javascript;base64,'+Buffer.from(origen).toString('base64'));
  const valida=validarSugerencia(salida,archivo,false);
  assert.equal(valida.importable,true);
  assert.equal(valida.revisar,false);
  assert.deepEqual(valida.evaluaciones.map(e=>[e.nombre,e.peso]),[['Control 1',10],['Control 2',10],['Control 3',10],['Examen',70]]);
  assert.match(valida.reglas[0].texto,/^Nota mínima 3,5 en Examen: la nota final queda en máximo 3,9$/);
  assert.match(valida.reglas.at(-1).texto,/^Fórmula del programa: NF = 0,3·C \+ 0,7·E$/);
  assert.equal(validarSugerencia({...salida,secciones:[1]},archivo,false).importable,false);
  assert.equal(validarSugerencia({...salida,periodo:'2027-1'},archivo,true).importable,false);
  // Un programa que no imprime sigla, período ni secciones no queda en duda:
  // el Admin ya confirmó el alcance. Solo una contradicción lo frena.
  assert.equal(validarSugerencia({...salida,sigla:'',periodo:'',secciones:[]},archivo,false).importable,true);
  assert.equal(validarSugerencia({...salida,sigla:'OTR200'},archivo,true).importable,false);
  const sinPagina=validarSugerencia({...salida,evaluaciones:[{nombre:'Solo un control',grupo:'',cantidad:1,peso_cada_una:50,pagina:0}]},archivo,true);
  assert.equal(sinPagina.importable,false);assert.equal(sinPagina.revisar,true);
  assert.equal(validarSugerencia({...salida,evaluaciones:[{nombre:'Control',grupo:'',cantidad:1,peso_cada_una:60,pagina:1},{nombre:'Cóntról',grupo:'',cantidad:1,peso_cada_una:40,pagina:2}]},archivo,true).importable,false);
  // Un detalle que no cambia porcentajes se muestra aparte y no frena; una duda
  // de porcentajes sí, y que no sumen 100 lo marca el servidor, no el modelo.
  const menor=validarSugerencia({...salida,detalles:['No dice cuántos controles hay en Otros.']},archivo,false);
  assert.equal(menor.importable,true);assert.equal(menor.revisar,false);assert.deepEqual(menor.dudas,[]);assert.equal(menor.detalles.length,1);
  const tablas=validarSugerencia({...salida,dudas:['Hay dos tablas con pesos distintos.'],detalles:['Un detalle.']},archivo,false);
  assert.equal(tablas.importable,false);assert.equal(tablas.dudas.length,1);
  assert.equal(validarSugerencia({...dudosa,detalles:['Un detalle.']},archivo,false).dudas.length,1);
  const sinDetalles={...salida};delete sinDetalles.detalles;
  assert.deepEqual(validarSugerencia(sinDetalles,archivo,false).detalles,[]);
  // Decimales en vez de porcentajes, confianza baja o una regla fuera del motor piden la segunda lectura.
  assert.equal(validarSugerencia(dudosa,archivo,true).revisar,true);
  const insegura=validarSugerencia({...salida,confianza:0.6},archivo,false);
  assert.equal(insegura.revisar,true);assert.equal(insegura.importable,false);
  assert.equal(validarSugerencia({...salida,requisitos:[{tipo:'otro',aplica_a:[],valor:0,efecto:'puntos con divisor variable',pagina:1}]},archivo,false).revisar,true);
  const guia=validarSugerencia({...salida,es_programa:false,evaluaciones:[],requisitos:[]},archivo,false);
  assert.equal(guia.importable,false);assert.equal(guia.noPrograma,true);

  const an=escenario();
  const doble=await Promise.all([sugerirPrograma(solicitud(),env('anthropic'),an.pedir),
    sugerirPrograma(solicitud(),env('anthropic'),an.pedir)]);
  assert.deepEqual((await Promise.all(doble.map(r=>r.json()))).map(r=>r.estado).sort(),['listo','reservado']);
  assert.equal(an.pagadas().length,1);
  assert.equal(an.guardadas.length,1);
  const cuerpo=an.pagadas()[0].body;
  assert.equal(Buffer.from(cuerpo.messages[0].content[0].source.data,'base64').toString(),pdf);
  assert.doesNotMatch(JSON.stringify(cuerpo),new RegExp(usuario+'|'+token+'|'+id));

  assert.ok(cuerpo.output_config.format.schema.required.includes('detalles'));
  assert.equal(cuerpo.max_tokens,16000);
  assert.equal(cuerpo.output_config.effort,'high');
  assert.equal(cuerpo.model,'modelo-sintetico');

  // Lectura limpia: el respaldo no se llama aunque esté configurado.
  const limpia=escenario();
  const rLimpia=await (await sugerirPrograma(solicitud(),env('anthropic',true),limpia.pedir)).json();
  assert.equal(limpia.pagadas().length,1);assert.equal(rLimpia.propuesta.modelo,'modelo-sintetico');
  // Lectura dudosa: segunda y última llamada al respaldo, cuya lectura queda guardada.
  const escala=escenario({principal:dudosa});
  const rEscala=await (await sugerirPrograma(solicitud(),env('anthropic',true),escala.pedir)).json();
  assert.deepEqual(escala.pagadas().map(l=>l.body.model),['modelo-sintetico','respaldo-sintetico']);
  assert.equal(rEscala.estado,'listo');assert.equal(rEscala.propuesta.modelo,'respaldo-sintetico');
  assert.equal(rEscala.propuesta.importable,true);assert.equal(escala.guardadas.length,1);
  // Un rechazo del principal también pasa al respaldo; si los dos fallan, queda en revisión.
  const rechazo=escenario({principal:'rechazo'});
  assert.equal((await (await sugerirPrograma(solicitud(),env('anthropic',true),rechazo.pedir)).json()).propuesta.modelo,'respaldo-sintetico');
  const ambos=escenario({principal:'rechazo',respaldo:'rechazo'});
  assert.equal((await sugerirPrograma(solicitud(),env('anthropic',true),ambos.pedir)).status,502);
  assert.equal(ambos.pagadas().length,2);assert.deepEqual(ambos.guardadas,[null]);
  // Sin respaldo configurado, la lectura dudosa se guarda sin poder importarse.
  const sola=escenario({principal:dudosa});
  const rSola=await (await sugerirPrograma(solicitud(),env('anthropic'),sola.pedir)).json();
  assert.equal(sola.pagadas().length,1);assert.equal(rSola.propuesta.importable,false);
  // Si no es un programa, no se gasta la segunda llamada.
  const noPrograma=escenario({principal:{...salida,es_programa:false,evaluaciones:[],requisitos:[]}});
  await sugerirPrograma(solicitud(),env('anthropic',true),noPrograma.pedir);
  assert.equal(noPrograma.pagadas().length,1);

  // Medición: tiempo, tokens de las dos llamadas y nunca el contenido.
  const medida=escala.mediciones[0];
  assert.equal(medida.llamadas,2);assert.equal(medida.entrada,2000);assert.equal(medida.salida,400);
  assert.equal(medida.entrada_respaldo,1000);assert.equal(medida.conteo,20000);assert.equal(medida.modelo,'respaldo-sintetico');
  assert.ok(Number.isInteger(medida.ms)&&medida.ms>=0);
  assert.doesNotMatch(JSON.stringify(medida),/Control|Examen|SYN100/);

  // El estudiante que sube su PDF no manda el alcance: vale el del servidor.
  const propio=escenario({archivo:{coordinado:false}});
  assert.equal((await (await sugerirPrograma(solicitud({id}),env('anthropic'),propio.pedir)).json()).estado,'listo');
  assert.equal(propio.reservas[0].p_coordinado,false);
  // Un ramo sin sigla se lee como alcance propio, sin contrastar sigla.
  const sinSigla=escenario({archivo:{sigla:null,coordinado:true}});
  const rSinSigla=await (await sugerirPrograma(solicitud({id}),env('anthropic'),sinSigla.pedir)).json();
  assert.equal(rSinSigla.estado,'listo');assert.equal(rSinSigla.propuesta.importable,true);
  assert.equal(sinSigla.reservas[0].p_coordinado,true);
  assert.equal((await sugerirPrograma(solicitud({id,coordinado:'si'}),env('anthropic'),sinSigla.pedir)).status,400);

  const open=escenario();
  assert.equal((await sugerirPrograma(solicitud(),env('openai'),open.pedir)).status,200);
  assert.equal(open.pagadas()[0].body.store,false);
  assert.ok(open.pagadas()[0].body.input[0].content[0].file_data.startsWith('data:application/pdf;base64,'));

  const corte=escenario({fallar:true});
  assert.equal((await sugerirPrograma(solicitud(),env('anthropic'),corte.pedir)).status,502);
  assert.deepEqual(corte.guardadas,[null]);
  assert.equal((await (await sugerirPrograma(solicitud(),env('anthropic'),corte.pedir)).json()).estado,'reservado');
  assert.equal(corte.pagadas().length,1,'un fallo ambiguo nunca vuelve a llamar al proveedor');
  const corteRespaldo=escenario({fallar:true});
  await sugerirPrograma(solicitud(),env('anthropic',true),corteRespaldo.pedir);
  assert.ok(corteRespaldo.pagadas().length<=2,'nunca más de dos llamadas por reserva');

  for(const opciones of [{estado:'publicado'},{estado:'cupo'},{estado:'alcance'},{pdf:'archivo no coincide'},
    {archivo:{autoriza_ia:false}},{archivo:{paginas:21}},{statusArchivo:403}]){
    const prueba=escenario(opciones);
    await sugerirPrograma(solicitud(),env('anthropic'),prueba.pedir);
    assert.equal(prueba.pagadas().length,0,'nunca sale el PDF sin verificar: '+JSON.stringify(opciones));
  }
  // El tamaño real se mide gratis antes de pagar: un PDF que no cabe o que no
  // se pudo medir no llega al modelo y su lectura queda en revisión manual.
  for(const opciones of [{tokens:80001},{conteo:'error'}]){
    const grande=escenario(opciones);
    const r=await sugerirPrograma(solicitud(),env('anthropic',true),grande.pedir);
    assert.equal(r.status,422);assert.equal((await r.json()).estado,'datos');
    assert.equal(grande.pagadas().length,0,'PDF grande no se paga: '+JSON.stringify(opciones));
    assert.deepEqual(grande.guardadas,[null]);
  }
  const justo=escenario({tokens:80000});
  assert.equal((await sugerirPrograma(solicitud(),env('anthropic'),justo.pedir)).status,200);
  assert.equal(justo.conteos().length,1);assert.equal(justo.conteos()[0].body.model,'modelo-sintetico');
  assert.equal(justo.conteos()[0].body.max_tokens,undefined);
  // El conteo va después de la reserva: un ramo publicado o sin cupo no envía el PDF.
  const sinCupo=escenario({estado:'cupo'});
  await sugerirPrograma(solicitud(),env('anthropic'),sinCupo.pedir);
  assert.equal(sinCupo.conteos().length,0);
  const off=escenario();
  assert.equal((await (await sugerirPrograma(solicitud(),{},off.pedir)).json()).estado,'desactivado');
  assert.equal(off.pagadas().length,0);
  assert.equal((await sugerirPrograma(solicitud({id,coordinado:false},'invalido'),env('anthropic'),off.pedir)).status,401);
  console.log('PASS programa IA servidor: lectura principal y respaldo, proveedores simulados, reserva antes de llamar, concurrencia, fallo, autorización y validación');
})().catch(e=>{console.error(e);process.exitCode=1;});
