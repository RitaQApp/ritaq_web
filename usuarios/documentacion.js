import {emitirFirmado,conLimite} from '../conformidad66/emision.js?v=119';
import {vigentes} from '../conformidad66/datos.js?v=75';
import {ordenPlan} from './estado-plan.js?v=60';
import {imprimir} from './impresion.js?v=119';
import {lector,visorPlan,tituloPublico} from './lectura.js?v=73';
import {elegir,seleccion} from '../herramientas/seleccion.js';
import {leer,claveConsultora,el,boton} from '../profesionales/datos.js?v=16';
const familias=['Generalidades','Contexto de la Organización','Partes Interesadas','Alcance','Políticas y Compromisos','Roles y Responsabilidades','Legislación y Normativa','Otros Aspectos','Autoprotección'];
function organizacion(c,generador){const d=el('details');d.open=true;d.append(el('summary','Información de la Organización'));if(generador){const l=el('label',' Incluir en el documento');const check=el('input');check.type='checkbox';check.checked=true;l.prepend(check);d.append(l);}const t=el('table');t.className='tablaOrganizacion';for(const [k,n,extra] of [['nombre','Razón social'],['nombre_comercial','Nombre comercial'],['nif','NIF'],['direccion','Domicilio social'],['telefono','Teléfono'],['correo','Correo electrónico'],['web','Página web',true],['actividad','Actividad principal',true],['cnae','CNAE',true],['empleados','Número de empleados',true],['centros','Número de centros de trabajo',true],['representante','Representante legal',true],['responsable_sg','Responsable del Sistema de Gestión',true]]){const tr=el('tr'),th=el('th',n),td=el('td',String((extra?c.informacionOrganizacion?.[k]:c[k])??'—'));th.scope='row';tr.append(th,td);t.append(tr);}d.append(t);return d;}
export async function mostrarDocumentacion(visor,c,co,generador=false,soloPlan=false,permitirPlanes=true){document.getElementById('documentacionCliente')?.remove();const p=el('section');p.id='documentacionCliente';visor.append(p);p.textContent='Cargando información documentada…';try{const ruta='07_DOCUMENTACION_'+claveConsultora(co.id)+'_'+claveConsultora(String(c.codigo))+'.json';let datos;try{if(soloPlan)datos={elementos:[]};else ({datos}=await conLimite(leer(ruta)));}catch(e){if(!e.ausente)throw e;datos={elementos:[]};}if(!Array.isArray(datos.elementos))throw Error('Maestro de documentación inválido');datos.elementos=datos.elementos.filter(x=>x.family!=='09'&&!/^AUT-\d+/i.test(x.codigo||''));
let centros=[],mensaje='';
if(permitirPlanes){
 try{centros=(await conLimite(vigentes(ruta))).filter(x=>x.plan.elementos.length);}
 catch(e){mensaje='No se ha podido verificar la conformidad de Autoprotección. '+e.message;}
}
const estadoPlan=async centro=>centro.conformidad.parcial?'Revisión aprobada con contenido parcial.':'';
async function emitir(centro,elegidos){
 const nombre=String(centro?.nombreDireccion||'').trim();
 const direccion=nombre&&confirm('¿Incluir el recuadro de firma de Dirección de '+centro.nombre+'?\n'+nombre+'\n\nAceptar incluye las dos cajas. Cancelar deja solo la del técnico.')?nombre:'';
 const firmas={tecnico:centro?.conformidad?.tecnico,direccion,autor:co.nombre,incluirLicencia:elegidos.every(o=>!o.doc||!([o.doc.tipoDocumento,o.doc.tipo,o.doc.clase].some(v=>/^(registro|informe|resultado)$/i.test(String(v||'').trim()))||/^(?:registro\b|informe\s+(?:de|del)\s+(?:simulacro|auditor[ií]a|incidencia|evaluaci[oó]n\s+de\s+proveedores)|evaluaci[oó]n\s+de\s+proveedores\b)/i.test(String(tituloPublico(o.doc)||'').trim())))};
 const w=window.open('','_blank');if(!w){alert('Permite ventanas emergentes para generar el PDF.');return;}
 w.document.body.textContent='Preparando el documento…';
 if(centro){
   try{
    if(!elegidos.length||elegidos.some(o=>!centro.plan.elementos.includes(o.doc)))throw Error('La selección no corresponde a esta instalación.');
   }catch(e){w.document.body.textContent='PDF bloqueado. '+e.message;return;}
 }
 const parcial=!!centro&&(elegidos.length!==centro.plan.elementos.length||!!(await estadoPlan(centro)));
 if(w.closed)return;
 w.document.body.replaceChildren();
 if(centro)return emitirFirmado(w,co,c,ruta,centro,elegidos.map(o=>o.doc),direccion);
 return imprimir(w,c,elegidos,organizacion,centro,parcial,firmas);
}
if(soloPlan){p.replaceChildren();if(!centros.length){p.textContent=mensaje||'No hay planes aprobados disponibles.';return;}visorPlan(p,centros,ordenPlan,estadoPlan,emitir);return;}
if(generador){
 p.replaceChildren();
 const lista=el('div'),menu=el('div'),resultado=el('div');
 lista.className='selectorNC';resultado.setAttribute('role','status');
 p.append(menu,lista,resultado);if(mensaje)p.append(el('p',mensaje));
 function opciones(docs,centro=null){
   lista.replaceChildren();resultado.textContent='';
   const items=docs.map((doc,i)=>({doc,titulo:tituloPublico(doc)||'Contenido sin encabezado '+(i+1),anexos:[]}));
   if(!centro)items.unshift({titulo:'Información de la Organización',doc:null});
   if(!items.length){resultado.textContent='Esta instalación todavía no tiene contenido asignado.';return;}
   for(const o of items){
     const l=el('label'),check=el('input');check.type='checkbox';check.checked=false;
     l.append(check,document.createTextNode(o.titulo));lista.append(l);o.check=check;
     if(!centro){
       elegir(lista,o);
       for(const a of o.anexos){
         const lab=a.check.parentElement;
         if(lab)lab.replaceChildren(a.check,'Evaluación de riesgos · '+a.e.sistema);
       }
     }
   }
   if(centro)lista.append(boton('Seleccionar todos',()=>items.forEach(o=>o.check.checked=true)),boton('Desmarcar',()=>items.forEach(o=>o.check.checked=false)));
   lista.append(boton('GENERAR PDF',()=>{
     let elegidos;
     try{elegidos=seleccion(items);}catch(e){resultado.textContent=e.message;return;}
     if(!elegidos.length){resultado.textContent='Selecciona al menos un contenido.';return;}
     resultado.textContent='';
     return emitir(centro,elegidos);
   }));
 }
 const selector=el('div');
 menu.append(boton('GENERAR DOCUMENTO',()=>{
   selector.replaceChildren();opciones(familias.flatMap((_,i)=>datos.elementos.filter(x=>x.family===String(i+1).padStart(2,'0'))));
 }));
 if(centros.length)menu.append(boton('PLAN DE AUTOPROTECCIÓN',()=>{
   lista.replaceChildren();resultado.textContent='';
   const s=el('select');s.style.cssText='width:100%;margin:8px 0;padding:8px;font:inherit;color:#002060;border:1px solid #008b95';
   s.setAttribute('aria-label','Instalación');s.add(new Option('Selecciona una instalación',''));
   for(const x of centros)s.add(new Option([x.codigo,x.nombre,x.direccion].filter(Boolean).join(' · '),x.id));
   s.onchange=()=>{
     lista.replaceChildren();resultado.textContent='';
     const centro=centros.find(x=>x.id===s.value);if(!centro||!s.value)return;
     opciones(ordenPlan(centro),centro);
   };
   selector.replaceChildren(s);
 }));
 menu.append(selector);return;
}
p.replaceChildren();
if(mensaje)p.append(el('p',mensaje));if(centros.length)visorPlan(p,centros,ordenPlan,estadoPlan,emitir);
p.append(organizacion(c,false));
let f=1;const secuencia={prefijo:'',n:0};
for(let i=0;i<familias.length;i++){
 const items=datos.elementos.filter(x=>x.family===String(i+1).padStart(2,'0'));
 if(!items.length)continue;
 const d=el('details');d.open=i!==8;
 f++;d.append(el('summary',familias[i]+(i===8?' · Documentación sin instalación asignada':'')));
 const a=el('article'),lectura=lector(a,secuencia);
 for(const item of items)lectura.mostrar(item);
 d.append(a);p.append(d);
}
if(f===1&&!centros.length)p.append(el('p','La consultora todavía no ha incorporado otros elementos.'));
}catch(e){p.textContent=e.ausente?'La consultora todavía no ha incorporado elementos.':'No se ha podido cargar la información: '+e.message;}}
