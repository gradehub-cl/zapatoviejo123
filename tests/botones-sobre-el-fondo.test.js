// En claro, --muted es casi el gris del fondo agrupado (1,01:1): lo que va
// directo sobre la pantalla usa --card. Los botones de Inicio sin ramos se leían
// como texto suelto (HIG, Buttons).
const fs=require('fs'),path=require('path'),assert=require('assert');
const css=fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8');
const regla=inicio=>{const i=css.indexOf(inicio+'{');assert.ok(i>=0,`existe ${inicio}`);return css.slice(i,css.indexOf('}',i));};
for(const s of ['#gpa-empty-hint.con-plan .gpa-start-btn:not(.gpa-plan-btn)','.gpa-start-btn+.gpa-start-btn',':root .pasos-punto'])
  assert.ok(regla(s).includes('background:var(--card)'),`${s} se distingue del fondo`);
assert.ok(css.includes('.brand-tenant{border:0;background:var(--card);'),'la sigla de la universidad se distingue del fondo');
console.log('OK botones-sobre-el-fondo');
