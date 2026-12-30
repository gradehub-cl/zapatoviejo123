-- Para mirar de cerca unos pocos ramos: qué ponderaciones tiene la gente (3 o más iguales) y cómo le llegaron.
-- SOLO LECTURA y solo agregados: nunca user_id, correo ni notas. Cambia las claves de la lista y córrela con
-- node bin/sql-produccion.js consultar (ver bin/auditar-ponderaciones.js).
with c as materialized (select u.user_id uid,coalesce(u.dato_tenant,'?') t,u.data d from public.user_ramos u where u.updated_at>now()-interval '150 days' and u.data->>'tipoCuenta' is distinct from 'profesor' and u.user_id not in (select user_id from admin.cuentas_excluidas_metricas)),
x0 as (select uid,t,r,1 o from c cross join lateral jsonb_array_elements(case when jsonb_typeof(d->'ramos')='array' then d->'ramos' else '[]'::jsonb end) r where coalesce(r->>'periodo',d->>'periodoRamos','2026-2')='2026-2'
union all select uid,t,r,2 from c cross join lateral jsonb_array_elements(case when jsonb_typeof(d->'historial')='array' then d->'historial' else '[]'::jsonb end) h cross join lateral jsonb_array_elements(case when jsonb_typeof(h->'ramos')='array' then h->'ramos' else '[]'::jsonb end) r where coalesce(h->>'periodo',h->>'label')='2026-2'),
x as (select uid,coalesce(r->'origen'->>'tenant',t) t,coalesce(nullif(upper(r->>'sigla'),''),nullif(r->'origen'->>'ramoKey',''),lower(r->>'nombre')) k,r,o from x0 where jsonb_typeof(r->'categorias')='array' and jsonb_array_length(r->'categorias')>0),
m as materialized (select distinct on (uid,t,k) uid,t,k,r->>'nombre' nombre,r->>'seccion' sec,r->>'pautaHuella' ph,
case when r->'pautaSugerida'->'aceptada' is not null then 'sug' when jsonb_typeof(r->'consensoRespaldos')='number' then 'cons' when nullif(r->>'pautaHuella','') is not null then 'prog' else 'mano' end cl,
(select string_agg(tot::text,'/' order by tot desc) from (select round(sum(p)) tot from (select regexp_replace(lower(trim(q->>'nombre')),'[ .:#-]*([0-9]+|i|ii|iii|iv|v|vi)$','') st,case when jsonb_typeof(q->'peso')='number' then (q->>'peso')::numeric else 0 end p from jsonb_array_elements(r->'categorias') q where coalesce(q->>'fueraDePauta','false')<>'true') a where p>0 group by st) b) v,
(select string_agg(trim(q->>'nombre')||' '||coalesce(q->>'peso','?')||case when jsonb_typeof(q->'slots')='number' then 'x'||(q->>'slots') else '' end,' + ' order by q->>'nombre') from jsonb_array_elements(r->'categorias') q where coalesce(q->>'fueraDePauta','false')<>'true' and coalesce(q->>'peso','0')<>'0') e,
(select string_agg(tot::text,'/' order by tot desc) from (select round(sum(p)) tot from (select regexp_replace(lower(trim(regexp_replace(i,':[0-9.]+$',''))),'[ .:#-]*([0-9]+|i|ii|iii|iv|v|vi)$','') st,coalesce(substring(i from ':([0-9.]+)$')::numeric,0) p from string_to_table(r->>'pautaHuella','|') i) a where p>0 group by st) b) vp,
(select count(*) from jsonb_array_elements(case when jsonb_typeof(r->'gates')='array' then r->'gates' else '[]'::jsonb end)) g
from x order by uid,t,k,o)

,f as (select t,k,cl,e,ph is not null hp,count(*) n,count(distinct sec) secs from m where k in ('ICS1513','introducción a la economía','GEP1505','gestion y empresas','GEP1005','EAE1110','MAC2005','TTF073','TTF081','TTF100','razonamiento cuantitativo con datos i','CON1005') or lower(nombre) in ('gestión y empresas','introducción a la economía') group by 1,2,3,4,5)
select string_agg(concat_ws('~',t,k,cl,n,secs||'s',left(e,300)),chr(10) order by t,k,n desc) z from f where n>=3
