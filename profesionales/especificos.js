import {el,boton,leer,guardar} from './datos.js?v=16';
import {opcional,publicadas} from '../conformidad66/datos.js?v=75';

const plantilla='09_FORMULARIO_PAU_1.json';
const titulo='Identificación de titulares y emplazamiento';
const otros=['2. Descripción de la actividad y del medio físico','4. Medidas y medios de autoprotección','5. Mantenimiento de instalaciones y equipos','PLANOS'];
const campos=d=>d.apartados.flatMap(a=>a.tablas.flatMap(t=>t.filas.flatMap(f=>f.campos)));
const mismo=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const texto=v=>Array.isArray(v)?v.join(', '):String(v??'').trim();
const estilos=`
#modulo .pau58 .cuadros106{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}
#modulo .pau58 .cuadros106 button{min-height:110px;padding:12px;background:#cc00002b;border-color:#bf2828;color:#9d1010;font-size:20px;white-space:normal}
#modulo .pau58 .cuadros106 button:last-child:nth-child(odd){grid-column:1/-1}
#modulo .pau58 .cuadros106 button:disabled{opacity:1;background:#f6eeee;color:#654747;border-color:#dfbbbb;cursor:default}
#modulo .pau58 .cuadros106 button:hover:not(:disabled){background:#cc000046}
#modulo .pau58 .cuadros106 small{font-size:15px;margin-top:8px}
#modulo .pau58 .f106{margin:12px 0;border:1px solid #9ac8cb;border-radius:8px;overflow:hidden}
#modulo .pau58 .f106 h4{margin:0;padding:10px;background:#daeeee}
#modulo .pau58 .r106{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:8px;padding:5px 12px}
#modulo .pau58 .r106 label{min-width:0;display:flex;flex-direction:column;justify-content:flex-end;gap:4px}
#modulo .pau58 .r106 :is(input:not([type=checkbox]),select){width:100%;border:1px solid #468e94;color:#002060;background:white;min-height:40px}
#modulo .pau58 .op106{display:flex;gap:6px 16px;flex-wrap:wrap}
#modulo .pau58 .op106 label{flex-direction:row;align-items:center}
#modulo .pau58 fieldset{margin:0;min-width:0;border:0;padding:4px 0}
#modulo .pau58 .not106{display:block;border-radius:6px;background:#e8f4fa;color:#164767;padding:10px 12px;margin:10px 0}
#modulo .pau58 .mal106{background:#ffebeb;color:#981429}
#modulo .pau58 .bien106{background:#def6e5;color:#155d36}
#modulo .pau58 .f106 [aria-invalid=true]{outline:2px solid #be2828}
#modulo .pau58 .pie106{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#modulo .pau58 .pie106 button{min-height:42px}
#modulo .pau58 .pie106 .enviar106{color:white;background:#7030a0;border-color:#7030a0}
#modulo .pau58 .pie106 button:disabled{opacity:.55;cursor:default}
#modulo .pau58 .f106 td{padding:9px;white-space:pre-wrap;width:50%}
@media(max-width:570px){#modulo .pau58 .cuadros106,#modulo .pau58 .r106{grid-template-columns:1fr}}
`;
function poner(p,tag,txt,clase){
 const e=el(tag,txt);if(clase)e.className=clase;p.append(e);return e;
}
async function fichero(ambito){
 const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(ambito)));
 return '11_BORRADOR_PAU1_'+Array.from(new Uint8Array(h),v=>v.toString(16).padStart(2,'0')).join('')+'.json';
}
function comprobar(d){
 if(d?.version!==1||d.capitulo!=='1'||!d.revision||!d.apartados?.length)throw Error('Estructura del capítulo 1 no disponible.');
 const ids=new Set();
 for(const c of campos(d)){
  if(!c.id||ids.has(c.id)||!['texto','telefono','numero','fecha','correo','lista','multiple','booleano'].includes(c.tipo))throw Error('Revisa la estructura de Gatera.');
  ids.add(c.id);
 }
 if(!ids.size)throw Error('El capítulo no tiene campos.');
}
function iniciar(d,anteriores,cliente,instalacion){
 const vals=Object.create(null),auto=new Set();
 for(const c of campos(d)){
  const [grupo,k]=c.origen.split('.');
  const fuente=grupo==='instalacion'?instalacion:grupo==='cliente'?cliente:null;
  const valor=fuente&&Object.hasOwn(fuente,k)?fuente[k]:null;
  if(Object.hasOwn(anteriores,c.id))vals[c.id]=anteriores[c.id];
  else if(['string','number'].includes(typeof valor)&&texto(valor)){
   vals[c.id]=String(valor);auto.add(c.id);
  }else vals[c.id]=c.tipo==='multiple'?[]:'';
 }
 return {vals,auto};
}
const marcadores=['N/A','-'];
const sinDato=v=>typeof v==='string'&&/^(?:n\s*\/\s*a|[-–—])$/i.test(v.trim());
function problema(c,v){
 if(sinDato(v))return '';
 if(!texto(v))return c.obligatorio?'Obligatorio':'';
 if(c.tipo==='multiple')return Array.isArray(v)&&v.every(o=>c.opciones.includes(o))?'':'Revisa las opciones.';
 if(Array.isArray(v))return 'El tipo de campo ha cambiado.';
 if(c.tipo==='lista'&&!c.opciones.includes(v)||c.tipo==='booleano'&&!['Sí','No'].includes(v))return 'Selecciona una opción.';
 if(c.tipo==='numero'&&!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(texto(v)))return 'Introduce un número.';
 if(c.tipo==='fecha'&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))return 'Revisa la fecha.';
 if(c.tipo==='correo'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto(v)))return 'Revisa el correo.';
 if(c.tipo==='telefono'&&!/\d/.test(v))return 'Revisa el teléfono.';
 return '';
}
function resumen(d,vals){
 const cs=campos(d),ok=cs.filter(c=>texto(vals[c.id])&&!problema(c,vals[c.id])).length;
 const errores=cs.filter(c=>problema(c,vals[c.id]));
 return {errores,detalle:ok+'/'+cs.length+' campos · '+(errores.length?errores.length+' por completar o revisar':'Listo para revisión')};
}
function documento(d,vals,id){
 const bloque=(tipo,id,titulo,children=[],filas=[])=>({tipo,id,titulo,children,filas,numero:'',texto:'',imagen:'',pie:''});
 const items=d.apartados.map(a=>bloque('apartado',a.id,a.nombre,a.tablas.map(t=>{
  const filas=[[t.nombre,'Datos']];
  for(const f of t.filas)for(const c of f.campos){
   let v=texto(vals[c.id]);if(c.tipo==='fecha'&&v&&!sinDato(v))v=v.split('-').reverse().join('/');
   filas.push([c.nombre,v||'—']);
  }
  return bloque('tabla',t.id,'',[],filas);
 })));
 return {id,family:'09',codigo:'ESP-001',titulo,posicionPlan:'1',formularioPAU:'1',revision:String(d.revision),children:[bloque('capitulo','pau1',titulo,items)]};
}
async function grabarBorrador(nombre,dato,rev){
 let fallo;
 try{await guardar(nombre,dato,rev);}catch(e){fallo=e;}
 let real;
 try{real=await leer(nombre);}catch{throw Error('No se pudo confirmar el borrador en Dropbox. Conserva esta pantalla abierta.');}
 if(!real.rev||!mismo(real.datos,dato)){
  if(fallo&&real.rev===rev)throw fallo;
  throw Error('Hay otra versión del borrador. No se ha confirmado tu guardado. Conserva tus cambios antes de recargar.');
 }
 return real;
}
async function fichaUno({panel,centro,cliente,ruta,volver,enviar},{ambito,nombre,base,guardado,activa,menuVersiones}){
 const d=base.datos;comprobar(d);
 if(!base.rev||guardado.datos&&(!mismo(guardado.datos.ambito,ambito)||!guardado.datos.respuestas))throw Error('Revisa la versión del formulario o la instalación.');
 const anteriores=guardado.datos?.respuestas||{};
 const {vals,auto}=iniciar(d,anteriores,cliente,centro);
 let ultima=structuredClone(vals);
 const propuestas=centro.plan.elementos.filter(x=>x.formularioPAU==='1');
 if(propuestas.length>1)throw Error('Existen dos capítulos 1. Revisa el plan antes de continuar.');
 const enviado=propuestas[0],id=enviado?.id||guardado.datos?.elemento||crypto.randomUUID();
 if(enviado&&!guardado.datos&&!activa)throw Error('Falta el borrador asociado al capítulo enviado. Revisa el registro en Dropbox.');
 let rev=guardado.rev,sucio=false,ocupado=false,vista=false,verErrores=false;
 let situacion=enviado?'Enviado a revisión':'';
 if(enviado){
  try{
   const pub=await leer(publicadas(ruta));
   const x=pub.datos.registros.find(r=>r.instalacion.id===centro.id&&r.instalacion.plan.id===centro.plan.id);
   if(x?.instalacion.plan.elementos.some(y=>mismo(y,enviado)))situacion='Publicado';
  }catch{situacion='Enviado · Publicación sin comprobar';}
 }
 const igual=()=>!!enviado&&mismo(enviado,documento(d,vals,id));
 const avisoSalida=e=>{if(sucio||ocupado){e.preventDefault();e.returnValue='';}};
 const exterior=e=>{
  if(!panel.isConnected){limpiar();return;}
  if(panel.contains(e.target)||!e.target.closest('button,a'))return;
  if(ocupado||sucio&&!confirm('¿Salir sin guardar los cambios del capítulo 1?')){e.preventDefault();e.stopImmediatePropagation();}
  else limpiar();
 };
 function limpiar(){window.removeEventListener('beforeunload',avisoSalida);document.removeEventListener('click',exterior,true);}
 function salir(fn){
  if(ocupado||sucio&&!confirm('¿Descartar los cambios sin guardar?'))return;
  if(sucio){Object.assign(vals,structuredClone(ultima));sucio=false;}
  vista=false;verErrores=false;limpiar();fn();
 }
 function cabecera(){
  panel.replaceChildren(el('style',estilos),el('h4',centro.nombre+' · '+centro.codigo));
 }
 function menu(){
  cabecera();menuVersiones();poner(panel,'strong','Elementos específicos');
  const g=poner(panel,'div','','cuadros106');
  const b=boton('1. '+titulo,abrir);g.append(b);
  poner(b,'small',(igual()?situacion:rev?'Borrador':'Sin iniciar')+' · '+resumen(d,vals).detalle);
  for(const t of otros){
   const b=boton(t,()=>{});b.disabled=true;poner(b,'small',t.startsWith('2.')||t==='PLANOS'?'Cumplimentación pendiente en Profesionales':'Formulario pendiente en Gatera');g.append(b);
  }
  panel.append(boton('Volver al plan',volver));
 }
 function abrir(){
  window.addEventListener('beforeunload',avisoSalida);document.addEventListener('click',exterior,true);
  cabecera();poner(panel,'h3','1. '+titulo);
  panel.append(boton('Volver a específicos',()=>salir(menu)));
  const progreso=poner(panel,'p','','not106'),contenido=poner(panel,'div'),pie=poner(panel,'div','','pie106'),mensaje=poner(panel,'p');
  mensaje.setAttribute('role','status');
  const controles=new Map();
  function aviso(s,clase=''){
   mensaje.className='not106 '+clase;mensaje.textContent=s;mensaje.scrollIntoView({block:'nearest'});
  }
  function actualizar(){
   const r=resumen(d,vals);
   progreso.textContent=(sucio?'Cambios sin guardar':igual()?situacion:rev?'Borrador guardado':'Sin guardar')+' · '+r.detalle;
   if(guardado.datos&&guardado.datos.estructura!==base.rev)progreso.textContent+=' · Estructura actualizada. Revisa los campos.';
   for(const [c,{control,err}] of controles){
    const motivo=verErrores?problema(c,vals[c.id]):'';
    control.setAttribute('aria-invalid',String(!!motivo));err.textContent=motivo;err.hidden=!motivo;
   }
   send.disabled=igual()&&!r.errores.length;
  }
  function cambiar(c,v){
   vals[c.id]=v;auto.delete(c.id);sucio=true;mensaje.textContent='';mensaje.className='';actualizar();
  }
  function entrada(p,c){
   const wrap=poner(p,'div'),nombre=c.nombre+(c.obligatorio?' *':'');
   let control;
   if(c.tipo==='multiple'){
    control=poner(wrap,'fieldset');poner(control,'legend',nombre);
    const ops=poner(control,'div','','op106');
    const checks=[...new Set([...c.opciones,...marcadores])].map(o=>{
     const l=poner(ops,'label'),x=poner(l,'input');x.type='checkbox';x.value=o;
     x.checked=Array.isArray(vals[c.id])?vals[c.id].includes(o):vals[c.id]===o;
     x.onchange=()=>{
      if(x.checked)for(const y of checks)if(x!==y&&(sinDato(o)||sinDato(y.value)))y.checked=false;
      const elegidos=checks.filter(y=>y.checked).map(y=>y.value);
      cambiar(c,sinDato(elegidos[0])?elegidos[0]:elegidos);
     };
     l.append(o);return x;
    });
   }else{
    const l=poner(wrap,'label',nombre);
    if(['lista','booleano'].includes(c.tipo)){
     control=poner(l,'select');poner(control,'option','Selecciona…').value='';
     for(const o of new Set([...(c.tipo==='booleano'?['Sí','No']:c.opciones),...marcadores]))poner(control,'option',o).value=o;
     control.onchange=()=>cambiar(c,control.value);
    }else{
     control=poner(l,'input');control.type='text';
     if(c.tipo==='fecha')control.placeholder='AAAA-MM-DD, N/A o -';
     if(c.tipo==='correo'||c.tipo==='telefono'){control.autocapitalize='none';control.spellcheck=false;}
     control.oninput=()=>cambiar(c,control.value);
    }
    control.value=Array.isArray(vals[c.id])?'':vals[c.id];
   }
   control.setAttribute('aria-required',String(c.obligatorio));
   if(auto.has(c.id))poner(wrap,'small','Precargado · '+(c.origen.startsWith('cliente.')?'Cliente':'Instalación'));
   const err=poner(wrap,'small','','mal106');err.hidden=true;
   controles.set(c,{control,err});
  }
  function pintar(){
   contenido.replaceChildren();controles.clear();preview.textContent=vista?'Seguir editando':'Vista previa';
   if(!vista)poner(contenido,'small','* Obligatorio para enviar a revisión. Usa N/A si no procede o - si no dispones del dato. Puedes guardar un borrador incompleto.');
   const doc=vista?documento(d,vals,id):null;
   d.apartados.forEach((a,i)=>{
    const bloque=poner(contenido,'details');bloque.open=true;
    poner(bloque,'summary','1.'+(i+1)+'. '+a.nombre);
    a.tablas.forEach((t,j)=>{
     const box=poner(bloque,'div','','f106');
     if(vista){
      const tb=poner(box,'table');
      for(const [k,fila] of doc.children[0].children[i].children[j].filas.entries()){
       const tr=poner(tb,'tr');for(const celda of fila)poner(tr,k?'td':'th',celda);
      }
     }else{
      poner(box,'h4',t.nombre);
      for(const fila of t.filas){
       if(fila.campos.some(c=>c.id==='actividad-x'))poner(box,'small','Ubicación del centro en el mapa · UTM X indica la distancia hacia el este e Y hacia el norte, en metros. Añade el huso y el sistema de referencia del mapa.').style.padding='6px 12px';
       const row=poner(box,'div','','r106');for(const c of fila.campos)entrada(row,c);
      }
     }
    });
   });
   actualizar();
  }
  async function ejecutar(envio){
   if(ocupado)return;
   if(envio){
    const r=resumen(d,vals);
    if(r.errores.length){
     vista=false;verErrores=true;pintar();
     const primer=controles.get(r.errores[0]).control;
     const foco=primer.querySelector('input')||primer;foco.focus();foco.scrollIntoView({block:'center'});
     progreso.textContent+=' · Envío pendiente. Revisa los campos marcados.';return;
    }
    if(igual())return;
    if(centro.plan.elementos.some(x=>x.formularioPAU!=='1'&&String(x.posicionPlan)==='1')){
     aviso('Ya existe otro capítulo 1 en esta instalación. Revisa el plan antes de enviar.','mal106');return;
    }
    const noDisponibles=campos(d).filter(c=>c.obligatorio&&sinDato(vals[c.id]));
    if(!confirm('¿Enviar el capítulo 1 de '+centro.nombre+' a revisión técnica?'+(noDisponibles.length?' Hay campos obligatorios con N/A o guion que debe revisar el técnico: '+noDisponibles.map(c=>c.nombre).join(', ')+'.':'')+(enviado?' Se actualizará la propuesta del capítulo.':'')))return;
   }
   ocupado=true;contenido.inert=true;pie.inert=true;
   try{
    aviso('Comprobando la estructura y el borrador en Dropbox…');
    const vigente=activa?(await registroActualPAU()).datos.aprobadas.some(x=>x.id===activa.id&&igualPAU(x,activa)):(await leer(plantilla)).rev===base.rev;
    const dato={ambito,estructura:base.rev,...(activa?{plantillaId:activa.id}:{}),elemento:id,respuestas:{...anteriores,...vals}};
    if(!mismo(guardado.datos,dato)){
     const real=await grabarBorrador(nombre,dato,rev);
     rev=real.rev;guardado.datos=real.datos;
    }else if((await leer(nombre)).rev!==rev)throw Error('Otra persona ha modificado el borrador. Reabre el formulario.');
    ultima=structuredClone(vals);sucio=false;actualizar();
    if(!vigente){aviso('Borrador guardado. Gatera ha cambiado la estructura. Vuelve al plan y abre el formulario para revisarlo antes de enviar.','mal106');return;}
    if(!envio){
     const n=resumen(d,vals).errores.length;
     aviso('✓ Borrador guardado y verificado en Dropbox · '+centro.nombre+(n?' · Pendientes para revisión: '+n:''),'bien106');return;
    }
    aviso('Borrador guardado. Enviando a revisión técnica…');
    const doc=documento(d,vals,id);
    await enviar(doc);
    limpiar();
   }catch(e){aviso((envio?'Envío sin confirmar. ':'Guardado sin confirmar. ')+e.message,'mal106');}
   finally{ocupado=false;contenido.inert=false;pie.inert=false;}
  }
  const save=boton('Guardar borrador',()=>ejecutar(false));
  const preview=boton('Vista previa',()=>{vista=!vista;pintar();progreso.scrollIntoView({block:'start'});});
  const send=boton('Enviar a revisión técnica',()=>ejecutar(true));send.className='enviar106';
  pie.append(save,preview,send);pintar();
 }
 menu();
}

// El catálogo conserva una copia por aprobación. No modifica las propuestas ni la firma de los planes.
const registroPAU='09_PLANTILLAS_APROBADAS_PAU.json';
const fuentesPAU={'1':'09_FORMULARIO_PAU_1.json','2':'09_PLANTILLA_PAU_2.json'};
const igualPAU=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function validarRegistroPAU(d){
 if(d?.version!==1||!d.vigentes||!Array.isArray(d.aprobadas)||!Array.isArray(d.historial))throw Error('Registro de plantillas no reconocido.');
 const ids=new Set();
 for(const x of d.aprobadas){
  if(!x.id||ids.has(x.id)||!x.rev||x.datos?.capitulo!==x.capitulo||!x.datos.apartados?.length||!x.nombre?.trim())throw Error('Revisa el registro de plantillas.');
  ids.add(x.id);
 }
 for(const cap of Object.keys(d.vigentes))if(!d.aprobadas.some(x=>x.capitulo===cap&&x.id===d.vigentes[cap]))throw Error('La plantilla en vigor no se encuentra en el listado.');
 return d;
}
async function registroActualPAU(){
 try{const r=await leer(registroPAU);if(!r.rev)throw Error('No se pudo identificar la revisión.');validarRegistroPAU(r.datos);return r;}
 catch(e){if(!e.ausente)throw e;return {datos:{version:1,aprobadas:[],vigentes:{},historial:[]}};}
}
function versionesPAU(reg,cap,preferida,revAnterior){
 const lista=reg.aprobadas.filter(x=>x.capitulo===cap);
 const previa=lista.find(x=>x.id===preferida)||lista.find(x=>x.rev===revAnterior);
 const version=previa||lista.find(x=>x.id===reg.vigentes[cap]);
 return {lista,version};
}
export async function especificos(ctx){
 const {panel,centro,ruta,volver}=ctx;
 const raiz=[ruta,centro.id,centro.plan.id];
 const archivo=(await fichero([...raiz,'plantillas'])).replace('11_BORRADOR_PAU1_','11_SELECCION_PAU_');
 const ambito=[...raiz,'1'];
 const baseNombre=await fichero(ambito);
 const [{datos:reg},sel,anterior]=await Promise.all([registroActualPAU(),opcional(archivo,null),opcional(baseNombre,null)]);
 if(sel.datos&&!mismo(sel.datos.ambito,raiz))throw Error('La selección pertenece a otra instalación.');
 const elegidas=sel.datos?.elegidas||{};
 const {version,lista}=versionesPAU(reg,'1',elegidas['1'],anterior.datos?.estructura);
 const {version:dos,lista:lista2}=versionesPAU(reg,'2',elegidas['2']);
 const original=anterior.datos?.estructura;
 const usaOriginal=!!original&&!elegidas['1']&&original!==version?.rev;
 const activa=usaOriginal?null:version;
 const nombre=activa&&original&&original!==activa.rev?await fichero([...ambito,activa.id]):baseNombre;
 const guardado=nombre===baseNombre?anterior:await opcional(nombre,null);
 let base=activa?{datos:activa.datos,rev:activa.rev}:null;
 if(!activa&&anterior.datos){
  const legacy=await leer(plantilla);
  if(legacy.rev===original)base=legacy;
 }
 const menuVersiones=()=>{
  const seccion=poner(panel,'div','','f106');
  poner(seccion,'h4','Plantillas aprobadas · '+centro.nombre);
  const aviso=poner(seccion,'p','','not106');aviso.setAttribute('role','status');
  aviso.textContent='La versión en vigor se propone por defecto. La selección guardada se conserva para este plan.';
  for(const [cap,opciones,v] of [['1',lista,activa],['2',lista2,dos]]){
   const fila=poner(seccion,'div','','pie106'),lab=poner(fila,'label','Capítulo '+cap+' · ');
   if(!opciones.length){
    poner(lab,'span',cap==='1'&&base?'Versión anterior del plan · Sin aprobaciones de plantilla':'Sin versiones aprobadas en Gatera');continue;
   }
   const s=poner(lab,'select');s.style.maxWidth='100%';
   if(!v)poner(s,'option','Versión anterior del plan').value='';
   for(const x of opciones)poner(s,'option',x.nombre+' · Rev. '+x.datos.revision+(reg.vigentes[cap]===x.id?' · En vigor':'')).value=x.id;
   s.value=v?.id||'';
   const detalle=poner(seccion,'details');
   function ver(){
    detalle.replaceChildren();
    const x=opciones.find(y=>y.id===s.value);
    detalle.hidden=!x;if(!x)return;
    poner(detalle,'summary','Ver estructura · '+x.datos.apartados.length+' apartados');
    x.datos.apartados.forEach((a,i)=>{
     poner(detalle,'h4',cap+'.'+(i+1)+' · '+a.nombre);
     const ul=poner(detalle,'ul');
     for(const b of a.bloques||a.tablas){
      const cs=b.campos||b.filas.flatMap(f=>f.campos);
      poner(ul,'li',b.nombre+(cs.length?' · '+cs.map(c=>c.nombre).join(' / '):''));
     }
    });
   }
   const aplicar=boton('Usar en este plan',async()=>{
    const v2=opciones.find(x=>x.id===s.value);if(!v2)return;
    panel.inert=true;
    try{
     const actual=await registroActualPAU();
     if(!actual.datos.aprobadas.some(x=>x.id===v2.id&&igualPAU(x,v2)))throw Error('Actualiza las plantillas aprobadas.');
     const dato={ambito:raiz,elegidas:{...elegidas,[cap]:v2.id}};
     await grabarBorrador(archivo,dato,sel.rev);
     await especificos(ctx);
    }catch(e){aviso.textContent=e.message;}finally{panel.inert=false;}
   });
   const nota=poner(fila,'small','');
   s.onchange=()=>{
    ver();aplicar.disabled=!s.value||s.value===elegidas[cap];
    nota.textContent=s.value===elegidas[cap]?'Asignada a este plan':s.value!==v?.id?'Pulsa «Usar en este plan» para cambiar. Se conservará el borrador anterior.':'';
   };
   fila.append(aplicar);s.onchange();
  }
 };
 if(!base){
  panel.replaceChildren(el('style',estilos),el('h4',centro.nombre+' · '+centro.codigo));
  menuVersiones();
  poner(panel,'p','Para abrir el capítulo 1, selecciona una plantilla aprobada en Gatera. Los datos anteriores se conservan.');
  panel.append(boton('Volver al plan',volver));return;
 }
 return fichaUno(ctx,{ambito,nombre,base,guardado,activa,menuVersiones});
}
