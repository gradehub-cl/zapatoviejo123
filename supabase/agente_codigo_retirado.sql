-- Retira el canje del código de 6 letras para conectar agentes.
--
-- POR QUÉ. canjear_codigo_agente era `anon`: cualquiera sin cuenta podía
-- llamarla, sin límite de intentos, con códigos de 6 caracteres de 16 posibles
-- (unos 16,7 millones). Mientras un código vivía (5 minutos), adivinarlo daba
-- un token que lee ramos, notas y fechas de esa persona. Desde
-- agente_url_directa.sql la app conecta con crear_vinculo_agente (con sesión) y
-- ya no muestra códigos (tests/agentes-conectados.test.js), así que el canje no
-- tiene uso y solo queda como puerta.
--
-- QUÉ HACE. Quita el permiso de ejecutar el canje a todos los roles de cliente
-- y borra los códigos que quedaran guardados. No toca agent_links: los agentes
-- ya conectados siguen funcionando. Se puede correr dos veces.

revoke all on function public.canjear_codigo_agente(text, text) from public, anon, authenticated;
delete from public.agent_link_codes;
