// «Termina hoy» y los días que quedan de campaña cuentan días del calendario de
// Chile, no bloques de 24 h, aunque el equipo esté en otra zona horaria.
process.env.TZ='UTC';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','marketplace.js'),'utf8');
const ctx={console,Intl,URL,S:{tenant:'uc'},currentUser:{id:'u1'},supabaseClient:null,
  document:{getElementById(){return null;}},esc:s=>String(s)};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const dias=(a,ahora)=>{ctx.__a=a;ctx.__t=ahora;return vm.runInContext('diasRestantesAnuncio(__a,__t)',ctx);};

console.log('=== Días que quedan, en Chile ===');
// Diciembre en Chile es UTC-3: 15:00 del 24-12 son las 18:00Z.
const anuncio={estado:'publicado',publicado_at:'2026-12-01T12:00:00Z',vence_at:'2026-12-24T18:00:00Z'};
const t=s=>Date.parse(s);
chk('a las 10:00 del 24 vence hoy: 0',dias(anuncio,t('2026-12-24T13:00:00Z'))===0);
chk('a las 10:00 del 22: 2',dias(anuncio,t('2026-12-22T13:00:00Z'))===2);
chk('a las 22:30 del 23 (ya 24 en UTC): 1',dias(anuncio,t('2026-12-24T01:30:00Z'))===1);
chk('con Date en vez de número da lo mismo',dias(anuncio,new Date(t('2026-12-22T13:00:00Z')))===2);
chk('ya vencido: 0',dias(anuncio,t('2026-12-26T13:00:00Z'))===0);
chk('sin vence_at: null',dias({estado:'publicado'},t('2026-12-22T13:00:00Z'))===null);
// El 04-04-2027 Chile pasa de UTC-3 a UTC-4: 10:00 del 03 (13:00Z) a 09:30 del
// 04 (13:30Z) son 24,5 h, pero es un solo día de calendario.
chk('cruzando el cambio de hora de abril de 2027: 1',dias({vence_at:'2027-04-04T13:30:00Z'},t('2027-04-03T13:00:00Z'))===1);

// En ios no existe vigenciaTextoAdmin: «Termina hoy» se ve en la tarjeta del
// panel del profesor y los días en «Plazo de campaña».
console.log('\n=== Panel del profesor ===');
ctx.__a=anuncio;ctx.__t=t('2026-12-24T13:00:00Z');
const tarjeta=()=>vm.runInContext("tarjetaPanelClase(__a,n=>'$'+n,__t)",ctx);
const plazo=()=>vm.runInContext("anilloCampanaClase(__a,__t)",ctx);
chk('el día que vence la tarjeta dice «Termina hoy»',/Termina hoy/.test(tarjeta()));
chk('y «Plazo de campaña» también dice «Termina hoy», no «0 días»',/<b>Termina hoy<\/b>/.test(plazo())&&!/<b>0<\/b>/.test(plazo()));
ctx.__t=t('2026-12-24T01:30:00Z');
chk('la noche anterior la tarjeta dice «Queda 1 día»',/Queda 1 día/.test(tarjeta()));
chk('y «Plazo de campaña» muestra 1 día',/<b>1<\/b><span>día restante/.test(plazo()));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
