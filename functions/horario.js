// Vista previa del horario compartido (gradehub.cl/horario?de=usuario#…):
// WhatsApp muestra de quién es. El horario viaja en el #fragmento, así que acá
// no llega ni se puede leer; solo se usa el username que viene en el link.
import {conTarjeta} from './index.js';

export function metasHorario(url){
  let u;try{u=new URL(url);}catch(e){return null;}
  const de=u.searchParams.get('de');
  if(!de||!/^[A-Za-z0-9._]{3,20}$/.test(de))return null;
  return {'og:title':`El horario de @${de.toLowerCase()} para la toma de ramos`};
}
export const onRequest=context=>conTarjeta(context,metasHorario);
