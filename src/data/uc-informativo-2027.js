// ─── INFORMATIVO CURRICULAR 1-2027, INGENIERÍA UC (#2252) ────────────────────
// Lo que cambia desde 2027 según la Dirección de Pregrado de Ingeniería UC
// («Informativo Curricular 1-2027», desde admisión 2020, 22-12-2026, págs. 10-11
// y 22-44): requisitos, equivalencias, semestre en que se dicta y ramos que no
// se pueden retirar. Los requisitos son 84 siglas, copiadas de las tablas del PDF.
//
// Va encima de catalogo_uc_requisitos, que se lee a mano y puede traer el
// requisito anterior. Cada cambio rige desde su período: antes manda el
// catálogo. Cuando se relea catalogo.uc.cl con esto ya publicado, sobra.
const UC_REQ_POSGRADO='(Programa=Mag en Cs Ingenieria) o (Programa=Doct Cs Ingenieria)';
// Aprobar uno de estos Capstone es requisito de todo Proyecto de Título.
const UC_REQ_CAPSTONE='ICH2103 o ICH2574 o IIC2154 o ICM2026 o IMM2583 o ICT2154 o IBM2222 o IBM2123 o IMT2116 o ING2983 o ICS2122 o ICE2880 o ICC2904 o IEE2913 o IIQ2243 o IDI2025 o IRB2002 o ICE2027 o IFI2122';
const UC_REQ_LICENCIATURA='Licenciatura en Ciencias de la Ingeniería (durante 2027 se acredita con el Capstone de tu Major aprobado)';
// Proyectos de Título: su requisito propio, sin la lista de Capstone.
const UC_PROYECTOS_TITULO_2027={
  ICS3913:'((ICS3213(c) o ICC3244(c)) y ICS3313 y ICS3413)',
  IIQ3253:'(ICS3413 y IIQ2013 y (IIQ3772 o IIQ3752 o IIQ3843)) o (ICS3413 y IIQ2013 y (IIQ3651 o IIQ3782 o IIQ3641)) o (ICS3413 y IIQ2013 y (IIQ3683 o IIQ3733)) o (BIO331C y ICH3384 y ICS3413) o (ICS3413 y IIQ3663 y IIQ3823)',
  ICH3900:'(ICH3214(c) y ICH3514 y ICH3712) o (ICH3214 y ICH3514(c) y ICH3712) o (ICH3214 y ICH3514 y ICH3712(c)) o (ICH3374 y ICH3384 y IIQ3343(c)) o (ICH3374(c) y ICH3384 y IIQ3343) o (ICH3374 y ICH3384(c) y IIQ3343)',
  IMM3404:'IMM3313 y IMM3501',
  ICM3390:'ICM2503 y ICM3290 y ICM3313 y ICM3532',
  IIC3104:'IIC3113 y IIC3703',
  IIC3144:'IIC3113 y IIC3533',
  IIC3964:'IIC3113',
  ICT3114:'(ICT3103 y ICT3283 y (ICT3273(c) o ICT3984(c) o ICT3933(c)))',
  ICE3870:'ICE3623(c) y ICE3663',
  ICE3880:'ICE3124(c) y ICE3413(c) y ICE3543(c) y ICE3743(c)',
  ICC3191:'(ICC3125 y ICC3214 y ICC3244 y ICC3434) o (ICC3125(c) y ICC3214 y ICC3244 y ICC3434) o (ICC3125 y ICC3214(c) y ICC3244 y ICC3434) o (ICC3125 y ICC3214 y ICC3244(c) y ICC3434) o (ICC3125 y ICC3214 y ICC3244 y ICC3434(c))',
  ICC3192:'(ICC3125 y ICC3141 y ICC3214 y ICC3434) o (ICC3125(c) y ICC3141 y ICC3214 y ICC3434) o (ICC3125 y ICC3141(c) y ICC3214 y ICC3434) o (ICC3125 y ICC3141 y ICC3214(c) y ICC3434) o (ICC3125 y ICC3141 y ICC3214 y ICC3434(c)) o (ICC3125 y ICC3214 y ICC3434 y ICC3543) o (ICC3125(c) y ICC3214 y ICC3434 y ICC3543) o (ICC3125 y ICC3214 y ICC3434 y ICC3543(c)) o (ICC3125 y ICC3214(c) y ICC3434 y ICC3543) o (ICC3125 y ICC3214 y ICC3434(c) y ICC3543)',
  ICC3193:'(ICC3214 y ICC3272 y ICC3323) o (ICC3214(c) y ICC3272 y ICC3323) o (ICC3214 y ICC3272(c) y ICC3323) o (ICC3214 y ICC3272 y ICC3323(c))',
  ICC3194:'(ICC3130 y ICC3521 y ICC3543 y ICT3102) o (ICC3130(c) y ICC3521 y ICC3543 y ICT3102) o (ICC3130 y ICC3521(c) y ICC3543 y ICT3102) o (ICC3130 y ICC3521 y ICC3543(c) y ICT3102) o (ICC3130 y ICC3521 y ICC3543 y ICT3102(c))',
  IMT3140:'IMT3150 o IMT3130(c)',
  IEE3112:'(IEE3002 y IEE3702 y IEE3610(c)) o (IEE3002 y IEE3702(c) y IEE3610) o (IEE3002(c) y IEE3702 y IEE3610)',
};
// Solo cambia la restricción: el posgrado puede entrar sin los prerrequisitos.
const UC_REQ_ABIERTOS_POSGRADO_2027=`
  IEE3233 IEE3303 IEE3333 IEE3353 IEE3453 IEE3533 IEE3554 IEE3573 IEE3584 IEE3593 IEE3643 IEE3693 IEE3724
  IEE3734 IEE3743 IEE3764 IEE3774 IEE3784 IEE3840 IEE3913 IEE3936 IEE3943`.trim().split(/\s+/);
const UC_REQUISITOS_CAMBIOS={
  ICS2122:{desde:'2027-2',prerrequisitos:'ICS2133 y ICS2121 y ICS2563 y ICS2613(c) y ICS2813(c)',relacion:null},
  ICS2614:{desde:'2027-1',prerrequisitos:'ICS1513 o ICS1502 o EAE105A',relacion:null},
  IIQ3883:{desde:'2027-1',prerrequisitos:'IIQ1003 o FIS1523',relacion:'o'},
  IIQ2003:{desde:'2027-1',prerrequisitos:'MAT1640 y MAT1630',relacion:null},
  IIQ2023:{desde:'2027-1',prerrequisitos:'IIQ2003 y IIQ2043',relacion:null},
  IIQ3663:{desde:'2027-1',prerrequisitos:'BIO228C(c) o BIO257(c)',relacion:'o'},
  IIQ1003:{desde:'2027-1',prerrequisitos:'FIS0152(c) y (FIS1514 o ICE1514) y (MAT1630(c) o (IMT2220 y IMT2230))',relacion:null},
  ICH3374:{desde:'2027-2',prerrequisitos:'ICH2604',relacion:null},
  ICH3384:{desde:'2027-2',prerrequisitos:'ICH2604',relacion:null},
  ICH3270:{desde:'2027-1',prerrequisitos:'ICH3202 o ICH2204 o REN201 o GEO3605',relacion:'o',restricciones:UC_REQ_POSGRADO},
  ICH3364:{desde:'2027-1',prerrequisitos:'REN231 o ICH2314 o ICH3314 o ICH2304',relacion:'o',restricciones:UC_REQ_POSGRADO},
  ICH3222:{desde:'2027-1',prerrequisitos:'ICH2204 o REN201 o GEO3605',relacion:'o'},
  ICH3365:{desde:'2027-1',prerrequisitos:null,relacion:'o'},
  ICH3564:{desde:'2027-1',prerrequisitos:'ICH1104',relacion:'o',restricciones:UC_REQ_POSGRADO},
  ICH3600:{desde:'2027-1',prerrequisitos:null,relacion:'o',restricciones:UC_REQ_POSGRADO},
  IMM3501:{desde:'2027-1',prerrequisitos:'IMM2013 y IMM2043',relacion:'o'},
  IMM3722:{desde:'2027-1',prerrequisitos:'QIM100E',relacion:'o'},
  ICM3233:{desde:'2027-1',prerrequisitos:'ICM2213',relacion:'o'},
  ICM2343:{desde:'2027-1',prerrequisitos:'(ICM2333(c) o ICM3313(c)) y ICM2503 y (ICM2026 o IDI2025 o IMM2583 o IIQ2243 o ICH2574 o ICC2904 o ICH2103 o IFI2122 o IRB2002 o IEE2913 o ICS2122 o IBM2123)',relacion:null},
  ICM3256:{desde:'2027-1',prerrequisitos:'ICM2213',relacion:'o',restricciones:'(Programa=Mag en Cs Ingenieria) o (Programa=Doct Cs Ingenieria) o (Programa=Mag Ingenieria)'},
  IIC2002:{desde:'2027-1',prerrequisitos:'(IIC2531 o IIC2613 o IIC2612) y ETI1001',relacion:null},
  IIC2513:{desde:'2027-1',prerrequisitos:'IIC2143 o ICS2122 o IRB2002 o IDI2025 o IBM2123 o IMT2270',relacion:'o'},
  IIC2523:{desde:'2027-1',prerrequisitos:'IIC2333 o (IIC1222 y IIC2342) o ICS2122 o IRB2002 o IDI2025 o IBM2123 o IIC2154 o IMT2270',relacion:'o'},
  IIC3113:{desde:'2027-1',prerrequisitos:'IIC2154(c) o IRB2002(c) o IMT2116(c) o ICS2122 o IDI2025 o IBM2123 o IMT2270',relacion:'o'},
  IIC3533:{desde:'2027-1',prerrequisitos:'IIC2333 o IIC2154 o ICH2574 o ICH2103 o ICM2026 o IMM2583 o IIQ2243 o ICS2122 o IEE2913 o IRB2002 o ICM3303 o IEE2913 o ICT2154 o ICE2023 o IIQ2243 o IBM2222 o IBM2122 o IMT2116 o ICE2880 o ICC2904 o IDI2025 o ING2983 o IMT2270',relacion:'o'},
  IIC3633:{desde:'2027-1',prerrequisitos:'(IIC2233 y IIC2433) o (IIC2233 y IIC2613) o IIC3724 o IEE3724',relacion:'o',restricciones:'(Programa=Doct Cs Ingenieria) o (Programa=Mag en Cs Ingenieria) o (Programa=Doct Ingenie y Tecnolog) o (Programa=Mag Ingenieria)'},
  ICE2880:{desde:'2027-1',prerrequisitos:'(ICE2114 y ICE2413 y ICE2533 y ICE2604) o (ICE2403 y ICE2614(c)) o (ICE2413 y ICE2614(c))',relacion:null},
  IDI3765:{desde:'2027-1',relacion:'o',restricciones:'(Programa = Mg Cs en Ingeniería) o (Programa = Doct Cs en Ingeniería)'},
  ICC2304:{desde:'2027-1',relacion:null,restricciones:null},
  IRB2002:{desde:'2027-2',prerrequisitos:'ICM2803 y IEE2713 y ICM2503 y (IIC2613 o IIC2685)',relacion:null},
  IMT3840:{desde:'2027-1',prerrequisitos:'MAT2514 o MAT251I o MAT2854 o MAT255I o IMT2113',relacion:'o'},
  IMT3810:{desde:'2027-2',prerrequisitos:'IMT2111 o IMT2113',relacion:'o'},
  IEE2003:{desde:'2027-1',relacion:'y',restricciones:'(Escuela = 04) o (Escuela = 70) o (Escuela = 09)'},
  IEE3253:{desde:'2027-1',relacion:null,restricciones:'(Creditos >= 300) o (Programa=Mag en Cs Ingenieria) o (Programa=Doct Cs Ingenieria)'},
  IEE3343:{desde:'2027-1',prerrequisitos:'IEE2123',relacion:'o',restricciones:UC_REQ_POSGRADO},
  IEE3373:{desde:'2027-1',relacion:'o',restricciones:'(Programa=Mag en Cs Ingenieria) o (Programa=Doct Cs Ingenieria) o (Programa=Doct Ingenie y Tecnolog) o (Programa=Mag Ingenieria)'},
  IEE3543:{desde:'2027-1',prerrequisitos:'IEE2123',relacion:'o',restricciones:UC_REQ_POSGRADO},
  IEE3714:{desde:'2027-1',prerrequisitos:'IEE2123',relacion:'o',restricciones:UC_REQ_POSGRADO},
  IEE3311:{desde:'2027-1',prerrequisitos:'IEE2123 y IEE2613',relacion:'o'},
  ING1001:{desde:'2027-1',prerrequisitos:'VRA100C',relacion:null,restricciones:null},
  FIS1523:{desde:'2027-1',prerrequisitos:'(FIS0152(c) y (FIS1514 o ICE1514) y MAT1630(c)) o (FIS0152(c) y FIS1512 y ING1011 y MAT1512) o (FIS0152(c) y FIS1512 y IPP1000 y MAT1512) o (FIS0152 y FIS1512 y ING1011 y QIM100) o (FIS0152 y FIS1512 y IPP1000 y QIM100)',relacion:'o'},
  ICM1003:{desde:'2027-1',prerrequisitos:'FIS0152(c) y (FIS1514 o ICE1514) y (MAT1523(c) o MAT1630(c) o MAT230E(c) o MLM1130(c) o (IMT2220 y IMT2230))',relacion:null},
  IIQ103H:{desde:'2027-1',prerrequisitos:'FIS0152(c) y (FIS1514 o ICE1514) y (MAT1523(c) o MAT1630(c) o MAT230E(c) o MLM1130(c) o (IMT2220 y IMT2230))',relacion:null},
  FIS1533:{desde:'2027-1',prerrequisitos:'FIS0153(c) y (FIS1514 o ICE1514) y MAT1630',relacion:'o'},
  IEE1533:{desde:'2027-2',prerrequisitos:'IEE0153(c) y (FIS1514 o ICE1514) y (MAT1630 o MAT1523 o MAT230E o MLM1130)',relacion:null},
};
for(const [sigla,propio] of Object.entries(UC_PROYECTOS_TITULO_2027))
  UC_REQUISITOS_CAMBIOS[sigla]={desde:'2027-1',prerrequisitos:`(${propio}) y (${UC_REQ_CAPSTONE})`,relacion:'y',restricciones:UC_REQ_LICENCIATURA};
for(const sigla of UC_REQ_ABIERTOS_POSGRADO_2027)
  UC_REQUISITOS_CAMBIOS[sigla]={desde:'2027-1',relacion:'o',restricciones:UC_REQ_POSGRADO};
// Con la forma de una fila del catálogo, para requisitosEquivalencias.
const UC_EQUIVALENCIAS_2027=[
  {sigla:'ICC3125',equivalencias:'(ICC3124)'},{sigla:'ICM2313',equivalencias:'(ICM1002)'},
  {sigla:'AST0111',equivalencias:'(AST101)'},{sigla:'IRB1010',equivalencias:'(IRB2001)'},
  {sigla:'ICS2613',equivalencias:'(ICS2614)'},{sigla:'FIZ0411',equivalencias:'(FIZ2411)'},
];
// Desde 2027-1 se dictan un solo semestre del año: 1 = primero, 2 = segundo.
const UC_SEMESTRE_UNICO_2027={
  IIC2685:1,ICC2454:1,IIC3724:1,IEE3724:1,IIC3733:1,IEE3733:1,
  IIQ2930:2,IIQ2113:2,ICC2312:2,ICE3513:2,
};
// Ramos nuevos (primer período en que se dictan) y reemplazados.
const UC_RAMO_PARTE_EN={IEE0153:'2027-2'};
const UC_RAMO_REEMPLAZADO={FIZ0411:{desde:'2027-1',por:'FIZ2411'}};
const UC_NO_RETIRABLES=new Set(['UC_0001','IIC103G','IIC104G',...Object.keys(UC_PROYECTOS_TITULO_2027)]);
// Interárea (sección «Cursos Interárea»): cuentan para una sola área de
// Formación General, nunca Filosofía ni Teología. Los tres son no retirables
// (van en UC_NO_RETIRABLES).
// UC_0001 es la sigla real de «Voces: Diálogo ciudadano y bien común» (uc.cl).
const UC_INTERAREA=new Set(['UC_0001','IIC104G','IIC103G']);
// Secciones que se dictan en inglés, solo en este período (sección «Cursos
// dictados en inglés», última tabla antes de «Investigación en Pregrado»;
// el texto extraído no trae número de página). Por sección, no por sigla:
// la tabla entera, curso.sec → NRC, nombre, créditos y nivel.
const UC_EN_INGLES_2027={periodo:'2027-1',secciones:{
  'IBM3101-1':{nrc:20742,nombre:'Advanced Topics in Biological and Medical Engineering I',creditos:10,nivel:'DT'},
  'IBM3103-1':{nrc:29213,nombre:'Mathematical Methods for Biological and Medical Engineering',creditos:10,nivel:'DT'},
  'IBM3202-1':{nrc:34376,nombre:'Modelamiento y Simulación Molecular',creditos:10,nivel:'DT'},
  'IBM3409-1':{nrc:34945,nombre:'Sustainable Biomaterials and Tissue Engineering',creditos:10,nivel:'DT'},
  'IBM3410-1':{nrc:34948,nombre:'Introduction to AI for Protein Design',creditos:10,nivel:'DT'},
  'ICM3534-1':{nrc:29788,nombre:'Daño de Materiales por Acción del Medio Ambiente',creditos:10,nivel:'MG'},
  'ICM3536-1':{nrc:34820,nombre:'Metalurgia Física',creditos:10,nivel:'MG'},
  'ICS2523-4':{nrc:22666,nombre:'Microeconomía',creditos:10,nivel:'PR'},
  'IEE2224-1':{nrc:14317,nombre:'Accionamientos Eléctricos',creditos:10,nivel:'PR'},
  'IEE3764-1':{nrc:14715,nombre:'Formación de Imágenes',creditos:10,nivel:'MG'},
  'IIQ3733-1':{nrc:17108,nombre:'Análisis de Biosistemas',creditos:10,nivel:'MG'},
}};
