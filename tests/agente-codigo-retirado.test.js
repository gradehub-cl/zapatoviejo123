// El canje del código de agente no lo puede llamar nadie desde el cliente:
// sin sesión y sin límite de intentos, un código de 6 caracteres se adivina.
const fs=require('fs'),path=require('path');
const sql=f=>fs.readFileSync(path.join(__dirname,'..','supabase',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{console.log(`  ${c?'OK  ':'FAIL'} ${n}`);c?ok++:fail++;};
for(const f of ['agente_mcp.sql','agente_sin_pgcrypto.sql','agente_codigo_retirado.sql']){
  const t=sql(f);
  chk(`${f}: no le da el canje a ningún rol`,!/grant execute on function public\.canjear_codigo_agente/.test(t));
  chk(`${f}: le quita el canje a public, anon y authenticated`,/revoke all on function public\.canjear_codigo_agente\(text, text\) from public, anon, authenticated;/.test(t));
}
chk('el retiro borra los códigos pendientes',/delete from public\.agent_link_codes;/.test(sql('agente_codigo_retirado.sql')));
const app=fs.readdirSync(path.join(__dirname,'..','src'),{recursive:true}).filter(f=>f.endsWith('.js'))
  .map(f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8')).join('\n');
chk('la app no llama al canje',!/canjear_codigo_agente/.test(app));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
