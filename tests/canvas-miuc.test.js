// Enlace de cada ramo a su Canvas, traído de la Carga Académica de Mi UC.
// Datos sintéticos. Corre las funciones de src/app/portal-uc.js en un contexto mínimo.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../src/app/portal-uc.js','utf8');
const desde=src.indexOf('const CURSO_CANVAS_UC_RE'),hasta=src.indexOf('}',src.indexOf('function urlCanvasDeRamo'));
const fin=src.indexOf('\n}',hasta-1)+2;
const ctx={S:{tenant:'uc',ramos:[]},_canvasMiUC:null,periodoDeRamosActuales:()=>'2026-2',siglaRamoCanvas:r=>r.sigla||''};
vm.createContext(ctx);
vm.runInContext('var _canvasMiUC=null;'+src.slice(desde,fin)+';this.api={cursosCanvasDeCarga,copiarCanvasCursosUC,guardarCanvasDeMiUC,canvasMiUCPendientes,urlCanvasDeRamo,pon:v=>{_canvasMiUC=v;}};',ctx);
const {cursosCanvasDeCarga,copiarCanvasCursosUC,guardarCanvasDeMiUC,urlCanvasDeRamo,pon}=ctx.api;
let n=0;const caso=(t,f)=>{f();n++;};
caso('lee líneas SIGLA curso y descarta lo raro',()=>{
  const c=cursosCanvasDeCarga('MAT1620 sis_course_id:2026-2-MAT1620-3\nFIS1514 84211\nXX <script>\nMAT1620 99999\nQIM100A javascript:alert(1)/x');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(c)),{MAT1620:'sis_course_id:2026-2-MAT1620-3',FIS1514:'84211'});
  assert.strictEqual(cursosCanvasDeCarga(''),null);assert.strictEqual(cursosCanvasDeCarga(undefined),null);
});
caso('guarda solo los ramos del semestre, con su período',()=>{
  ctx.S.ramos=[{sigla:'MAT1620'},{sigla:'ICS1513'}];
  pon({MAT1620:'sis_course_id:2026-2-MAT1620-3',FIS1514:'84211'});
  assert.strictEqual(guardarCanvasDeMiUC(),1);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.S.canvasCursosUC)),{periodo:'2026-2',cursos:{MAT1620:'sis_course_id:2026-2-MAT1620-3'}});
  assert.strictEqual(guardarCanvasDeMiUC(),0,'se usa una sola vez');
});
caso('arma el enlace solo a cursos.canvas.uc.cl y solo del período guardado',()=>{
  assert.strictEqual(urlCanvasDeRamo(ctx.S.ramos[0]),'https://cursos.canvas.uc.cl/courses/sis_course_id:2026-2-MAT1620-3');
  assert.strictEqual(urlCanvasDeRamo(ctx.S.ramos[1]),'');
  assert.strictEqual(urlCanvasDeRamo({sigla:'MAT1620'}),'','un ramo archivado no enlaza');
  ctx.periodoDeRamosActuales=()=>'2027-1';
  assert.strictEqual(urlCanvasDeRamo(ctx.S.ramos[0]),'','semestre nuevo: el enlace viejo no se muestra');
  ctx.periodoDeRamosActuales=()=>'2026-2';
});
caso('otra universidad no guarda ni enlaza',()=>{
  ctx.S.tenant='uai';pon({ICS1513:'1'});assert.strictEqual(guardarCanvasDeMiUC(),0);
  assert.strictEqual(urlCanvasDeRamo(ctx.S.ramos[0]),'');ctx.S.tenant='uc';
});
caso('el saneador de lo guardado bota formas inválidas',()=>{
  assert.strictEqual(copiarCanvasCursosUC({periodo:'x',cursos:{MAT1620:'1'}}),null);
  assert.strictEqual(copiarCanvasCursosUC({periodo:'2026-2',cursos:{MAT1620:'../../login'}}),null);
  assert.strictEqual(copiarCanvasCursosUC(null),null);
});
caso('con los ramos ya al día, cuenta los enlaces que faltan por guardar',()=>{
  const {canvasMiUCPendientes}=ctx.api;
  ctx.S.ramos=[{sigla:'MAT1620'},{sigla:'FIS1514'}];ctx.S.canvasCursosUC=null;
  pon(null);assert.strictEqual(canvasMiUCPendientes(),0);
  pon({MAT1620:'1',FIS1514:'2',QIM100A:'3'});assert.strictEqual(canvasMiUCPendientes(),2,'solo los del semestre');
  guardarCanvasDeMiUC();
  pon({MAT1620:'1',FIS1514:'2'});assert.strictEqual(canvasMiUCPendientes(),0,'ya guardados');
  pon({MAT1620:'1',FIS1514:'9'});assert.strictEqual(canvasMiUCPendientes(),1,'uno cambió');
  ctx.S.tenant='uai';assert.strictEqual(canvasMiUCPendientes(),0);ctx.S.tenant='uc';
});
console.log('PASS canvas-miuc: '+n+' casos');
