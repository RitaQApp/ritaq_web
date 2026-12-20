import {leer,guardar} from '../profesionales/datos.js?v=16';

const archivo='09_FORMULARIO_PAU_1.json';
const tipos={texto:'Texto corto',numero:'Número',telefono:'Teléfono',correo:'Correo electrónico',fecha:'Fecha',booleano:'Sí / No',lista:'Desplegable',multiple:'Selección múltiple'};
const fuentes={'':'Profesionales · Manual','instalacion.nombre':'Instalación · Nombre','instalacion.codigo':'Instalación · Código','instalacion.direccion':'Instalación · Dirección','cliente.nombre':'Cliente · Razón social','cliente.nombre_comercial':'Cliente · Nombre comercial','cliente.nif':'Cliente · NIF','cliente.direccion':'Cliente · Dirección','cliente.telefono':'Cliente · Teléfono','cliente.correo':'Cliente · Correo electrónico'};
const campo=(id,nombre,tipo='texto',obligatorio=true,origen='',opciones=[])=>({id,nombre,tipo,obligatorio,origen,opciones});
const fila=(id,...campos)=>({id,campos});
const tabla=(id,nombre,...filas)=>({id,nombre,filas});
const apartado=(id,nombre,...tablas)=>({id,nombre,tablas});
const lista=t=>['lista','multiple'].includes(t);
const nuevo=()=>crypto.randomUUID();

function modelo(){
 function ficha(id,nombre,clase){
  const inst=clase==='centro', persona=clase==='director',entidad=clase==='entidad';
  const c=(k,n,t='texto',r=true,src='')=>campo(id+'-'+k,n,t,r,src);
  const f=(k,...cs)=>fila(id+'-'+k,...cs);
  return tabla(id,nombre,
    f('identidad',c('nombre',persona?'Nombre y apellidos':inst?'Nombre del establecimiento':'Nombre o razón social','texto',true,inst?'instalacion.nombre':''),
      ...(entidad?[c('nif','NIF','texto',false)]:[])),
    ...(inst||entidad?[f('actividad',c('actividad-nombre','Actividad','texto',inst),...(inst?[c('marca','Nombre comercial o marca','texto',false)]:[]))]:[]),
    f('domicilio',c('direccion','Dirección','texto',true,inst?'instalacion.direccion':''),c('localidad','Localidad'),c('cp','C. P.')),
    f('contacto',c('telefono','Teléfono','telefono'),c('fax','Fax','telefono',false),c('correo','Correo electrónico','correo')),
    ...(inst?[f('utm',c('x','UTM X','numero'),c('y','UTM Y','numero'),c('huso','Huso UTM'),c('referencia','Sistema de referencia'))]:[]));
 }
 return {version:1,capitulo:'1',revision:0,apartados:[
  apartado('centro','Identificación del emplazamiento',
    ficha('actividad','Datos de la actividad','centro'),
    tabla('licencia','Datos del local y su licencia',
      fila('usos',campo('uso','Uso del establecimiento','multiple',true,'',['Administrativo','Docente','Hospitalario','Comercial','Aparcamiento','Residencial público','Residencial vivienda','Pública concurrencia','Almacén','Industrial']))),
    tabla('edificio','Edificio en altura y seguros',
      fila('alturas',campo('altura','Edificio en altura','booleano'),campo('evacuacion','Altura máxima de acceso para evacuación (m)','numero')),
      fila('polizas',campo('seguros','Seguros','multiple',false,'',['Responsabilidad civil','Incendios'])))),
  apartado('entidades','Identificación del titular y del licenciatario de la actividad',
    ficha('titular','Datos del titular de la instalación','entidad'),ficha('licenciatario','Datos del licenciatario de la actividad','entidad')),
  apartado('redaccion','Identificación del técnico redactor',ficha('tecnico','Datos del técnico redactor del plan','tecnico')),
  apartado('direccion','Dirección del plan',
    ficha('director','Dirección del Plan de Autoprotección','director'),
    ficha('emergencias','Dirección del Plan de Actuación ante Emergencias','director'))
 ]};
}

function validar(d){
 if(d?.version!==1||d.capitulo!=='1'||!Number.isSafeInteger(d.revision)||d.revision<0)throw Error('Versión de estructura no reconocida.');
 const ids=new Set();
 function grupo(items,nivel,padre){
  if(!Array.isArray(items)||!items.length)throw Error('Falta '+nivel+' en '+padre+'.');
  for(const x of items){
   if(!x.id||ids.has(x.id))throw Error('Identificador de estructura incorrecto.');
   ids.add(x.id);
   if(nivel!=='una fila'&&!x.nombre?.trim())throw Error('Falta el nombre de '+nivel+' en '+padre+'.');
  }
  return items;
 }
 for(const a of grupo(d.apartados,'un apartado','el capítulo 1')){
  for(const t of grupo(a.tablas,'una tabla',a.nombre)){
   for(const r of grupo(t.filas,'una fila',t.nombre)){
    if(r.campos?.length>5)throw Error("La fila supera las cinco columnas.");
    for(const c of grupo(r.campos,'un campo',t.nombre)){
     if(!Object.hasOwn(tipos,c.tipo)||!Object.hasOwn(fuentes,c.origen)||typeof c.obligatorio!=='boolean'||!Array.isArray(c.opciones))throw Error('Revisa la configuración de '+c.nombre+'.');
     if(lista(c.tipo)){
      const ops=c.opciones.map(s=>s.trim().toLowerCase());
      if(ops.length<2||ops.includes('')||new Set(ops).size!==ops.length)throw Error(t.nombre+' · '+c.nombre+' necesita dos o más opciones distintas.');
     }
    }
   }
  }
 }
}
async function almacenar(d,rev){
 validar(d);
 const datos={...structuredClone(d),revision:d.revision+1};
 let fallo;
 try{await guardar(archivo,datos,rev);}catch(e){fallo=e;}
 let leido;
 try{leido=await leer(archivo);}catch{throw Error('No se pudo confirmar el guardado en Dropbox. Conservamos los cambios en pantalla. Comprueba la conexión y vuelve a guardar.');}
 if(!leido.rev||JSON.stringify(leido.datos)!==JSON.stringify(datos)){
  if(leido.rev===rev&&fallo)throw fallo;
  throw Error('Dropbox tiene una versión distinta. Tus cambios siguen aquí. Comprueba la otra versión antes de recargar.');
 }
 return leido;
}

const css=`
#diseno1{color:#002060;text-align:left;min-width:0}
#diseno1 .barra1{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:10px 0}
#diseno1 button{width:auto;height:auto;min-height:36px;margin:0;padding:6px 12px;border:1px solid #008b95;background:#fff;color:#006970;font:inherit;overflow-wrap:anywhere}
#diseno1 button:hover,#diseno1 button[aria-pressed=true]{background:#d6eeee}
#diseno1 button.guardar1{background:#007780;color:#fff;margin-left:auto}
#diseno1 .estado1{margin:8px 0;min-height:24px;color:#006970;overflow-wrap:anywhere}
#diseno1 .resultado1{padding:10px 14px;border:1px solid currentColor;border-left-width:5px;border-radius:6px;background:#edf8fa;font-weight:bold}
#diseno1 .resultado1.ok1{color:#146036;background:#dcf6e5}
#diseno1 .resultado1.error1{color:#a41620;background:#fff0f0}
#diseno1 .error1,#diseno1 button.borrar1{color:#a41620;border-color:#bc6065}
#diseno1 .cab1{background:#e5f3f3;border-left:4px solid #008b95;padding:10px 12px;margin:20px 0 10px}
#diseno1 .cab1 input{font-weight:bold;font-size:18px}
#diseno1 .tabla1{border:1px solid #83bcbe;padding:12px;border-radius:8px;margin:14px 0}
#diseno1 .tabla1>.barra1:first-child{margin-top:0}
#diseno1 .fila1{display:flex;gap:6px;align-items:center;padding:8px 0;border-top:1px solid #badbdd}
#diseno1 .celdas1{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:5px;flex:1;min-width:0}
#diseno1 .celdas1 button{display:block;text-align:left;color:#002060;line-height:1.25;padding:8px;width:100%;height:100%}
#diseno1 small{display:block;color:#365c70;font-size:14px;margin-top:4px;overflow-wrap:anywhere}
#diseno1 input,#diseno1 select,#diseno1 textarea{min-width:0;font:inherit;padding:7px;height:40px;color:#002060;background:white;border:1px solid #008b95;border-radius:5px}
#diseno1 .barra1 input{flex:1;min-width:min(100%,190px)}
#diseno1 .orden1{display:flex;gap:4px;flex-wrap:wrap}
#diseno1 .orden1 button{padding:4px 8px;min-width:32px}
#diseno1 .ajustes1{background:#f1f8f8;padding:12px;margin:0 0 10px;border-radius:6px}
#diseno1 label{display:block;margin:4px 0}
#diseno1 label input,#diseno1 label select{display:block;width:100%;margin-top:4px}
#diseno1 input[type=checkbox]{display:inline-block;width:18px;height:18px;vertical-align:middle;accent-color:#007780;margin:3px 6px 4px 0}
#diseno1 textarea{height:140px;margin-top:5px}
#diseno1 .dos1{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#diseno1 table{border-collapse:collapse;width:100%;table-layout:fixed;margin:14px 0;overflow-wrap:anywhere}
#diseno1 td,#diseno1 th{border:1px solid #008b95;padding:8px;vertical-align:top}
#diseno1 th{background:#d8eeee;text-align:left}
#diseno1 .hueco1{height:22px}
#diseno1 .opciones1{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 0}
#diseno1 .opciones1 span:before{content:'□ ';color:#006970}
#diseno1 h3{overflow-wrap:anywhere}
@media(max-width:650px){#diseno1 .fila1{display:block}#diseno1 .fila1>.orden1{margin-top:6px}#diseno1 .dos1{grid-template-columns:1fr}#diseno1 .tabla1{padding:7px}#diseno1 td{padding:4px;font-size:14px}}
`;
function el(p,tag,txt='',clase=''){
 const e=document.createElement(tag);if(clase)e.className=clase;e.textContent=txt;p.append(e);return e;
}
const div=(p,clase)=>el(p,'div','',clase);
const barra=p=>div(p,'barra1');
function boton(p,n,fn,clase=''){
 const b=el(p,'button',n,clase);b.type='button';b.onclick=fn;return b;
}
export function iniciarFormulario(host,volver){
 let datos,rev,indice=0,editando='',vista=false,sucio=false,ocupado=false;
 const bloqueo=e=>{if(sucio||ocupado){e.preventDefault();e.returnValue='';}};
 window.addEventListener('beforeunload',bloqueo);
 const panel=div(host,'');panel.id='diseno1';el(panel,'style',css);
 const herramientas=barra(panel),estado=el(panel,'p','','estado1'),cuerpo=div(panel,'');
 estado.setAttribute('role','status');
 const inferior=el(panel,'p','','estado1');
 inferior.setAttribute('aria-hidden','true');
 const aviso=(txt,error=false,clase='')=>{
  for(const p of [estado,inferior]){
   p.textContent=txt;
   p.className='estado1'+(error?' resultado1 error1':clase?' resultado1 '+clase:'');
  }
 };
 function resultado(txt,clase,abajo){
  aviso(txt,clase==='error1',clase);
  const p=abajo?inferior:estado;
  p.scrollIntoView({block:'nearest'});
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   p.animate?.([{opacity:0.45},{opacity:1}],{duration:320});
 }
 function marcar(){
  sucio=true;aviso('Cambios sin guardar.');
 }
 function cambiar(fn){fn();marcar();pintar();}
 function texto(p,x,atributo,etiqueta,alEscribir){
  const i=el(p,'input');i.type='text';i.value=x[atributo];i.setAttribute('aria-label',etiqueta);
  i.oninput=()=>{x[atributo]=i.value;marcar();alEscribir?.();};return i;
 }
 function escoger(p,x,k,n,opciones,refrescar){
  const lab=el(p,'label',n),s=el(lab,'select');
  for(const [v,t] of Object.entries(opciones))el(s,'option',t).value=v;
  s.value=x[k];s.onchange=()=>cambiar(()=>{x[k]=s.value;refrescar?.();});
 }
 function ordenar(p,arr,x,n,seleccion=()=>{}){
  const i=arr.indexOf(x),g=div(p,'orden1');
  for(const [paso,t] of [[-1,'Subir'],[1,'Bajar']]){
   const b=boton(g,paso<0?'↑':'↓',()=>cambiar(()=>{arr.splice(i,1);arr.splice(i+paso,0,x);seleccion(i+paso);}));
   b.title=t+' '+n;b.setAttribute('aria-label',b.title);b.disabled=!arr[i+paso];
  }
  const borrar=boton(g,'×',()=>{
   if(confirm('¿Quitar '+n+' de la estructura?'))cambiar(()=>{arr.splice(i,1);seleccion(Math.min(i,arr.length-1));});
  },'borrar1');
  borrar.setAttribute('aria-label','Quitar '+n);borrar.title='Quitar '+n;borrar.disabled=arr.length===1;
 }
 function ajustes(p,f,c,b){
  const box=div(p,'ajustes1'),grid=div(box,'dos1');
  const label=el(grid,'label','Nombre del campo');
  texto(label,c,'nombre','Nombre del campo',()=>{b.firstChild.textContent=c.nombre||'Sin nombre';});
  escoger(grid,c,'tipo','Tipo de dato',tipos,()=>{if(!lista(c.tipo))c.opciones=[];c.origen='';});
  escoger(grid,c,'origen','Origen del dato',fuentes);
  const l=el(grid,'label'),check=el(l,'input');check.type='checkbox';check.checked=c.obligatorio;
  l.append('Obligatorio');check.onchange=()=>cambiar(()=>{c.obligatorio=check.checked;});
  if(lista(c.tipo)){
   const a=el(el(box,'label','Opciones · una por línea'),'textarea');
   a.value=c.opciones.join('\n');a.oninput=()=>{c.opciones=a.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);marcar();};
  }
  const pie=barra(box);ordenar(pie,f.campos,c,'campo '+c.nombre);
  boton(pie,'Cerrar campo',()=>{editando='';pintar();});
 }
 function dibujarTabla(a,t){
  const box=div(cuerpo,'tabla1'),cab=barra(box);
  texto(cab,t,'nombre','Título de la tabla');ordenar(cab,a.tablas,t,'tabla '+t.nombre);
  for(const [i,f] of t.filas.entries()){
   const row=div(box,'fila1'),grid=div(row,'celdas1');let activo;
   for(const c of f.campos){
    const b=boton(grid,'',()=>{editando=editando===c.id?'':c.id;pintar();});
    el(b,'strong',c.nombre||'Sin nombre');el(b,'small',tipos[c.tipo]+(c.obligatorio?' · Obligatorio':' · Opcional'));
    if(c.origen)el(b,'small',fuentes[c.origen]);
    b.setAttribute('aria-pressed',String(c.id===editando));
    if(c.id===editando)activo=[c,b];
   }
   const g=div(row,'orden1');
   const add=boton(g,'+ Campo',()=>cambiar(()=>{editando=nuevo();f.campos.push(campo(editando,'Nuevo campo'));}));
   add.disabled=f.campos.length>=5;add.title='Añadir columna a esta fila (máximo 5)';
   ordenar(g,t.filas,f,'fila '+(i+1));
   if(activo)ajustes(box,f,...activo);
  }
  boton(box,'+ Fila',()=>cambiar(()=>{editando=nuevo();t.filas.push(fila(nuevo(),campo(editando,'Nuevo campo')));}));
 }
 function previa(){
  for(const [i,a] of datos.apartados.entries()){
   el(cuerpo,'h3','1.'+(i+1)+'. '+a.nombre);
   for(const t of a.tablas){
    const table=el(cuerpo,'table'),head=el(el(table,'tr'),'th',t.nombre);
    const ancho=[1,2,3,4,5,6,10,12,15,20,30,60].find(n=>t.filas.every(f=>n%f.campos.length===0));
    head.colSpan=ancho;
    for(const f of t.filas){
     const row=el(table,'tr');
     for(const c of f.campos){
      const td=el(row,'td',c.nombre);td.colSpan=ancho/f.campos.length;
      const opciones=c.tipo==='booleano'?['Sí','No']:lista(c.tipo)?c.opciones:[];
      if(opciones.length){const o=div(td,'opciones1');for(const opt of opciones)el(o,'span',opt);}
      else div(td,'hueco1');
     }
    }
   }
  }
 }
 function pintar(){
  herramientas.replaceChildren();cuerpo.replaceChildren();inferior.hidden=vista;
  for(const [modo,titulo] of [[false,'Estructura'],[true,'Vista previa']]){
   const b=boton(herramientas,titulo,()=>{vista=modo;pintar();});b.setAttribute('aria-pressed',String(modo===vista));
  }
  boton(herramientas,'Guardar estructura',()=>grabar(false),'guardar1');
  if(vista)return previa();
  el(cuerpo,'small','Selecciona un campo para configurarlo. Las consultoras rellenarán el formulario en Profesionales.');
  const tabs=barra(cuerpo);
  for(const [i,a] of datos.apartados.entries()){
   const b=boton(tabs,'1.'+(i+1),()=>{indice=i;editando='';pintar();});b.title=a.nombre;b.setAttribute('aria-pressed',String(i===indice));
  }
  function nuevaTabla(){editando=nuevo();return tabla(nuevo(),'Nueva tabla',fila(nuevo(),campo(editando,'Nuevo campo')));}
  boton(tabs,'+ Apartado',()=>cambiar(()=>{indice=datos.apartados.length;datos.apartados.push(apartado(nuevo(),'Nuevo apartado',nuevaTabla()));}));
  const a=datos.apartados[indice],cab=barra(cuerpo);cab.classList.add('cab1');
  el(cab,'strong','1.'+(indice+1));texto(cab,a,'nombre','Nombre del apartado');
  ordenar(cab,datos.apartados,a,'apartado '+a.nombre,i=>{indice=i;});
  for(const t of a.tablas)dibujarTabla(a,t);
  const pie=barra(cuerpo);
  boton(pie,'+ Tabla',()=>cambiar(()=>a.tablas.push(nuevaTabla())));
  boton(pie,'Guardar estructura',()=>grabar(true),'guardar1');
 }
 function bloquear(v){ocupado=v;herramientas.inert=v;cuerpo.inert=v;volver.disabled=v;}
 async function grabar(abajo){
  if(ocupado)return;
  if(!sucio&&rev){
   resultado('✓ Ya estaba guardado. No hay cambios nuevos · Revisión '+datos.revision,'ok1',abajo);
   return;
  }
  bloquear(true);
  try{
   resultado('Guardando y comprobando la estructura en Dropbox…','progreso1',abajo);
   const r=await almacenar(datos,rev);
   datos=r.datos;rev=r.rev;sucio=false;pintar();
   resultado('✓ ¡Grabado cojonudamente! Verificado en Dropbox · Revisión '+datos.revision,'ok1',abajo);
  }catch(e){resultado('Guardado sin confirmar. '+e.message,'error1',abajo);}
  finally{bloquear(false);}
 }
 async function cargar(){
  inferior.hidden=true;bloquear(true);aviso('Consultando la estructura en Dropbox…');herramientas.replaceChildren();
  try{
   let r;
   try{r=await leer(archivo);}catch(e){if(!e.ausente)throw e;}
   if(r&&!r.rev)throw Error('Dropbox no devolvió la revisión de la estructura.');
   datos=r?r.datos:modelo();rev=r?.rev;validar(datos);pintar();
   aviso(r?'Estructura guardada · Revisión '+datos.revision:'Plantilla inicial · Sin guardar');
  }catch(e){
   cuerpo.replaceChildren();herramientas.replaceChildren();
   aviso('No se pudo abrir la estructura. '+e.message,true);boton(herramientas,'Reintentar',cargar);
  }finally{bloquear(false);}
 }
 cargar();
 return ()=>{if(!sucio&&!ocupado)cargar();else if(sucio)aviso('Cambios sin guardar.');};
}
