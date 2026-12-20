import {el,boton} from './datos.js?v=16';
import {listar,leer} from '../sistemas/documentacion/editor/almacenamiento.js?v=49';
import {nuevo} from '../sistemas/documentacion/editor/datos.js?v=20261207-1919';
import {maestro,disponibles} from '../herramientas/datos.js';
import {selector,tabla,nueva} from '../herramientas/interfaz.js';
import {introduccion,resultados,validar,regla} from '../herramientas/motor.js';

const sistema='Autoprotección',her='HER-001',uid=()=>crypto.randomUUID();
const titulo=x=>[x.codigo,x.titulo].filter(Boolean).join(' — ');
const nombre=x=>[x.codigo,x.nombre,x.direccion].filter(Boolean).join(' · ');
const orden=(a,b)=>titulo(a).localeCompare(titulo(b),'es',{numeric:true});
const evaluacion=x=>resultados(x).find(e=>e.sistema===sistema);
const vinculada=x=>x.herramientas?.includes(her)||!!evaluacion(x);
const estilo=`
#modulo .pau58{color:#002060;text-align:left;overflow-wrap:anywhere;margin:8px 0}
#modulo .pau58 summary{padding:14px;background:#008b954d;border:1px solid #008b95;border-radius:6px;cursor:pointer}
#modulo .pau58 .linea{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border-bottom:1px solid #008b9536;padding:6px 0}
#modulo .pau58 .crece{flex:1 1 270px;min-width:0}
#modulo .pau58 button{font:inherit;margin:0;padding:6px 10px;min-height:34px;background:white;border:1px solid #008b95;color:#00656c}
#modulo .pau58 button:hover,#modulo .pau58 .principal{background:#008b954d}
#modulo .pau58 .quitar{color:#a41425;border-color:#a41425}
#modulo .pau58 :is(select,input,textarea){font:inherit;padding:6px;min-width:0}
#modulo .pau58 input[type=checkbox]{flex:none;width:17px;height:17px;margin:0;accent-color:#008b95}
#modulo .pau58 label{margin:4px 0;cursor:pointer}
#modulo .pau58 small{display:block;color:#365575;margin:3px 0}
#modulo .pau58 table{width:100%;border-collapse:collapse;font:inherit}
#modulo .pau58 :is(th,td){padding:3px;text-align:left;border-bottom:1px solid #bddada}
#modulo .pau58 textarea{width:100%;min-width:115px;min-height:54px}
#modulo .pau58 td select{min-width:52px}
#modulo .pau58 h4{margin:10px 0}
`;
function linea(...n){const l=el('div');l.className='linea';l.append(...n);return l;}
function crece(n){n.className='crece';return n;}
function marca(p,texto){
 const l=el('label'),check=el('input');check.type='checkbox';check.checked=false;
 l.className='linea';l.append(check,crece(el('span',texto)));p.append(l);return check;
}
function accion(t,fn,clase='principal'){const b=boton(t,fn);b.className=clase;return b;}

// Un capítulo es siempre un elemento. Los anexos se incorporan como elementos
// independientes en la misma escritura, sin reemplazar los demás capítulos.
function incorporarEspecificos(docs,doc,anexos=[]){
 if(!doc||Array.isArray(doc)||!/^\d+$/.test(String(doc.formularioPAU))||!Array.isArray(anexos))throw Error('El capítulo no tiene el formato esperado.');
 const grupo=String(doc.formularioPAU),anexo=grupo+'-planos';
 if(anexos.some(x=>!x||Array.isArray(x)||x.formularioPAU!==anexo))throw Error('El anexo no pertenece al capítulo.');
 const elementos=[...docs.filter(x=>x.formularioPAU!==grupo&&x.formularioPAU!==anexo),doc,...anexos];
 if(elementos.some(x=>!x||Array.isArray(x)||typeof x.id!=='string'||!x.id.trim()||!Array.isArray(x.children))||new Set(elementos.map(x=>x.id)).size!==elementos.length)
  throw Error('Hay elementos sin identificar o duplicados. No se han guardado cambios.');
 return elementos;
}

export function autoproteccion({cliente,ruta,autHer,datos,id,seleccion,persistir,task,permitido,editor,preview,body,volver,abierto}){
 const centros=datos.instalaciones??[];
 const d=el('details'),panel=el('div');d.open=abierto;d.className='pau58';
 d.append(el('summary',sistema+' · Planes por instalación'),el('style',estilo),panel);
 if(!Array.isArray(centros)||centros.some(c=>!c.id||!Array.isArray(c.plan?.elementos))){
   panel.append(el('p','Revisa el formato de instalaciones en Dropbox.'));return d;
 }
 const centro=centros.find(x=>x.id===seleccion.id);
 const docs=(centro?.plan.elementos||[]).flatMap(d=>Array.isArray(d)&&d.every(x=>['2','2-planos'].includes(x?.formularioPAU)&&x.id&&Array.isArray(x.children))?d:[d]);
 const generales=docs.filter(x=>!x.formularioPAU);
 const guardado=(texto,fn)=>accion(texto,()=>task(fn));
 async function actualizar(c){
   const instalaciones=centros.some(x=>x.id===c.id)?centros.map(x=>x.id===c.id?c:x):[...centros,c];
   await persistir({...datos,instalaciones});
   if(seleccion.id!==c.id)seleccion.pau='';
   seleccion.id=c.id;volver();
 }
 const guardar=elementos=>actualizar({...centro,plan:{...centro.plan,elementos}});
 const reemplazar=x=>guardar(docs.map(y=>y.id===x.id?x:y));
 function ficha(c){
   const x=c?structuredClone(c):{id:uid(),plan:{id:uid(),elementos:[]}};
   panel.replaceChildren(el('h4',c?'Editar instalación':'Nueva instalación'));
   for(const [k,l] of [['codigo','Código'],['nombre','Nombre de la instalación'],['direccion','Dirección']]){
     const lab=el('label',l),campo=el('input');campo.value=x[k]||'';
     campo.oninput=()=>x[k]=campo.value.trim();lab.append(campo);panel.append(lab);
   }
   const direccion=el('input');direccion.value=x.nombreDireccion||'';direccion.maxLength=100;
   const quien=el('label','Nombre y apellidos de la persona que ejerce la Dirección (opcional)');
   quien.append(direccion);panel.append(quien);
   panel.append(linea(guardado('Guardar instalación',async()=>{
     if(!x.nombre||!x.codigo)throw Error('Indica el código y el nombre de la instalación.');
     if(centros.some(y=>y.id!==x.id&&y.codigo.toUpperCase()===x.codigo.toUpperCase()))throw Error('Ese código ya existe para este cliente.');
     x.nombreDireccion=direccion.value.trim();
     await actualizar(x);
   }),boton('Cancelar',volver)));
 }
 const sel=selector('Selecciona una instalación',centros.map(x=>[x.id,nombre(x)]),seleccion.id,v=>{seleccion.id=v;seleccion.pau='';volver();});
 const barra=linea(crece(sel),boton('+ Nueva instalación',()=>ficha()));
 panel.append(barra,el('small','Área de propuestas. Usuarios solo verá la última revisión aprobada por el técnico de prevención.'));
 if(!centro){panel.append(el('p',centros.length?'Elige la instalación cuyo plan quieres preparar.':'Da de alta la primera instalación para preparar su plan.'));return d;}
 barra.append(boton('Editar instalación',()=>ficha(centro)));
 const alPlan=()=>{seleccion.pau='';volver();};
 if(seleccion.pau!=='generales'){
   const grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:12px;margin:16px 0';
   function acceso(t,detalle,fn){
    const b=boton(t,fn);
    b.style.cssText='min-height:110px;padding:12px;background:#cc00002b;border-color:#bf2828;color:#9d1010;font-size:20px;white-space:normal';
    const nota=el('small',detalle);nota.style.fontSize='15px';b.append(nota);grid.append(b);
   }
   acceso('Elementos generales',generales.length+' elementos · Seleccionar y asignar',()=>{seleccion.pau='generales';volver();});
   acceso('Elementos específicos','Cumplimentar formularios',()=>task(async()=>{
    const aviso=el('p','Consultando la estructura y el borrador de '+centro.nombre+'…');aviso.setAttribute('role','status');panel.append(aviso);
    try{
     const {especificos}=await import('./especificos.js?v=117');
     await especificos({panel,centro:{...centro,plan:{...centro.plan,elementos:docs}},cliente,ruta,contratoPAU:117,volver:alPlan,enviar:async (doc,anexos=[])=>{
       const elementos=incorporarEspecificos(docs,doc,anexos);
       const instalaciones=centros.map(x=>x.id===centro.id?{...x,plan:{...x.plan,elementos}}:x);
       await persistir({...datos,instalaciones},centro);
       alPlan();
     }});
    }catch(e){aviso.textContent='No se pudo abrir el formulario. '+e.message;aviso.style.color='#a41425';}
   }));
   panel.append(grid);return d;
 }
 panel.append(boton('Volver al plan',alPlan));
 const antiguos=datos.elementos.filter(x=>x.family==='09');
 const menu=linea(crece(el('strong','Elementos generales · '+generales.length+' elementos')),
   accion('Asignar elementos',()=>task(catalogo)),boton('Crear elemento propio',()=>editar(nuevo('09'),false)));
 if(antiguos.length)menu.append(boton('Copiar del cliente',()=>escoger(antiguos,true,[])));
 panel.append(menu);
 function editar(doc,existe){
   editor(structuredClone(doc),existe,{nombre:nombre(centro),grabar:x=>existe?reemplazar(x):guardar([...docs,x])});
 }
 function pantalla(t){
   panel.replaceChildren(el('h4',nombre(centro)),linea(crece(el('strong',t)),boton('Volver al plan',volver)));
 }
 async function catalogo(){
   const items=(await listar('09')).filter(x=>permitido(x,id));
   let vs=[];
   try{vs=(await maestro()).datos.vinculos.filter(v=>v.sistema===sistema);}
   catch(e){throw Error('No se pudo leer el catálogo HER-001. '+e.message);}
   if(autHer){autHer.clear();vs.forEach(v=>autHer.add(v.elemento));}
   escoger(items,false,vs);
 }
 function escoger(items,antes,vs){
   pantalla(antes?'Copiar elementos anteriores del cliente':'Elementos definitivos de la Gatera');
   if(antes)panel.append(el('small','Se copiarán los textos y la evaluación de Autoprotección. Revisa su aplicación a esta instalación.'));
   const lista=el('div'),opciones=[];
   for(const x of [...items].sort(orden)){
     const usado=docs.some(y=>antes?y.copiaDe===x.id||x.origen?.id&&y.origen?.id===x.origen.id:y.origen?.id===x.id);
     const tiene=vs.some(v=>v.elemento===x.id);
     const check=marca(lista,titulo(x)+(tiene?' · HER-001 disponible':'')+(usado?' · Ya asignado':''));
     check.disabled=!!usado;
     if(!usado)opciones.push({x,check});
   }
   if(!items.length)panel.append(el('p','No hay elementos disponibles.'));
   if(opciones.length)panel.append(linea(boton('Seleccionar todos',()=>opciones.forEach(o=>o.check.checked=true)),
     boton('Desmarcar',()=>opciones.forEach(o=>o.check.checked=false)),guardado('Asignar al plan',async()=>{
       const lote=[];
       for(const {x,check} of opciones){
         if(!check.checked)continue;
         const src=antes?x:await leer(x.path_lower);
         if(src.id!==x.id||src.family!=='09'||(!antes&&!permitido(src,id)))throw Error('Ha cambiado el catálogo. Vuelve a abrirlo.');
         const copia={...structuredClone(src),id:uid()};
         delete copia.clasificacion;delete copia.herramientas;delete copia.evaluaciones;
         if(antes){
           copia.copiaDe=x.id;
           const ev=evaluacion(src);
           if(ev){copia.evaluaciones=[structuredClone(ev)];copia.herramientas=[her];}
         }else copia.origen={id:src.id,codigo:src.codigo,revision:src.revision};
         if(copia.origen?.id&&lote.some(o=>o.origen?.id===copia.origen.id))throw Error('Elige una sola copia de cada elemento.');
         lote.push(copia);
       }
       if(!lote.length)throw Error('Selecciona al menos un elemento.');
       await guardar([...docs,...lote]);
     })));
   panel.append(lista);
 }
 async function vinculo(x){
   if(!introduccion(x))throw Error('Añade primero una introducción al elemento.');
   const v=(await disponibles(x,id)).find(v=>v.sistema===sistema);
   if(!v)throw Error('La Gatera no tiene una herramienta vinculada a este elemento para Autoprotección.');
   return v;
 }
 async function herramientas(x){
   const v=await vinculo(x);
   pantalla('Herramientas · '+titulo(x));
   panel.append(linea(crece(el('span','HER-001 · Evaluación de riesgos · '+v.filas.length+' riesgos en catálogo · Selección individual y riesgos propios')),
     guardado('Asignar HER-001',async()=>{
       await vinculo(x);
       await reemplazar({...x,herramientas:[...new Set([...(x.herramientas||[]),her])]});
     })));
 }
 async function evaluar(x){
   const v=await vinculo(x),filas=structuredClone(evaluacion(x)?.filas||[]);
   pantalla('HER-001 · '+titulo(x));
   const lista=el('details'),contenido=el('div'),estado=el('strong'),resumen=el('summary');
   const filtro=el('input'),catalogo=el('div'),cuenta=el('small');
   filtro.type='search';filtro.placeholder='Buscar por riesgo o descripción';
   filtro.setAttribute('aria-label',filtro.placeholder);
   catalogo.style.cssText='max-height:34vh;overflow:auto;overscroll-behavior:contain';
   lista.open=!filas.length;
   lista.append(resumen,filtro,cuenta,catalogo);
   const propio=accion('+ Riesgo propio',()=>{
     filas.push(nueva());
     lista.open=false;pintar();
     contenido.querySelector('tbody tr:last-child textarea')?.focus();
   });
   panel.append(el('small',regla),el('p','Añade solo los riesgos aplicables a esta instalación. Puedes crear riesgos propios aunque no elijas ninguno del catálogo.'),
     linea(crece(estado),propio),lista,el('h4','Riesgos de esta instalación'),contenido);
   const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
   const entradas=v.filas.map(f=>{
     const texto=[f.nombre,f.descripcion].filter(Boolean).join(' — ');
     const b=boton('Añadir',()=>{
       if(b.disabled)return;
       filas.push({...structuredClone(f),origen:f.id,id:uid()});
       pintar();
     });
     b.setAttribute('aria-label','Añadir '+f.nombre);
     const row=linea(crece(el('span',texto)),el('small',f.ig&&f.ip?'Ig '+f.ig+' × Ip '+f.ip:'Sin valorar'),b);
     catalogo.append(row);
     return {row,b,f,texto:normalizar(texto)};
   });
   function buscar(){
     const q=normalizar(filtro.value||'');let n=0;
     for(const e of entradas){e.row.hidden=!e.texto.includes(q);if(!e.row.hidden)n++;}
     cuenta.textContent=n?'Resultados · '+n:'Sin coincidencias. Puedes añadir un riesgo propio.';
   }
   filtro.oninput=buscar;buscar();
   function actualizarLista(){
     const ids=new Set(filas.map(f=>f.origen).filter(Boolean));
     for(const {b,f} of entradas){
       b.disabled=ids.has(f.id);
       b.textContent=b.disabled?'Añadido':'Añadir';
       b.setAttribute('aria-label',b.textContent+' · '+f.nombre);
     }
     resumen.textContent='Catálogo HER-001 · '+entradas.length+' riesgos disponibles';
     const propios=filas.filter(f=>!f.origen).length;
     estado.textContent='Del catálogo · '+(filas.length-propios)+'  |  Propios · '+propios;
   }
   function pintar(){
     actualizarLista();contenido.replaceChildren();
     if(!filas.length){contenido.append(el('small','Todavía no has añadido riesgos.'));return;}
     tabla(contenido,filas,actualizarLista);
     // El alta propia está siempre visible junto al contador.
     for(const b of contenido.querySelectorAll(':scope > button'))b.hidden=true;
   }
   pintar();
   panel.append(linea(guardado('Guardar evaluación',async()=>{
     if(filas.length)validar(filas);
     else if(!evaluacion(x))throw Error('Añade un riesgo del catálogo o uno propio.');
     else if(!confirm('¿Dejar esta instalación sin riesgos evaluados en este elemento? HER-001 seguirá asignada.'))return;
     await vinculo(x);
     const evaluaciones=(x.evaluaciones||[]).filter(e=>e.herramienta!==her||e.sistema!==sistema);
     if(filas.length)evaluaciones.push({herramienta:her,elemento:v.elemento,sistema,filas,fecha:new Date().toISOString()});
     await reemplazar({...x,evaluaciones});
   })));

 }
 for(const x of [...generales].sort(orden)){
   const t=crece(el('div'));t.append(el('strong',titulo(x)));
   const row=linea(t,boton('Mostrar',()=>preview(x,volver)),boton('Editar',()=>editar(x,true)));
   if(vinculada(x)){
     const n=evaluacion(x)?.filas.length;
     t.append(el('small',her+' · '+(n?n+' riesgos evaluados':'Pendiente de evaluar')));
     row.append(accion('HER-001 · Evaluar',()=>task(()=>evaluar(x))),accion('Desvincular',()=>{
       if(confirm('¿Retirar HER-001 y su evaluación solo de '+nombre(centro)+'?'))return task(()=>reemplazar({...x,herramientas:(x.herramientas||[]).filter(h=>h!==her),evaluaciones:(x.evaluaciones||[]).filter(e=>e.herramienta!==her||e.sistema!==sistema)}));
     },'quitar'));
   }else if(x.origen?.id&&(!autHer||autHer.has(x.origen.id)))row.append(boton('Asignar herramienta',()=>task(()=>herramientas(x))));
   row.append(accion('Retirar',()=>{
     if(confirm('¿Retirar '+titulo(x)+' y sus evaluaciones solo de '+nombre(centro)+'?'))return task(()=>guardar(docs.filter(y=>y.id!==x.id)));
   },'quitar'));
   panel.append(row);
 }
 return d;
}
