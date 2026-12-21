import {propuestas,opcional,sincronizar} from '../conformidad66/datos.js?v=122';
import {autoproteccion} from './planes.js?v=106';
import {maestro as catalogoHER} from '../herramientas/datos.js';
import {editarEvaluacion} from '../herramientas/profesional.js';
import {anexar} from '../herramientas/seleccion.js';
import {introduccion,resultados} from '../herramientas/motor.js';
import {el,boton,leer,guardar,claveConsultora} from './datos.js?v=16';
import {listar,leer as leerElemento} from '../sistemas/documentacion/editor/almacenamiento.js?v=20261208-08';
import {vista} from '../sistemas/documentacion/editor/vista_previa.js?v=40';
import {estructura} from '../sistemas/documentacion/editor/estructura.js?v=20261207-1919';
import {nuevo} from '../sistemas/documentacion/editor/datos.js?v=20261207-1919';
const familias=['Generalidades','Contexto de la Organización','Partes Interesadas','Alcance','Políticas y Compromisos','Roles y Responsabilidades','Legislación y Normativa','Otros Aspectos','Autoprotección'];
const permitido=(x,id)=>x.clasificacion?.disponibilidad==='GENERAL'||(x.clasificacion?.disponibilidad==='EXCLUSIVO'&&x.clasificacion.consultoras?.includes(id));
export async function documentacion(area,c,id,volver){
 const ruta='07_DOCUMENTACION_'+claveConsultora(id)+'_'+claveConsultora(String(c.codigo))+'.json';
 const seleccion={id:null};
 let vinculados=new Set(),autHer=null;
 let original={elementos:[]},propuesta,datos={elementos:[]},rev, busy=false; const status=el('p');status.setAttribute('role','status');const body=el('div');const back=boton('VOLVER AL SISTEMA',volver);area.replaceChildren(el('h3','Información Documentada — '+c.nombre),back,status,body);
 async function task(fn){if(busy)return;busy=true;area.inert=true;status.textContent='';try{await fn();}catch(e){status.textContent=e.message;status.scrollIntoView?.({block:'nearest'});}finally{busy=false;area.inert=false;}}
 async function persistir(next,centroEnviado=null){
   const registro={instalaciones:next.instalaciones};
   let nueva;
   if(centroEnviado){
     let fallo;
     try{await guardar(propuestas(ruta),registro,propuesta.rev);}catch(e){fallo=e;}
     const real=await leer(propuestas(ruta));
     if(!real.rev||JSON.stringify(real.datos)!==JSON.stringify(registro)){
       throw Error('La propuesta no coincide con la versión de Dropbox. Tu borrador está guardado. Vuelve a abrir la instalación. '+(fallo?.message||''));
     }
     nueva=real.rev;
   }else nueva=await guardar(propuestas(ruta),registro,propuesta.rev);
   propuesta={datos:registro,rev:nueva};
   datos={...original,instalaciones:registro.instalaciones};
   if(centroEnviado){
     status.textContent='✓ Elementos específicos de '+centroEnviado.nombre+' enviado a revisión técnica y verificado en Dropbox. Usuarios conserva la última versión aprobada.';
     status.scrollIntoView({block:'center'});
     return;
   }
   try{
     const r=await sincronizar(ruta,id);
     const pendientes=r.lista.map(a=>{
       const codigos=[...new Set(a.cambios.map(i=>i.doc.codigo||i.doc.titulo))];
       return a.x.nombre+' · '+codigos.join(', ');
     });
     status.textContent=pendientes.length||r.espera
       ?'Asignación guardada. Publicación pendiente de conformidad en Gatera. '+pendientes.join(' / ')+' Usuarios y el PDF conservan la última versión aprobada.'
       :'Guardado en Dropbox. Visor actualizado.';
   }catch(e){status.textContent='Guardado en Dropbox. Publicación pendiente. '+e.message;}
   status.scrollIntoView({block:'center'});
 }
 async function save(elementos){
   const cambiosPDF={...original.cambiosPDF};
   const fecha=new Date().toISOString();
   for(const e of elementos){
    if(!e.id)continue;
    const previo=original.elementos.find(t=>t.id===e.id);
    const anteriores=cambiosPDF[e.id]||[{fecha:previo?.fechaAprobacion||previo?.fecha||(!previo?fecha:''),motivo:'Edición inicial'}];
    cambiosPDF[e.id]=previo&&JSON.stringify(previo)!==JSON.stringify(e)?[...anteriores,{fecha,motivo:'Actualización del contenido'}]:anteriores;
   }
   const nuevoRegistro={...original,elementos,cambiosPDF};
   rev=await guardar(ruta,nuevoRegistro,rev);
   original=nuevoRegistro;datos={...datos,elementos};status.textContent='Grabado en Dropbox.';
 }
 function render(focus){body.replaceChildren();familias.forEach((name,i)=>{const family=String(i+1).padStart(2,'0');if(family==='09'){
    body.append(autoproteccion({cliente:c,ruta,autHer,datos,id,seleccion,persistir,task,permitido,editor,preview,body,volver:()=>render('09'),abierto:focus==='09'}));
    return;
  }
  const items=datos.elementos.filter(x=>x.family===family);const d=el('details');d.open=focus===family;const s=el('summary',name+' — '+items.length+' elementos');s.style.cssText='padding:14px;background:#008b954d;border:1px solid #008b95;border-radius:6px;cursor:pointer';d.style.margin='8px 0';d.append(s,boton('INCORPORAR ELEMENTO',()=>task(()=>catalogo(family))),boton('CREAR ELEMENTO PROPIO',()=>editor(nuevo(family),false)));for(const item of items){const row=el('div');row.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;border-bottom:1px solid #008b9540;padding:5px';const label=el('span',[item.codigo,item.titulo].filter(Boolean).join(' — '));label.style.flex='1';const del=boton('RETIRAR',()=>{if(confirm('¿Retirar este elemento del cliente?'))task(async()=>{await save(datos.elementos.filter(x=>x.id!==item.id));render(family);});});del.style.color='#b00020';row.append(label,boton('MOSTRAR',()=>preview(item,()=>render(family))),boton('EDITAR',()=>editor(structuredClone(item),true)),del);
 if(vinculados.has(item.origen?.id))row.insertBefore(boton('HER-001 · Evaluar',()=>editarEvaluacion(item,id,async copia=>{
   await save(datos.elementos.map(x=>x.id===item.id?copia:x));
   render(family);
 })),del);
 d.append(row);}body.append(d);});}
 function preview(item,backFn){body.replaceChildren(boton('VOLVER',backFn));const p=el('div');body.append(p);vista(p,item);anexar(p,item);}
 async function catalogo(family){const files=(await listar(family)).filter(x=>permitido(x,id));body.replaceChildren(boton('VOLVER',()=>render(family)),el('h3','Elementos disponibles — '+familias[Number(family)-1]));if(!files.length)body.append(el('p','No hay elementos definitivos disponibles.'));for(const f of files){const row=el('div');row.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid #008b9540';const t=el('span',[f.codigo,f.titulo].filter(Boolean).join(' — '));t.style.flex='1';async function source(){const x=await leerElemento(f.path_lower);if(!permitido(x,id)||x.family!==family)throw Error('Elemento no disponible.');return x;}row.append(t,boton('MOSTRAR',()=>task(async()=>preview(await source(),()=>task(()=>catalogo(family))))),boton('INCORPORAR',()=>task(async()=>{const x=await source();const copy={...structuredClone(x),id:crypto.randomUUID(),origen:{id:x.id,codigo:x.codigo,revision:x.revision},family};delete copy.clasificacion;delete copy.evaluaciones;await save([...datos.elementos,copy]);render(family);})));body.append(row);}}
 function editor(doc,existing,plan){body.replaceChildren();const cancel=()=>{if(confirm('¿Salir sin grabar los cambios?'))render(doc.family);};if(plan)body.append(el('h3',plan.nombre));body.append(boton('CANCELAR',cancel));for(const [k,l] of [['codigo','Código'],['titulo','Título'],['revision','Revisión'],['fecha','Fecha'],['responsable','Responsable']]){const label=el('label',l),input=el('input');input.value=doc[k]||'';input.oninput=()=>doc[k]=input.value;label.append(input);body.append(label);}const panel=el('div');body.append(panel);function refresh(){panel.replaceChildren();estructura(panel,doc,refresh);for(const im of panel.querySelectorAll('img')){im.style.maxWidth='50%';im.style.height='auto';}}refresh();body.append(boton('GRABAR',()=>task(async()=>{if(!doc.titulo.trim())throw Error('Introduce un título.');if(resultados(doc).length&&!introduccion(doc))throw Error('Conserva una introducción para HER-001.');if(plan){
   if(doc.herramientas?.includes('HER-001')&&!introduccion(doc))throw Error('Conserva una introducción para HER-001.');
   await plan.grabar(doc);
 }else await save(existing?datos.elementos.map(x=>x.id===doc.id?doc:x):[...datos.elementos,doc]);render(doc.family);})));}
 await task(async()=>{try{const r=await leer(ruta);if(!r.rev||!Array.isArray(r.datos.elementos))throw Error('Maestro de documentación inválido.');datos=r.datos;rev=r.rev;}catch(e){if(!e.ausente)throw e;}
 original=datos;
 propuesta=await opcional(propuestas(ruta),null);
 if(propuesta.datos){
  if(!Array.isArray(propuesta.datos.instalaciones))throw Error('Registro de propuestas inválido.');
  datos={...original,instalaciones:propuesta.datos.instalaciones};
 }
 try{
   const vs=(await catalogoHER()).datos.vinculos;
   vinculados=new Set(vs.map(v=>v.elemento));
   autHer=new Set(vs.filter(v=>v.sistema==='Autoprotección').map(v=>v.elemento));
 }catch(e){status.textContent='No se pudo consultar HER-001. '+e.message;}
 render();});
}
