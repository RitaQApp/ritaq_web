import {tecnico,opcional} from './datos.js?v=75';
import {el,boton,guardar} from '../profesionales/datos.js?v=16';
const archivo='11_TIPOS_FIRMA_PDF.json';
const iniciales=['Planes de Autoprotección','Informes de simulacros de incendios','Informes de auditorías realizadas por mí','Informes de huella de carbono','Informes de brecha salarial','Informes de auditoría retributiva','Facturas de lifeLearning','Resúmenes de simulacros de incendios'];
export function panelTipos(){
 const panel=el('details'),lista=el('ul'),nuevo=el('input'),estado=el('p');
 panel.append(el('summary','Tipos de documentos que requieren firma'),lista,nuevo);
 nuevo.placeholder='Nuevo tipo de documento';
 async function cargar(){
  const {datos}=await opcional(archivo,{otros:[]});
  lista.replaceChildren(...[...iniciales,...datos.otros].map(t=>el('li',t)));
 }
 panel.append(boton('Añadir tipo',async()=>{
  try{
   if(!tecnico())throw Error('Acceso reservado a ALS.');
   const t=nuevo.value.trim(),r=await opcional(archivo,{otros:[]});
   if(!t||t.length>100||[...iniciales,...r.datos.otros].some(v=>v.localeCompare(t,'es',{sensitivity:'base'})===0))throw Error('Tipo vacío o repetido.');
   await guardar(archivo,{otros:[...r.datos.otros,t]},r.rev);nuevo.value='';await cargar();
  }catch(e){estado.textContent=e.message;}
 }),estado);
 panel.ontoggle=()=>{if(panel.open)cargar().catch(e=>{estado.textContent=e.message;});};
 return panel;
}
