const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');

const root=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(root,f),'utf8');

function cargarEndpoint(estado){
  const llamadas=[];
  const contexto={
    console,Response,structuredClone,AbortSignal,leerJson:peticion=>peticion.json(),
    HERRAMIENTAS:[],NOMBRES:['que_necesito_para_aprobar','simular','estado_semestre','resumen_para_hoy'],
    validarPropuestaPauta:()=>null,
    fetch:async(url,options)=>{
      llamadas.push({url,options});
      return {ok:true,json:async()=>structuredClone(estado)};
    },
    module:{exports:{}},exports:{},
  };
  vm.createContext(contexto);
  vm.runInContext(leer('engine.js'),contexto,{filename:'engine.js'});
  contexto.motorCompartido=contexto.module.exports;
  const endpoint=leer('functions/mcp/[[ruta]].js')
    .replace(/^import .*;\s*$/gm,'')
    .replace(/^export /gm,'');
  vm.runInContext(endpoint+'\n;globalThis.__mcp={onRequestPost};',contexto,{filename:'functions/mcp/[[ruta]].js'});
  return {llamadas,llamar:contexto.__mcp.onRequestPost};
}

const nota=(id,valor,slot)=>({id,nombre:id,valor,peso:1,...(slot===undefined?{}:{slot})});
const categoria=(id,peso,notas=[],extra={})=>({id,nombre:id,peso,notas,directNota:true,...extra});
const ramo=(id,categorias,extra={})=>({id,nombre:id,categorias,gates:[],origen:null,...extra});

async function llamar(estado,name,args){
  const servidor=cargarEndpoint(estado);
  const response=await servidor.llamar({
    params:{ruta:['a'.repeat(64)]},
    request:{json:async()=>({jsonrpc:'2.0',id:8,method:'tools/call',params:{name,arguments:args}})},
  });
  const body=await response.json();
  assert.equal(body.error,undefined,body.error&&body.error.message);
  return {...JSON.parse(body.result.content[0].text),isError:body.result.isError===true};
}


// El agente tiene que decir el mismo promedio del semestre que la app (#1640)
// y leer la nota necesaria del campo que ya sube a la décima en todas las
// herramientas, también en resumen_para_hoy.
(async()=>{
  const cerrado=(n,v)=>ramo(n,[categoria('Examen',100,[nota('ex-'+n,v)])],{creditos:10});
  const cinco=[cerrado('A',5.6467),cerrado('B',5.925),cerrado('C',6.94),cerrado('D',5.355),cerrado('E',6.888)];
  const estado=await llamar({ramos:cinco},'estado_semestre',{});
  assert.equal(estado.promedioGeneral.modo,'creditos');
  assert.ok(Math.abs(estado.promedioGeneral.valor-6.14)<1e-9,`esperaba 6,14 (finales a la décima) y llegó ${estado.promedioGeneral.valor}`);

  // Un ramo en curso sigue entrando con su promedio exacto.
  const abierto=ramo('F',[categoria('I1',50,[nota('i1',5.66)]),categoria('I2',50,[])],{creditos:10});
  const mixto=await llamar({ramos:[cerrado('A',5.66),abierto]},'estado_semestre',{});
  assert.ok(Math.abs(mixto.promedioGeneral.valor-(5.7+5.66)/2)<1e-9,`llegó ${mixto.promedioGeneral.valor}`);

  // resumen_para_hoy: 2,37 en I1 (50%) pide 5,53 y se dice 5,6 (con 5,5 se reprueba).
  const riesgo=ramo('Ramo en riesgo',[categoria('I1',50,[nota('i1',2.37)]),categoria('I2',50,[])]);
  const resumen=await llamar({ramos:[riesgo]},'resumen_para_hoy',{});
  const fila=resumen.enRiesgo.find(f=>f.ramo==='Ramo en riesgo');
  assert.ok(fila,'el ramo sale en riesgo');
  assert.equal(fila.necesitaParaAprobarRedondeado,5.6);

  // Necesitar 7,025 ya no alcanza (con 7,0 la final queda en 3,9).
  const sinSalida=ramo('Sin salida',[categoria('I1',60,[nota('i1',1.9)]),categoria('Examen',40,[])]);
  const est2=await llamar({ramos:[sinSalida]},'estado_semestre',{});
  assert.equal(est2.ramos[0].riesgo,'ya_no_alcanza');
  // USM (0 a 100, aprueba con 55): necesitar 70 no es «ya no alcanza».
  const usm=ramo('Ramo USM',[categoria('Certamen 1',50,[nota('c1',40)]),categoria('Certamen 2',50,[])]);
  const est3=await llamar({tenant:'usm',ramos:[usm]},'estado_semestre',{});
  assert.equal(est3.ramos[0].riesgo,'en_riesgo',JSON.stringify(est3.ramos[0]));
  console.log('mcp-promedio-semestre: OK');
})().catch(e=>{console.error(e);process.exit(1);});
