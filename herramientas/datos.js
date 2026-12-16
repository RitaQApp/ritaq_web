import {leer,guardar} from '../profesionales/datos.js?v=16';
import {leer as documento} from '../sistemas/documentacion/editor/almacenamiento.js?v=49';
import {codigo,introduccion,validar} from './motor.js';
const archivo='08_HER-001.json';
export const sistemas=['Autoprotección','Calidad','Ambiental','Protección de datos','Seguridad de la información','Otros sistemas'];
export async function maestro(){
  try{
    const r=await leer(archivo);
    if(!r.rev||r.datos.codigo!==codigo||!Array.isArray(r.datos.vinculos))throw Error('Maestro HER-001 inválido.');
    return r;
  }catch(e){if(!e.ausente)throw e;return {datos:{codigo,vinculos:[]}};}
}
export async function indice(){
  const {datos}=await leer('01_INFORMACION_DOCUMENTADA/00_INDICE.json');
  return datos.elementos.filter(x=>x.id&&x.path);
}
export async function proteger(id){
  if((await maestro()).datos.vinculos.some(v=>v.elemento===id))
    throw Error('Desvincula HER-001 de este elemento antes de borrarlo.');
}
export async function grabar(r){
  const vs=r.datos.vinculos;
  if(!vs.length)throw Error('Vincula al menos un elemento documental.');
  const idx=await indice(),vistos=new Set();
  for(const v of vs){
    const item=idx.find(x=>x.id===v.elemento);
    if(!item||!sistemas.includes(v.sistema))throw Error('Selecciona un sistema y un elemento definitivo.');
    const clave=JSON.stringify([v.sistema,v.elemento]);
    if(vistos.has(clave))throw Error('Ya existe ese vínculo.');
    vistos.add(clave);
    validar(v.filas,true);
    const d=await documento(item.path);
    if(d.id!==item.id||d.family!==item.family||!introduccion(d))throw Error('Añade un texto introductorio a '+item.titulo+'.');
  }
  const rev=await guardar(archivo,r.datos,r.rev);
  if(!rev)throw Error('Reabre el catálogo para comprobar la revisión.');
  r.rev=rev;
}
export async function disponibles(doc,id){
  if(!doc.origen?.id)return [];
  const vs=(await maestro()).datos.vinculos.filter(v=>v.elemento===doc.origen.id);
  if(!vs.length)return [];
  const item=(await indice()).find(x=>x.id===doc.origen.id&&x.family===doc.family);
  const c=item?.clasificacion;
  if(c?.disponibilidad==='GENERAL'||(c?.disponibilidad==='EXCLUSIVO'&&c.consultoras?.includes(id)))return vs;
  return [];
}
