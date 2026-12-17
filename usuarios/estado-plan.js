import {indice,maestro} from '../herramientas/datos.js';
import {resultados} from '../herramientas/motor.js';

export function ordenPlan(centro){
 return [...(centro.plan?.elementos||[])].sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'es',{numeric:true}));
}
function hayContenido(x){
 return x.children?.some(b=>b.tipo==='texto'&&b.texto?.trim()||b.tipo==='tabla'&&b.filas?.length||b.tipo==='imagen'&&b.imagen||hayContenido(b));
}
export async function comprobarPlan(centro,id,datos){
 try{
   const [catalogo,her]=await (datos||Promise.all([indice(),maestro()]));
   const obligatorios=catalogo.filter(x=>x.family==='09'&&(x.clasificacion?.disponibilidad==='GENERAL'||
     x.clasificacion?.disponibilidad==='EXCLUSIVO'&&x.clasificacion.consultoras?.includes(id)));
   if(!obligatorios.length)return 'No se ha podido confirmar la composición del plan.';
   const docs=ordenPlan(centro);
   const faltan=obligatorios.filter(x=>!docs.some(d=>d.origen?.id===x.id)).length;
   const conRiesgos=new Set(her.datos.vinculos.filter(v=>v.sistema==='Autoprotección').map(v=>v.elemento));
   const pendientes=docs.filter(d=>(conRiesgos.has(d.origen?.id)||d.herramientas?.includes('HER-001'))&&
     !resultados(d).some(e=>e.sistema==='Autoprotección'&&e.filas?.length)).length;
   const vacios=docs.filter(d=>!hayContenido(d)).length;
   const avisos=[];
   if(faltan)avisos.push('Elementos pendientes de incorporar · '+faltan);
   if(vacios)avisos.push('Elementos sin contenido · '+vacios);
   if(pendientes)avisos.push('Evaluaciones pendientes · '+pendientes);
   return avisos.join(' / ');
 }catch{return 'No se ha podido verificar el plan con el catálogo de la Gatera.';}
}
