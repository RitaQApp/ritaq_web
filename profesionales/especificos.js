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
async function fichaUno({panel,centro,cliente,ruta,volver,enviar},{ambito,nombre,base,guardado,activa,menuVersiones,botonesDos}){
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
  botonesDos(g,menu);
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
  const send=boton('Guardar definitivo',()=>ejecutar(true));send.className='enviar106';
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
 if(ctx.contratoPAU!==117)throw Error('La página de Profesionales es de una versión anterior. Actualízala antes de guardar.');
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
 function botonesDos(g,regresar){
  for(const t of otros){
   const cap=/^([45])\./.exec(t)?.[1];
   const b=boton(t,async()=>{
    g.inert=true;
    try{if(cap)return await fichaMedios(ctx,cap,t,regresar);await editarDos(ctx,dos,regresar,t==='PLANOS'?'anexo':'edit');}
    catch(e){poner(panel,'p','Error al abrir '+t+'. '+e.message,'not106 mal106');}
    finally{g.inert=false;}
   });
   b.disabled=!cap&&!dos;
   poner(b,'small',cap?'Formulario por instalación':!dos?'Pendiente de aprobación':t==='PLANOS'?'Anexo del capítulo 2':dos.nombre);g.append(b);
  }
 }
 if(!base){
  panel.replaceChildren(el('style',estilos),el('h4',centro.nombre+' · '+centro.codigo));
  menuVersiones();
  botonesDos(poner(panel,'div','','cuadros106'),()=>especificos(ctx));
  poner(panel,'p','Para abrir el capítulo 1, selecciona una plantilla aprobada en Gatera. Los datos anteriores se conservan.');
  panel.append(boton('Volver al plan',volver));return;
 }
 return fichaUno(ctx,{ambito,nombre,base,guardado,activa,menuVersiones,botonesDos});
}

// Capítulo 2. Los recursos se guardan una vez por borrador y se referencian por ID.
const bloques2=d=>d.apartados.flatMap(a=>a.bloques);
const grafico2=b=>b.tipo==='plano'||b.tipo==='imagen';
function inventario2(d,v){
 const mapa=new Map();
 for(const b of bloques2(d))if(b.tipo==='plano')for(const id of v.respuestas[b.id]||[]){
  if(!mapa.has(id))mapa.set(id,'P-'+String(mapa.size+1).padStart(2,'0'));
 }
 return mapa;
}
function validarFicha2(d,v,centro,version){
 if(v?.centro!==centro.id||v.plantillaId!==version.id||!v.respuestas||!v.recursos)throw Error('El centro o la versión no coinciden.');
 const esId=id=>/^[a-z0-9-]{8,70}$/i.test(id),lista=bloques2(d);
 for(const [id,x] of Object.entries(v.respuestas)){
  const b=lista.find(b=>b.id===id);
  if(!b)throw Error('Campo no reconocido en la plantilla.');
  if(grafico2(b)){
   if(!Array.isArray(x)||new Set(x).size!==x.length||x.some(k=>!esId(k)||!Object.hasOwn(v.recursos,k)))throw Error('Revisa los recursos de '+b.nombre);
  }else if(['tabla','ficha'].includes(b.tipo)){
   if(!Array.isArray(x)||x.some(r=>!r||Object.entries(r).some(([k,t])=>!b.campos.some(c=>c.id===k)||typeof t!=='string')))throw Error('Revisa la tabla '+b.nombre);
  }else if(typeof x!=='string')throw Error('Texto no válido.');
 }
 for(const [k,r] of Object.entries(v.recursos)){
  if(!esId(k)||typeof r.titulo!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(r.imagen)||!(r.ancho>0&&r.alto>0))throw Error('Recurso de imagen no válido.');
 }
}

// Construcción de la revisión a partir de una única carga de planos del formulario.
function documentosDos(d,v,centro,version){
 const mapa=inventario2(d,v), anteriores=centro.plan.elementos;
 const B=(tipo,id,attrs={})=>({tipo,id,titulo:'',children:[],filas:[],numero:'',texto:'',imagen:'',pie:'',...attrs});
 const T=(id,texto)=>B('texto',id,{texto});
 const imagen=(k,id,anexo=false)=>B('imagen',id,{imagen:v.recursos[k].imagen,pie:(mapa.has(k)?mapa.get(k)+' · ':'')+v.recursos[k].titulo,esProceso:anexo,tipoImagen:anexo?'plano-anexo':'plano-capitulo'});
 const revision=String(d.revision),titulo2='Descripción de la actividad y del medio físico';
 const apartados=d.apartados.map(a=>{
   const children=[];
   for(const b of a.bloques){
     const x=v.respuestas[b.id],id=b.id;
     if(b.tipo==='fijo'){if(b.contenido)children.push(T(id,b.contenido));continue;}
     if(grafico2(b)){for(const k of x||[])children.push(imagen(k,id+'-'+k));continue;}
     if(['tabla','ficha'].includes(b.tipo)){
       const rows=(x||[]).filter(r=>Object.values(r).some(y=>y.trim()));
       if(!rows.length)continue;
       const cs=b.campos.filter(c=>rows.some(r=>r[c.id]?.trim()));
       const filas=b.tipo==='ficha'?[['Dato','Valor'],...rows.flatMap(r=>cs.map(c=>[c.nombre,r[c.id]||'—']))]:[cs.map(c=>c.nombre),...rows.map(r=>cs.map(c=>r[c.id]||'—'))];
       children.push(T(id+'-titulo',b.nombre),B('tabla',id,{filas}));continue;
     }
     if(x?.trim())children.push(T(id,(id.startsWith('entorno-')?b.nombre+'\n':'')+x));
   }
   return B('apartado',a.id,{titulo:a.nombre,children});
 }).filter(a=>a.children.length);
 if(!apartados.length)throw Error('El capítulo está vacío.');
 const base={family:'09',revision,plantillaId:version.id};
 const cap={...base,id:anteriores.find(x=>x.formularioPAU==='2')?.id||crypto.randomUUID(),codigo:'ESP-002',titulo:titulo2,posicionPlan:'2',formularioPAU:'2',children:[B('capitulo','pau2',{titulo:titulo2,children:apartados})]};
 const planos=[...mapa].map(([k,n],i)=>({...base,id:anteriores.find(x=>x.formularioPAU==='2-planos'&&x.recursoPAU===k)?.id||crypto.randomUUID(),codigo:'ESP-002-'+n,titulo:v.recursos[k].titulo,posicionPlan:'P'+(i+1),formularioPAU:'2-planos',recursoPAU:k,children:[B('capitulo','plano-'+k,{titulo:v.recursos[k].titulo,children:[imagen(k,'plano-img-'+k,true)]})]}));
 return [cap,...planos];
}

async function editarDos(ctx,version,regresar,modo){
 const {panel,centro,ruta}=ctx,d=version.datos;
 const ambito=[ruta,centro.id,centro.plan.id,'2',version.id];
 const archivo=(await fichero(ambito)).replace('11_BORRADOR_PAU1_','11_BORRADOR_PAU2_');
 const inicial=await opcional(archivo,null);
 let rev=inicial.rev,v=inicial.datos||{centro:centro.id,plantillaId:version.id,respuestas:{},recursos:{}};
 if(inicial.datos&&!mismo(v.ambito,ambito))throw Error('Borrador de otra instalación.');
 validarFicha2(d,v,centro,version);
 let dirty=false,busy=false,indice=0;
 const css=estilos+`
 #modulo .pau58 .dos{max-width:100%;min-width:0;color:#002060}
 #modulo .pau58 .dos .caja{padding:10px;border:1px solid #a9cbce;border-radius:8px;margin:9px 0}
 #modulo .pau58 .dos h3{margin:18px 0 8px}
 #modulo .pau58 .dos textarea{display:block;width:100%;min-height:84px;font:inherit;resize:vertical;border:1px solid #629da1;border-radius:5px}
 #modulo .pau58 .dos td textarea{min-width:105px;min-height:60px}
 #modulo .pau58 .dos :is(input,select){max-width:100%;font:inherit}
 #modulo .pau58 .dos .lectura{white-space:pre-wrap;line-height:1.42;text-align:justify}
 #modulo .pau58 .dos figure{margin:14px auto;text-align:center;max-width:100%;break-inside:avoid}
 #modulo .pau58 .dos figure img{display:block;width:100%;height:auto;object-fit:contain}
 #modulo .pau58 .dos figure.hoja{background:white;padding:2%;box-shadow:0 2px 9px #00206033;display:flex;flex-direction:column;justify-content:center;break-before:page}
 #modulo .pau58 .dos .hoja img{min-height:0;flex:1}
 #modulo .pau58 .dos figcaption{padding:6px;color:#00595f}
 #modulo .pau58 .dos td,#modulo .pau58 .dos th{border:1px solid #94b9c1;padding:6px;white-space:pre-wrap}
 #modulo .pau58 .dos th{background:#dceeee}
 #modulo .pau58 .dos .nav2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:5px;margin:10px 0}
 #modulo .pau58 .dos .sel2{background:#006b72;color:white}
 `;
 panel.replaceChildren(el('style',css));const root=poner(panel,'div','','dos');
 const add=poner,bar=p=>add(p,'div','','pie106');
 const avisoSalida=e=>{if(dirty||busy){e.preventDefault();e.returnValue='';}};
 const exterior=e=>{
  if(!panel.isConnected){limpiar();return;}
  if(panel.contains(e.target)||!e.target.closest('button,a,select'))return;
  if(busy||dirty&&!confirm('¿Salir sin guardar el capítulo 2?')){e.preventDefault();e.stopImmediatePropagation();}else limpiar();
 };
 function limpiar(){window.removeEventListener('beforeunload',avisoSalida);document.removeEventListener('click',exterior,true);}
 let estado;
 function mensaje(t,err=false){estado.textContent=t;estado.className='not106 '+(err?'mal106':'');}
 function marcar(){dirty=true;mensaje('Cambios sin guardar');}
 function btn(p,t,fn,c=''){
  const b=boton(t,async()=>{
   if(busy)return;
   try{await fn();}catch(e){mensaje(e.message,true);estado.scrollIntoView({block:'center'});}
  });b.className=c;p.append(b);return b;
 }
 function cambiar(fn){fn();marcar();pintar();}
 function area(p,s,set,n){
  const z=add(p,'textarea');z.value=s||'';z.setAttribute('aria-label',n);z.rows=Math.min(18,Math.max(3,Math.ceil(z.value.length/95)));
  z.oninput=()=>{set(z.value);marcar();};
 }
 async function guardar2(){
  if(!dirty&&rev){if((await leer(archivo)).rev!==rev)throw Error('Otra persona ha modificado el borrador. Vuelve a abrir el formulario.');mensaje('Borrador ya guardado');return;}
  busy=root.inert=true;mensaje('Guardando en Dropbox…');
  try{
   const actual=await registroActualPAU();
   if(!actual.datos.aprobadas.some(x=>mismo(x,version)))throw Error('Plantilla no disponible. Conserva el formulario abierto.');
   const links=new Set(bloques2(d).filter(grafico2).flatMap(b=>v.respuestas[b.id]||[]));
   const recursos=Object.fromEntries(Object.entries(v.recursos).filter(([id])=>links.has(id)));
   const dato={ambito,centro:centro.id,plantillaId:version.id,revision:d.revision,fuente:String(v.fuente||''),respuestas:v.respuestas,recursos};
   validarFicha2(d,dato,centro,version);
   const real=await grabarBorrador(archivo,dato,rev);
   rev=real.rev;dirty=false;pintar();mensaje('Borrador del capítulo 2 y anexo de planos guardado y verificado en Dropbox · '+centro.nombre);estado.scrollIntoView({block:'nearest'});
  }finally{busy=root.inert=false;}
 }
 async function enviar2(){
  await guardar2();
  busy=root.inert=true;mensaje('Incorporando el capítulo 2 y sus planos al plan de la instalación…');
  try{
   const actual=await registroActualPAU();
   if(!actual.datos.aprobadas.some(x=>mismo(x,version)))throw Error('La plantilla ha cambiado. Vuelve a abrir el formulario.');
   const doc=documentosDos(d,v,centro,version);
   const conflicto=centro.plan.elementos.some(x=>!['2','2-planos'].includes(x.formularioPAU)&&(x.posicionPlan==='2'||doc.slice(1).some(y=>y.posicionPlan===x.posicionPlan)));
   if(conflicto)throw Error('Ya existe contenido en las posiciones del capítulo 2 o de los planos. Revisa el plan antes de enviar.');
   await ctx.enviar(doc[0],doc.slice(1));limpiar();
  }finally{busy=root.inert=false;}
 }
 function fig(p,k,mapa,hoja=false){
  const r=v.recursos[k],f=add(p,'figure','',hoja?'hoja':'');
  if(hoja)f.style.aspectRatio=r.ancho>r.alto?'297/210':'210/297';
  f.style.width=hoja?'100%':(d.anexo?.capitulo?.anchoPorcentaje||65)+'%';
  const im=add(f,'img');im.alt=r.titulo;im.src=r.imagen;
  add(f,'figcaption',(mapa.has(k)?mapa.get(k)+' · ':'')+r.titulo);
 }
 function recurso(p,b,ids,mapa){
  for(const k of ids){
   const r=v.recursos[k];fig(p,k,mapa);
   const l=add(p,'label',b.tipo==='plano'?'Título del plano':'Pie de imagen'),inp=add(l,'input');inp.value=r.titulo;
   inp.oninput=()=>{r.titulo=inp.value;marcar();};
   btn(p,'Retirar de este apartado',()=>cambiar(()=>ids.splice(ids.indexOf(k),1)));
  }
  if(b.tipo==='plano'&&[...mapa.keys()].some(id=>!ids.includes(id))){
   const sel=add(p,'select');sel.add(new Option('Reutilizar un plano…',''));
   for(const [id,n] of mapa)if(!ids.includes(id))sel.add(new Option(n+' · '+v.recursos[id].titulo,id));
   sel.onchange=()=>{if(sel.value)cambiar(()=>ids.push(sel.value));};
  }
  const input=add(p,'input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.setAttribute('aria-label',b.nombre);
  input.onchange=async()=>{
   const f=input.files[0];if(!f||busy)return;
   busy=root.inert=true;
   try{
    if(f.size>30000000)throw Error('La imagen supera 30 MB.');
    const im=await createImageBitmap(f),cv=document.createElement('canvas'),s=Math.min(1,2400/Math.max(im.width,im.height));
    cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);
    const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0,cv.width,cv.height);im.close();
    const id=crypto.randomUUID();v.recursos[id]={titulo:f.name.replace(/\.[^.]+$/,''),imagen:cv.toDataURL('image/jpeg',.91),ancho:cv.width,alto:cv.height};
    cambiar(()=>ids.push(id));
   }catch(e){mensaje('No se pudo leer la imagen. '+e.message,true);}finally{busy=root.inert=false;}
  };
 }
 function tabla(p,b,rows,edit){
  const cs=b.campos.filter(c=>edit||rows.some(r=>r[c.id]?.trim()));
  const caja=add(p,'div');caja.style.overflowX='auto';const t=add(caja,'table');
  if(b.tipo==='tabla'){
   const h=add(t,'tr');for(const c of cs)add(h,'th',c.nombre);
  }
  for(const [i,r] of rows.entries()){
   const tr=b.tipo==='tabla'?add(t,'tr'):null;
   for(const c of cs){
    const row=tr||add(t,'tr');if(!tr)add(row,'th',c.nombre);
    const td=add(row,'td');
    if(edit)area(td,r[c.id],z=>r[c.id]=z,c.nombre+' '+(i+1));else td.textContent=r[c.id]||'—';
   }
   if(edit&&tr)btn(add(tr,'td'),'Quitar fila',()=>{if(confirm('¿Quitar esta fila?'))cambiar(()=>rows.splice(i,1));});
  }
  if(edit&&(b.tipo==='tabla'||b.repetible))btn(p,'+ Fila',()=>cambiar(()=>rows.push({})));
 }
 function bloque(p,b,mapa,edit){
  const r=v.respuestas,k=b.id;
  if(!edit&&b.tipo!=='fijo'&&!(Array.isArray(r[k])?r[k].some(x=>typeof x==='string'||Object.values(x).some(y=>y.trim())):r[k]?.trim()))return;
  const box=add(p,'div','',edit?'caja':'');
  if(edit||['tabla','ficha'].includes(b.tipo)||k.startsWith('entorno-'))add(box,'h4',b.nombre);
  if(edit)add(box,'small',({comun:'Común',opcional:'Opcional',condicional:'Si procede'})[b.modo]);
  if(grafico2(b)){
   if(edit)recurso(box,b,r[k]??=[],mapa);else for(const id of r[k])fig(box,id,mapa);
  }else if(['tabla','ficha'].includes(b.tipo)){
   if(edit&&!r[k])r[k]=b.tipo==='tabla'?[]:[Object.fromEntries(b.campos.filter(c=>c.origen?.startsWith('instalacion.')).map(c=>[c.id,centro[c.origen.split('.')[1]]||'']))];
   tabla(box,b,r[k],edit);
  }else if(b.tipo==='fijo')add(box,'p',b.contenido,'lectura');
  else if(edit)area(box,r[k],x=>r[k]=x,b.nombre);
  else add(box,'p',r[k],'lectura');
 }
 function importar(){
  const det=add(root,'details');add(det,'summary','Importar datos del capítulo 2');
  const z=add(det,'textarea');z.setAttribute('aria-label','Datos de importación de la instalación');z.placeholder='Datos de RitaQ en formato JSON';z.spellcheck=false;
  btn(det,'Cargar en el formulario',async()=>{
   const x=JSON.parse(z.value);validarFicha2(d,x,centro,version);
   if((dirty||rev)&&!confirm('¿Sustituir el contenido del editor por los datos importados?'))return;
   for(const r of Object.values(x.recursos)){const im=new Image();im.src=r.imagen;await im.decode();if(im.naturalWidth!==r.ancho||im.naturalHeight!==r.alto)throw Error('Revisa las dimensiones de la imagen.');}
   v=x;modo='vista';marcar();pintar();
  });
 }
 function pintar(){
  root.replaceChildren();
  add(root,'h3',centro.nombre+' · '+otros[0]);
  add(root,'small',version.nombre+(v.fuente?' · '+v.fuente:''));
  const mapa=inventario2(d,v);
  estado=add(root,'p');estado.setAttribute('role','status');
  mensaje((dirty?'Cambios sin guardar':rev?'Borrador guardado':'Sin iniciar')+' · '+mapa.size+' planos');
  const f=bar(root);
  btn(f,'Volver a específicos',()=>{if(!dirty||confirm('¿Salir sin guardar?')){limpiar();regresar();}});
  for(const [k,n] of [['edit','Cumplimentar'],['vista','Vista previa del capítulo'],['anexo','PLANOS']])btn(f,n,()=>{modo=k;pintar();},modo===k?'sel2':'');
  btn(f,'Guardar borrador',guardar2);
  btn(f,'Guardar definitivo',enviar2,'enviar106');
  if(modo==='edit'){
   const nav=add(root,'div','','nav2');
   d.apartados.forEach((a,i)=>btn(nav,'2.'+(i+1)+' · '+a.nombre,()=>{indice=i;pintar();},i===indice?'sel2':''));
   for(const b of d.apartados[indice].bloques)bloque(root,b,mapa,true);
   const pie=bar(root);btn(pie,'Guardar borrador',guardar2);btn(pie,'Guardar definitivo',enviar2,'enviar106');importar();
  }else if(modo==='anexo'){
   add(root,'h3','Anexo de planos');
   if(!mapa.size)add(root,'p','Añade los planos desde el capítulo 2.');
   for(const id of mapa.keys())fig(root,id,mapa,true);
  }else{
   d.apartados.forEach((a,i)=>{
    const parte=add(root,'div');add(parte,'h3','2.'+(i+1)+'. '+a.nombre);
    for(const b of a.bloques)bloque(parte,b,mapa,false);
    if(parte.childElementCount===1)parte.remove();
   });
  }
 }
 pintar();window.addEventListener('beforeunload',avisoSalida);document.addEventListener('click',exterior,true);
}

const seccionesPAU={
 '4':['Medios materiales de protección contra incendios','Detección, alarma y comunicaciones','Alumbrado, señalización y ayudas a la evacuación','Medios humanos y organización de emergencias'],
 '5':['Mantenimiento preventivo de las instalaciones de riesgo','Mantenimiento de las instalaciones de protección','Inspecciones de seguridad y registro de actuaciones']
};
async function fichaMedios(ctx,cap,t,volver){
 const {panel,centro,ruta}=ctx, titulo=t.slice(3), campos=seccionesPAU[cap];
 const ambito=[ruta,centro.id,centro.plan.id,cap];
 const archivo=(await fichero(ambito)).replace('PAU1_', 'PAU'+cap+'_');
 const anterior=await opcional(archivo,null);
 const previos=centro.plan.elementos.filter(x=>String(x.formularioPAU)===cap);
 const previo=previos[0], dato=anterior.datos;
 if(previos.length>1||dato&&(!mismo(dato.ambito,ambito)||dato.version!==1||!Array.isArray(dato.textos)||dato.textos.length!==campos.length||dato.textos.some(x=>typeof x!=='string')))throw Error('Revisa la versión y la instalación del borrador.');
 if(previo&&previo.plantillaId!=='medios-'+cap+'-1')throw Error('El capítulo existente usa otra estructura.');
 let rev=anterior.rev, sucio=false;
 const id=previo?.id||dato?.id||crypto.randomUUID();
 const root=el('section'), estado=el('p');
 const aviso=e=>{if(sucio){e.preventDefault();e.returnValue='';}};
 const cerrar=()=>window.removeEventListener('beforeunload',aviso);
 const atras=boton('Volver a específicos',()=>{if(!sucio||confirm('¿Salir sin guardar los cambios?')){cerrar();volver();}});
 root.append(atras);poner(root,'h3',t);poner(root,'strong',centro.nombre);
 poner(root,'p','Indica los datos de esta instalación. Si un apartado no procede, explica el motivo. El borrador admite apartados incompletos.');
 const entradas=campos.map((nombre,i)=>{
   const label=poner(root,'label','');label.style.display='block';
   poner(label,'h4',cap+'.'+(i+1)+' '+nombre);
   const area=poner(label,'textarea','');area.rows=5;area.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;padding:10px';
   area.value=dato?.textos[i]??previo?.children?.[0]?.children?.[i]?.children?.[0]?.texto??'';
   area.oninput=()=>{sucio=true;estado.textContent='Cambios sin guardar';};return area;
 });
 async function guardarFicha(enviar){
  if(root.inert)return;
  const textos=entradas.map(e=>e.value.trim());
  if(enviar&&textos.includes('')){estado.textContent='Completa los apartados antes de enviar.';entradas[textos.indexOf('')].focus();return;}
  root.inert=true;estado.textContent='Guardando…';
  try{
   const real=await grabarBorrador(archivo,{version:1,ambito,id,textos},rev);
   rev=real.rev;sucio=false;estado.textContent='Borrador guardado y verificado en Dropbox · '+centro.nombre;
   if(!enviar)return;
   if(centro.plan.elementos.some(x=>x!==previo&&String(x.posicionPlan)===cap))throw Error('Ya hay otro elemento en esta posición. Se conserva el borrador.');
   const bloque=(tipo,id,titulo,children=[],texto='')=>({tipo,id,titulo,children,texto,filas:[],numero:'',imagen:'',pie:''});
   const apartados=campos.map((n,i)=>bloque('apartado',id+'-a'+i,n,[bloque('texto',id+'-t'+i,'',[],textos[i])]));
   const doc={family:'09',revision:'1',plantillaId:'medios-'+cap+'-1',id,codigo:'ESP-00'+cap,titulo,posicionPlan:cap,formularioPAU:cap,children:[bloque('capitulo','pau'+cap,titulo,apartados)]};
   estado.textContent='Incorporando al plan para revisión…';await ctx.enviar(doc);cerrar();
  }catch(e){estado.textContent='No se ha completado la operación. '+e.message;}
  finally{root.inert=false;}
 }
 estado.setAttribute('role','status');
 root.append(boton('Guardar borrador',()=>guardarFicha(false)),boton('Guardar definitivo',()=>guardarFicha(true)),estado);
 panel.replaceChildren(root);window.addEventListener('beforeunload',aviso);
}
