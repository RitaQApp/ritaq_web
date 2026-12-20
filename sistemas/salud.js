import {montar} from './documentacion/editor/inicio.js?v=73';

export function iniciarSalud(){
 const id = key => document.getElementById(key);
 id('modulosSistemas').insertAdjacentHTML('beforeend', `
 <section hidden id="menuSalud">
   <h2>Salud Laboral y Emergencias</h2>
   <div class="tilesSalud">
     <button type="button" id="abrirPAU">Autoprotección</button>
     <button type="button" data-apartado>Simulacros de Evacuación</button>
     <button type="button" data-apartado>Resúmenes de Simulacros</button>
     <button type="button" data-apartado>Formación del Personal</button>
     <button type="button" data-apartado>Circulares</button>
     <button type="button" id="incidenciasSalud">Incidencias</button>
   </div>
   <button id="volverSalud" type="button">Volver</button>
 </section>
 <section hidden id="apartadoSalud">
   <h2 tabindex="-1" id="tituloApartadoSalud"></h2>
   <p>Este apartado todavía no tiene contenido.</p>
   <button id="volverApartadoSalud" type="button">Volver</button>
 </section>
 <section hidden id="menuIncidencias">
   <h2 tabindex="-1" id="tituloIncidencias">Incidencias y Evaluación del Desempeño</h2>
   <p>Este apartado común todavía no tiene contenido.</p>
   <button id="volverIncidencias" type="button">Volver</button>
 </section>
 <section hidden id="tipoPAU">
   <h2>Autoprotección</h2>
   <div class="tilesSalud">
     <button type="button" id="generalesPAU">Elementos generales</button>
     <button type="button" id="especificosPAU">Elementos específicos</button>
   </div>
   <button id="volverTipoPAU" type="button">Volver</button>
 </section>
 <section hidden id="menuEspecificosPAU">
   <h2 tabindex="-1" id="tituloEspecificosPAU">Autoprotección · Elementos específicos</h2>
   <div class="tilesSalud">
     <button type="button" id="capitulo1PAU">1. Identificación de titulares y emplazamiento</button>
     <button type="button" id="capitulo2PAU">2. Descripción de la actividad y del medio físico</button>
     <button type="button" id="capitulo4PAU">4. Medidas y medios de autoprotección</button>
     <button type="button" id="capitulo5PAU">5. Mantenimiento de instalaciones y equipos</button>
     <button type="button" id="planosPAU">PLANOS</button>
   </div>
   <button id="volverEspecificosPAU" type="button">Volver</button>
 </section>
 <section hidden id="disenarCapitulo1">
   <h2 tabindex="-1" id="tituloFormulario1">1. Identificación de titulares y emplazamiento</h2>
   <div id="formularioPAU1"></div>
   <button id="volverFormulario1" type="button">Volver</button>
 </section>
 <section hidden id="disenarCapitulo2">
   <h2 tabindex="-1" id="tituloFormulario2">2. Descripción de la actividad y del medio físico</h2>
   <div id="pau2"></div>
   <button id="volverFormulario2" type="button">Volver</button>
 </section>
 <section hidden id="detalleEspecificoPAU">
   <h2 tabindex="-1" id="tituloDetallePAU"></h2>
   <p>Este apartado todavía no tiene contenido.</p>
   <button id="volverDetallePAU" type="button">Volver</button>
 </section>
 <section hidden id="menuPAU">
   <h2 tabindex="-1" id="tituloPAU">Autoprotección</h2>
   <div class="contenidoDoc" data-familia="09"></div>
   <button id="volverPAU" type="button">Volver</button>
 </section>
 <style>
 .tilesSalud{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .tilesSalud button{width:100%;min-height:115px;height:auto;padding:10px;overflow-wrap:anywhere;margin:0;font-size:21px;color:#b50000;background:rgba(204,0,0,.30);border:1px solid #cc0000;cursor:pointer}
 .tilesSalud button:hover,.tilesSalud button:focus-visible{background:rgba(204,0,0,.38)}
 #planosPAU{grid-column:1 / -1}
 #incidenciasSalud{color:var(--azul);border-color:var(--azul);background:rgba(0,32,96,.30)}
 #incidenciasSalud:hover,#incidenciasSalud:focus-visible{background:rgba(0,32,96,.38)}
 @media(max-width:540px){.tilesSalud{grid-template-columns:1fr}.tilesSalud button{min-height:75px;font-size:19px}}
 #menuPAU .contenidoDoc{min-width:0;overflow-x:auto;text-align:left}
 #menuPAU .rd-bar,#menuPAU .rd-tabs{flex-wrap:wrap}
 #menuPAU .rd-bar button,#menuPAU .rd-tabs button{height:auto;min-height:42px;white-space:normal}
 #menuPAU .pau-list button{display:block;width:100%;margin:0;border:0;border-bottom:1px solid #b9d8da;border-radius:0;text-align:left;color:#002060;overflow-wrap:anywhere}
 #menuPAU .pau-list button:hover,#menuPAU .pau-list button:focus-visible{background:#e5f4f4}
 #menuPAU .rd-bar button:first-child{background:rgba(0,139,149,.17)}
 @media(max-width:540px){#menuPAU .rd-tabs{grid-template-columns:1fr}}
 </style>`);
 function link(button,from,to,target){
   id(button).onclick=()=>{
     if(to==='menuPAU'&&!mounted){
       montar(id('menuPAU'));
       mounted=true;
     }
     id(from).hidden=true;
     id(to).hidden=false;
     id(target).focus();
   };
 }
 function abrirApartado(origen,boton,seccion,titulo,volver){
   origen.hidden=true;
   seccion.hidden=false;
   titulo.focus();
   volver.onclick=()=>{
     seccion.hidden=true;
     origen.hidden=false;
     boton.focus();
   };
 }
 let reabrirFormulario;
 id('capitulo1PAU').onclick=async()=>{
   const panel=id('formularioPAU1'),volver=id('volverFormulario1');
   abrirApartado(id('menuEspecificosPAU'),id('capitulo1PAU'),id('disenarCapitulo1'),id('tituloFormulario1'),volver);
   if(reabrirFormulario)return reabrirFormulario();
   panel.textContent='Abriendo el diseñador…';volver.disabled=true;
   try{
     const {iniciarFormulario}=await import('./pau-formulario.js?v=104');
     panel.replaceChildren();volver.disabled=false;
     reabrirFormulario=iniciarFormulario(panel,volver);
   }catch(e){panel.textContent='No se pudo abrir el diseñador. '+e.message;volver.disabled=false;}
 };
 id('capitulo2PAU').onclick=async()=>{
   const p=id('pau2'),v=id('volverFormulario2');
   abrirApartado(id('menuEspecificosPAU'),id('capitulo2PAU'),id('disenarCapitulo2'),id('tituloFormulario2'),v);
   p.textContent='Abriendo el editor…';v.disabled=true;
   try{await abrirCapituloDos(p,v);}
   catch(e){p.textContent='No se pudo cargar el capítulo 2. '+e.message;}
   finally{v.disabled=false;}
 };
 for(const key of ['capitulo4PAU','capitulo5PAU','planosPAU']){
   const boton=id(key);
   boton.onclick=()=>{
     id('tituloDetallePAU').textContent=boton.textContent;
     abrirApartado(id('menuEspecificosPAU'),boton,id('detalleEspecificoPAU'),id('tituloDetallePAU'),id('volverDetallePAU'));
   };
 }
 const salud=id('menuSalud');
 for(const boton of salud.querySelectorAll('[data-apartado]')){
   boton.onclick=()=>{
     id('tituloApartadoSalud').textContent=boton.textContent;
     abrirApartado(salud,boton,id('apartadoSalud'),id('tituloApartadoSalud'),id('volverApartadoSalud'));
   };
 }
 const sistemas=id('menuSistemas');
 const comun=[...sistemas.querySelectorAll('.sistemasComunes button')].find(b=>b.textContent.includes('Incidencias'));
 function conectarIncidencias(origen,boton){
   boton.removeAttribute('aria-disabled');
   boton.style.cursor='pointer';
   boton.onclick=()=>abrirApartado(origen,boton,id('menuIncidencias'),id('tituloIncidencias'),id('volverIncidencias'));
 }
 if(comun)conectarIncidencias(sistemas,comun);
 conectarIncidencias(salud,id('incidenciasSalud'));
 let mounted=false;
 link('abrirSalud','menuSistemas','menuSalud','abrirPAU');
 link('volverSalud','menuSalud','menuSistemas','abrirSalud');
 link('abrirPAU','menuSalud','tipoPAU','generalesPAU');
 link('volverTipoPAU','tipoPAU','menuSalud','abrirPAU');
 link('generalesPAU','tipoPAU','menuPAU','tituloPAU');
 link('volverPAU','menuPAU','tipoPAU','generalesPAU');
 link('especificosPAU','tipoPAU','menuEspecificosPAU','tituloEspecificosPAU');
 link('volverEspecificosPAU','menuEspecificosPAU','tipoPAU','especificosPAU');
}

import {leer,guardar} from '../profesionales/datos.js?v=16';
async function abrirCapituloDos(panel2,volver2){
// Lectura local de un intervalo de Word. No se ejecutan macros ni vínculos externos.
const nombre=n=>n.localName;
const todos=(n,t)=>Array.from(n.getElementsByTagNameNS('*',t));
const attr=(n,k)=>Array.from(n?.attributes||[]).find(a=>a.localName===k)?.value;
const dec=new TextDecoder();
function paquete(buffer){
 const v=new DataView(buffer),u=i=>v.getUint16(i,true),l=i=>v.getUint32(i,true);
 let i=v.byteLength-22;
 while(i>=0&&l(i)!==0x06054b50)i--;
 if(i<0||u(i+10)>12000)throw Error('Elige un DOCX válido.');
 let p=l(i+16),total=0;
 const entradas=new Map();
 for(let j=0;j<u(i+10);j++){
  if(l(p)!==0x02014b50)throw Error('Índice de Word incorrecto.');
  const ruta=dec.decode(new Uint8Array(buffer,p+46,u(p+28)));
  entradas.set(ruta,{offset:l(p+42),method:u(p+10),len:l(p+20),size:l(p+24)});
  p+=46+u(p+28)+u(p+30)+u(p+32);
 }
 return async ruta=>{
  const e=entradas.get(ruta);
  if(!e||![0,8].includes(e.method)||e.size>45000000||(total+=e.size)>180000000)throw Error('Recurso de Word no disponible o demasiado grande: '+ruta);
  const a=e.offset+30+u(e.offset+26)+u(e.offset+28);
  const blob=new Blob([new Uint8Array(buffer,a,e.len)]);
  if(!e.method)return blob;
  const reader=blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks=[];let size=0;
  while(true){
   const {done,value}=await reader.read();if(done)break;
   if((size+=value.length)>e.size){await reader.cancel();throw Error('Tamaño de Word incorrecto.');}
   chunks.push(value);
  }
  return new Blob(chunks);
 };
}
async function foto(blob){
 if(blob.size>30000000)throw Error('Imagen demasiado grande.');
 const im=await createImageBitmap(blob),k=Math.min(1,1800/Math.max(im.width,im.height));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(k*im.width));c.height=Math.max(1,Math.round(k*im.height));
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);im.close();
 return c.toDataURL('image/jpeg',.9);
}
async function origen(ruta){
 if(!/^\/[^\\\n]+\.docx$/i.test(ruta)||ruta.includes('..'))throw Error('Indica la ruta completa del Word en Dropbox.');
 const arg=JSON.stringify({path:ruta}).replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+await window.obtenerDropboxAccessToken(),'Dropbox-API-Arg':arg}});
 if(!r.ok)throw Error('Dropbox no ha podido abrir el Word ('+r.status+'). Comprueba la ruta.');
 return word(await r.arrayBuffer());
}
async function word(buffer){
 if(buffer.byteLength>90000000)throw Error('El Word supera 90 MB.');
 const leer=paquete(buffer);
 async function xml(path){
  const doc=new DOMParser().parseFromString(await (await leer(path)).text(),'application/xml');
  if(todos(doc,'parsererror').length)throw Error('Error XML de Word.');
  return doc;
 }
 const doc=await xml('word/document.xml'),rels=await xml('word/_rels/document.xml.rels');
 const rutas=new Map(todos(rels,'Relationship').filter(x=>!attr(x,'TargetMode')).map(x=>[attr(x,'Id'),attr(x,'Target')]));
 const partes=[];
 function lineas(n){
  const a=[];
  function rec(e){
   const t=nombre(e);
   if(['del','moveFrom','instrText','pPr','rPr'].includes(t))return;
   if(t==='AlternateContent'){if(e.firstElementChild)rec(e.firstElementChild);return;}
   if(t==='t'&&e.prefix!=='a')a.push(e.textContent);
   else if(t==='tab')a.push('\t');
   else if(t==='br'||t==='cr')a.push('\n');
   else if(['blip','imagedata'].includes(t))a.push({ref:attr(e,'embed')||attr(e,'id')});
   else for(const child of e.children)rec(child);
  }
  rec(n);return a;
 }
 function extraer(n){
  if(nombre(n)==='tbl'){
   const filas=[],imagenes=[],uniones=[];
   for(const tr of Array.from(n.children).filter(x=>nombre(x)==='tr')){
    const fila=[],span=[];
    for(const tc of Array.from(tr.children).filter(x=>nombre(x)==='tc')){
     const ps=todos(tc,'p').map(p=>lineas(p));
     fila.push(ps.map(z=>z.filter(x=>typeof x==='string').join('').trim()).join('\n').trim());
     const v=todos(tc,'vMerge')[0];
     span.push({ancho:Number(attr(todos(tc,'gridSpan')[0],'val'))||1,vertical:v?(attr(v,'val')||'continue'):''});
     for(const z of ps.flat())if(typeof z==='object')imagenes.push({...z,f:fila.length-1,r:filas.length});
    }
    if(fila.length){filas.push(fila);uniones.push(span);}
   }
   if(filas.length)partes.push({tipo:'tabla',filas,uniones,imagenes});
  }else if(nombre(n)==='p'){
   const estilo=attr(todos(n,'pStyle')[0],'val')||'';
   let texto='';
   function vaciar(){if(texto.trim())partes.push({tipo:'texto',texto:texto.trim(),estilo});texto='';}
   for(const z of lineas(n))if(typeof z==='string')texto+=z;else{vaciar();partes.push({tipo:'imagen',...z});}
   vaciar();
  }else for(const c of n.children)extraer(c);
 }
 extraer(todos(doc,'body')[0]);
 const cache=new Map();
 async function imagen(ref){
  const target=rutas.get(ref);
  if(!target||!/^([/]word[/])?media[/][^/]+$/.test(target))throw Error('Imagen no incrustada en Word.');
  if(!cache.has(ref))cache.set(ref,foto(await leer(target.startsWith('/')?target.slice(1):'word/'+target)));
  return cache.get(ref);
 }
 async function importar(inicio,fin){
  if(!(inicio>=0&&fin>inicio&&fin<=partes.length))throw Error('Revisa los límites del capítulo.');
  const bloques=structuredClone(partes.slice(inicio,fin));
  for(const b of bloques){
   b.id=crypto.randomUUID();
   if(b.tipo==='texto'&&(/^(Heading|T.tulo|Titulo|Encabezado)\d/i.test(b.estilo)||/^2\.\d+/.test(b.texto)))b.tipo='apartado';
   if(b.tipo==='imagen'){b.imagen=await imagen(b.ref);delete b.ref;}
   if(b.tipo==='tabla')for(const z of b.imagenes){z.imagen=await imagen(z.ref);delete z.ref;}
  }
  return bloques;
 }
 return {partes,importar};
}

const archivo='09_FORMULARIO_PAU_2.json';
const tipos={apartado:'Apartado',texto:'Texto',tabla:'Tabla',imagen:'Imagen'};
const css=`
.panel:has(#disenarCapitulo2:not([hidden])){width:min(1120px,100%);max-width:100%;margin:auto}
#pau2{text-align:left;overflow-wrap:anywhere;line-height:1.35}
#pau2 .fila{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:10px 0}
#pau2 button{width:auto;height:auto;min-height:36px;margin:0;padding:6px 12px;font:inherit;background:#e1f3f3;color:#07555c;border:1px solid #008b95;border-radius:6px}
#pau2 button:hover,#pau2 .principal{background:#00767e;color:white}
#pau2 input,#pau2 textarea,#pau2 select{display:block;color:#002060;background:white;width:100%;min-width:0;margin:3px 0;padding:7px;font:inherit;border:1px solid #8db9c1;border-radius:4px}
#pau2 .fila select{width:auto;max-width:100%}
#pau2 section{padding:10px 14px;border:1px solid #b0d1d2;border-radius:9px;margin:12px 0;background:white;min-width:0}
#pau2 summary{cursor:pointer;font-weight:bold}
#pau2 img{display:block;width:65%;max-height:640px;object-fit:contain;margin:12px auto}
#pau2 table{border-collapse:collapse;width:100%;font-size:.94em}
#pau2 td{border:1px solid #9dbbbf;white-space:pre-wrap;padding:5px}
#pau2 tr:first-child{background:#dcf0f0}
#pau2 td textarea{min-width:118px}
#pau2 .aviso{padding:10px;background:#eef7f7;border-left:4px solid #008b95}
#pau2 p{white-space:pre-wrap}
#pau2 .error{color:#9e1111;background:#fff0ed}
#pau2 .borrar{color:#9e1111;background:#fff3f1;border-color:#bb7676}
`;
async function abrir(panel,volver){
 const add=(p,t,s='',c='')=>{const x=document.createElement(t);x.textContent=s;x.className=c;p.append(x);return x;};
 panel.replaceChildren();add(panel,'style',css);
 const aviso=add(panel,'div','Consultando Dropbox…','aviso');aviso.setAttribute('role','status');
 const zona=add(panel,'div'),tools=add(zona,'div'),body=add(zona,'div'),pie=add(zona,'div','', 'fila');
 let rev,datos={version:1,capitulo:'2',revision:0,estado:'borrador',bloques:[]},sucio=false,vista=false,busy=false;
 const estado=(s,error=false)=>{aviso.textContent=s;aviso.className='aviso'+(error?' error':'');};
 function cambiar(){sucio=true;estado('Cambios sin guardar · Solo Gatera');}
 const btn=(p,s,fn,c='')=>{const b=add(p,'button',s,c);b.type='button';b.onclick=async()=>{if(busy)return;try{await fn();}catch(e){estado(e.message,true);aviso.scrollIntoView({block:'center'});}};return b;};
 const fila=p=>add(p,'div','','fila');
 async function tarea(fn){
  if(busy)return;
  busy=zona.inert=volver.disabled=true;
  try{await fn();}finally{busy=zona.inert=volver.disabled=false;}
 }
 function area(p,v,fn,label){
  const x=add(p,'textarea');x.value=v||'';x.rows=Math.min(15,Math.max(2,x.value.split('\n').length,Math.ceil(x.value.length/95)));
  x.setAttribute('aria-label',label);x.oninput=()=>{fn(x.value);cambiar();};return x;
 }
 function img(p,url){
  if(!/^data:image\/(jpeg|png|webp);base64,/.test(url))throw Error('Imagen no válida.');
  const i=add(p,'img');i.alt='Imagen del capítulo';i.src=url;i.loading='lazy';
 }
 function tabla(p,b){
  const caja=add(p,'div');caja.style.overflowX='auto';const t=add(caja,'table'),prev=[];
  b.filas.forEach((f,r)=>{
   const tr=add(t,'tr');let col=0;
   f.forEach((v,j)=>{
    const u=b.uniones?.[r]?.[j],k=col;col+=u?.ancho||1;
    const fotos=b.imagenes?.filter(x=>x.r===r&&x.f===j)||[];
    if(u?.vertical==='continue'&&prev[k]&&!v&&!fotos.length){prev[k].rowSpan++;return;}
    const td=add(tr,'td');td.colSpan=u?.ancho||1;prev[k]=td;
    if(vista)td.textContent=v;else area(td,v,x=>f[j]=x,'Fila '+(r+1)+' columna '+(j+1));
    for(const z of fotos)img(td,z.imagen);
   });
  });
  if(!vista){
   const f=fila(p);
   btn(f,'+ Fila',()=>{b.filas.push(Array(Math.max(...b.filas.map(x=>x.length))).fill(''));actualizar(b);});
   btn(f,'+ Columna',()=>{b.filas.forEach(x=>x.push(''));actualizar(b);});
   if(b.filas.length>1)btn(f,'Quitar última fila',()=>{if(confirm('¿Eliminar la última fila con su contenido?')){b.filas.pop();b.uniones?.splice(b.filas.length);b.imagenes=b.imagenes?.filter(z=>z.r<b.filas.length)||[];actualizar(b);}});
  }
 }
 function actualizar(b){cambiar();pintar();if(b)document.getElementById('b'+b.id)?.scrollIntoView({block:'center'});}
 function pintar(){
  tools.replaceChildren();body.replaceChildren();pie.replaceChildren();
  const a=datos.bloques;
  add(tools,'strong','Borrador de Gatera · '+a.length+' bloques · '+a.filter(b=>b.tipo==='tabla').length+' tablas · '+a.reduce((n,b)=>n+(b.tipo==='imagen'?1:b.imagenes?.length||0),0)+' imágenes');
  add(tools,'p','Modelo de trabajo. Los datos del centro quedan en Gatera hasta que se revisen y adapten en Profesionales.');
  const barra=fila(tools);
  btn(barra,vista?'Seguir editando':'Vista previa',()=>{vista=!vista;pintar();});
  btn(barra,'Guardar borrador',grabar,'principal');
  if(!vista){
   const d=add(tools,'details');d.open=!a.length;add(d,'summary','Importar un capítulo de Word desde Dropbox');
   const path=add(d,'input');path.placeholder='/Carpeta/Plan.docx';path.setAttribute('aria-label','Ruta del Word en Dropbox');
   const rango=add(d,'div');
   btn(d,'Leer Word',()=>tarea(async()=>{
    rango.replaceChildren();estado('Leyendo el documento en Dropbox…');
    const ruta=path.value.trim(),{partes,importar}=await origen(ruta);
    if(!partes.length)throw Error('El documento no contiene bloques legibles.');
    const opciones=partes.map((b,i)=> (i+1)+' · '+(b.estilo||tipos[b.tipo])+' · '+(b.texto||b.filas?.[0].join(' ')||'Fotografía').slice(0,115));
    const normal=b=>(b.texto||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const ini=partes.findLastIndex(b=>/descripcion (?:detallada )?de (?:la )?actividad/.test(normal(b))&&normal(b).length<185&&!/toc/i.test(b.estilo));
    const fin=partes.findIndex((b,i)=>i>ini&&/inventario.*(?:analisis|riesgos)|identificacion.*evaluacion de riesgos|^capitulo 3\b/.test(normal(b))&&normal(b).length<180);
    function seleccion(label,idx){
     const l=add(rango,'label',label),s=add(l,'select');s.add(new Option('Selecciona el límite',''));
     opciones.forEach((x,i)=>s.add(new Option(x,i)));s.add(new Option('Final del documento',partes.length));s.value=idx>=0?String(idx):'';return s;
    }
    const desde=seleccion('Primer bloque incluido',ini),hasta=seleccion('Primer bloque excluido',fin);
    const info=add(rango,'details');add(info,'summary','Consultar los bloques numerados del Word');
    add(info,'p',opciones.join('\n')).style.cssText='max-height:420px;overflow:auto';
    btn(rango,'Cargar selección en el editor',()=>tarea(async()=>{
     if(!desde.value||!hasta.value)throw Error('Selecciona los dos límites.');
     if(a.length&&!confirm('¿Sustituir el contenido del editor? Dropbox se actualizará solo cuando guardes.'))return;
     estado('Preparando tablas e imágenes…');
     const bloques=await importar(+desde.value,+hasta.value);
     datos.bloques=bloques;datos.fuente={nombre:ruta.split('/').pop(),desde:+desde.value+1,hasta:+hasta.value};
     actualizar();estado('Selección cargada · Revisa el inicio y el final antes de guardar.');
    }),'principal');
    estado('Word leído · '+partes.length+' bloques. Comprueba los límites del capítulo.');
   }));
  }
  a.forEach((b,i)=>{
   const p=vista?body:add(body,'section');if(!vista){
    p.id='b'+b.id;const f=fila(p);add(f,'strong',(i+1)+' · '+tipos[b.tipo]);
    if(['texto','apartado'].includes(b.tipo))btn(f,b.tipo==='texto'?'Hacer apartado':'Hacer texto',()=>{b.tipo=b.tipo==='texto'?'apartado':'texto';actualizar(b);});
    for(const n of [-1,1])if(a[i+n])btn(f,n<0?'Subir':'Bajar',()=>{[a[i],a[i+n]]=[a[i+n],a[i]];actualizar(b);});
    btn(f,'Eliminar',()=>{if(confirm('¿Eliminar el bloque '+(i+1)+'?')){a.splice(i,1);actualizar();}},'borrar');
   }
   if(b.tipo==='tabla')tabla(p,b);
   else if(b.tipo==='imagen'){
    if(b.imagen)img(p,b.imagen);
    if(!vista){const file=add(p,'input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.onchange=async()=>{if(file.files.length)try{await tarea(async()=>{b.imagen=await foto(file.files[0]);actualizar(b);});}catch{estado('Imagen no legible.',true);}};area(p,b.pie,x=>b.pie=x,'Pie de imagen').placeholder='Pie de imagen';}
    else if(b.pie)add(p,'p',b.pie).style.textAlign='center';
   }else if(vista)add(p,b.tipo==='apartado'?'h3':'p',b.texto);
   else area(p,b.texto,x=>b.texto=x,tipos[b.tipo]+' '+(i+1));
  });
  if(!vista)for(const [tipo,n] of Object.entries(tipos))btn(pie,'+ '+n,()=>{const b={id:crypto.randomUUID(),tipo,...(tipo==='tabla'?{filas:[['',''],['','']]}:{texto:''})};a.push(b);actualizar(b);});
  btn(pie,'Guardar borrador',grabar,'principal');
 }
 async function grabar(){
  if(!sucio&&rev){estado('Sin cambios · Revisión '+datos.revision);return;}
  if(!datos.bloques.length||datos.bloques.some(b=>b.tipo==='imagen'&&!b.imagen))throw Error('Falta el contenido o una imagen.');
  await tarea(async()=>{
   estado('Guardando y verificando en Dropbox…');aviso.scrollIntoView({block:'center'});
   const dato={...datos,revision:datos.revision+1};
   const nueva=await guardar(archivo,dato,rev),real=await leer(archivo);
   if(!nueva||real.rev!==nueva||JSON.stringify(real.datos)!==JSON.stringify(dato))throw Error('Guardado sin confirmar. Conserva el editor abierto.');
   rev=nueva;datos.revision=dato.revision;sucio=false;estado('Borrador guardado y verificado en Dropbox · Revisión '+datos.revision);
  });
 }
 await tarea(async()=>{
  try{const r=await leer(archivo);if(!r.rev||r.datos.capitulo!=='2'||r.datos.version!==1||!Array.isArray(r.datos.bloques)||r.datos.estado!=='borrador')throw Error('Formato desconocido.');datos=r.datos;rev=r.rev;}
  catch(e){if(!e.ausente)throw e;}
  pintar();estado(rev?'Borrador de Gatera · Revisión '+datos.revision:'Nuevo borrador · Sin guardar');
 });
 const salir=e=>{if(sucio||busy){e.preventDefault();e.returnValue='';}};
 window.addEventListener('beforeunload',salir);
 volver.addEventListener('click',function cerrar(e){
  if(sucio&&!confirm('¿Descartar los cambios sin guardar?')){e.stopImmediatePropagation();return;}
  window.removeEventListener('beforeunload',salir);volver.removeEventListener('click',cerrar,true);panel.replaceChildren();
 },true);
}

return abrir(panel2,volver2);
}
