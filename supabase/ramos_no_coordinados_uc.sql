-- TTF y BIO141C no son coordinados (Lucas, 2026-11-09). Aplicar a mano
-- después de pautas_sugeridas.sql. Reaplicable.
--
-- Su fila del registro de pautas queda, para que ningún consenso automático
-- los trate como ramos sin programa, pero marcada con coordinado:false: así
-- pautas_sugeridas sí devuelve sus reportes y la ficha ofrece las pautas de
-- cada profesor. Solo agrega la marca: no borra filas ni toca reportes. La
-- definición completa la deja `node bin/actualizar-registro-pautas.js` en
-- consenso_periodo.sql para la próxima vez que se aplique ese archivo.
update public.pautas_catalogo_registro
  set definicion=definicion||'{"coordinado":false}'::jsonb
  where tenant='uc' and clave in ('BIO141C','TTF012','TTF036','TTF109','TTF115','TTF116','TTF118','TTF202','TTF205','TTF206','TTF207','TTF208','TTF210','TTF211','TTF213','TTF215','TTF216','TTF217','TTF218','TTF219','TTF220','TTF222','TTF225','TTF226','TTF232','TTF233')
    and definicion->>'coordinado' is distinct from 'false';

-- Filosofía: ¿Para Qué? (FIL2001) tampoco es coordinado (Lucas, 2026-11-25).
-- Su fila vieja tiene como clave el nombre normalizado, no la sigla: se marca
-- por nombre_norm para que pautas_sugeridas devuelva sus reportes por sección.
update public.pautas_catalogo_registro
  set definicion=definicion||'{"coordinado":false}'::jsonb
  where tenant='uc' and (clave='FIL2001' or nombre_norm='filosofia: ¿para que?')
    and definicion->>'coordinado' is distinct from 'false';

-- Introducción a la Economía (ICS1513) no es coordinado (2026-12-26): el
-- programa que recibían todos era de la sección 4 de 2025-1, y hay personas de
-- otras secciones con otras ponderaciones. Sin esta marca, pautas_sugeridas no
-- devuelve lo que reportan.
update public.pautas_catalogo_registro
  set definicion=definicion||'{"coordinado":false}'::jsonb
  where tenant='uc' and (clave='ICS1513' or nombre_norm='introduccion a la economia')
    and definicion->>'coordinado' is distinct from 'false';
