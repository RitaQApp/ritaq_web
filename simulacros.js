import {leer,guardar,el,boton,maestro,claveConsultora} from './profesionales/datos.js?v=16';
import {opcional,rutaCliente,borradores,identidad,tecnico} from './conformidad66/datos.js?v=122';
import {firmarLocal,validarLocal} from './conformidad66/caja.js?v=72';
import {pedir} from './conformidad66/acceso.js?v=75';
import {huella,bin} from './conformidad66/motor.js';
import {pedirFirma} from './conformidad66/emision.js?v=122';
import {ttf,tipos} from './conformidad66/fuente.js';
const logoGE={w:260,h:82,jpg:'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'};
const plantilla='13_SIMULACROS_MODELO.json';
const hoy=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
const fechaES=s=>s.split('-').reverse().join('/');
const estilo=`
.rqsim{box-sizing:border-box;font:18px Tecnico,sans-serif;color:#002060;background:white;width:min(100%,1040px);max-width:100%;margin:16px auto;text-align:left;overflow-wrap:anywhere}
.rqsim *{box-sizing:border-box}.rqsim .filaS,.rqsim nav{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0}
.rqsim button{width:auto;min-height:38px;height:auto;padding:8px 15px;border:1px solid var(--sim);border-radius:8px;color:var(--sim);background:white;font:inherit;cursor:pointer;margin:0}
.rqsim button:hover,.rqsim button.principalS{background:var(--sim);color:white}.rqsim button:disabled{opacity:.55}
.rqsim nav button{flex:1;min-width:125px;font-size:21px}.rqsim form,.rqsim fieldset,.rqsim details{padding:12px 0;margin:0 0 12px;border:0;border-top:1px solid #b9ccd5;min-width:0;width:100%;display:block}
.rqsim .gridS{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:13px;font-size:17px}
.rqsim label{display:flex;flex-direction:column;justify-content:end;gap:5px;text-align:left;margin:0;font:inherit;color:#002060}
.rqsim input,.rqsim textarea,.rqsim select{border:1px solid #9aafbe;border-radius:6px;padding:8px;width:100%;height:auto;min-height:37px;min-width:0;font:inherit;background:white;color:#10294a;margin:0}
.rqsim input[type=checkbox]{width:20px;min-height:20px;align-self:start}.rqsim textarea{resize:vertical;min-height:72px}
.rqsim .anchaS{grid-column:1/-1}.rqsim h3,.rqsim h4,.rqsim summary{margin:12px 0;color:var(--sim);font-size:20px;text-align:left}.rqsim summary{cursor:pointer}
.rqsim article{padding:12px;border:1px solid #d5e0e6;border-left:4px solid var(--sim);margin:10px 0;border-radius:6px;background:#fafcfe}
.rqsim small{font-size:15px;color:#39566b}.rqsim [role=status]{color:#8f132d;white-space:pre-wrap}.rqsim [role=status]:empty{display:none}.rqsim iframe{width:100%;height:72vh;border:1px solid #b9ccd5}
`;
const poner=(p,t,n,cl)=>{const a=el(t,n);if(cl)a.className=cl;p.append(a);return a};
const fila=p=>poner(p,'div','','filaS');
const bytesSim=x=>new TextEncoder().encode(JSON.stringify(x));
async function grabar(path,reg,datos){
 const rev=await guardar(path,datos,reg.rev),r=await leer(path);
 if(!rev||rev!==r.rev||JSON.stringify(datos)!==JSON.stringify(r.datos))throw Error('No se pudo confirmar la revisión guardada. Actualiza antes de continuar.');
 Object.assign(reg,r)
}
function selector(p,l,opts,id=''){
 const e=poner(poner(p,'label',l),'select');e.append(new Option('Selecciona…',''));
 for(const [k,v] of opts)e.append(new Option(v,k));e.value=id;return e
}
async function obtenerLogo(c){
 if(/gesti[oó]n de escuelas infantiles/i.test(c.nombre)||String(c.nif||'').replace(/\W/g,'').toUpperCase()==='B85337996')return logoGE;
 if(!/^data:image\/(png|jpeg|webp);base64,/.test(c.logo_azul||''))return null;
 const i=new Image();i.src=c.logo_azul;await i.decode();const k=Math.min(1,420/i.width,160/i.height);
 const cv=el('canvas');cv.width=Math.max(1,Math.round(i.width*k));cv.height=Math.max(1,Math.round(i.height*k));
 const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(i,0,0,cv.width,cv.height);
 return {jpg:cv.toDataURL('image/jpeg',.95).split(',')[1],w:cv.width,h:cv.height}
}
export async function simulacros(panel,modo,co,c,volver,destino=null){
 const g=modo==='gatera',u=modo==='usuarios',pro=modo==='profesionales';
 if(!g&&!u&&!pro||g&&!window.usuarioActivo?.()?.administrador)throw Error('Acceso no disponible');
 const root=el('section');root.className='rqsim';root.style.setProperty('--sim',g?'#007780':pro?'#7030a0':'#002060');
 panel.replaceChildren(root);poner(root,'style',estilo);
 const head=fila(root);poner(head,'h3','Simulacros');const nav=poner(root,'nav'),main=poner(root,'div'),msg=poner(root,'p');msg.setAttribute('role','status');
 let url='',dirty=false,ocupado=false,tab=destino?1:0,modeloReg,mod,ag,inf,pub,inst=[],client=c,coId=co?.id,paths,centro='';
 const limpiar=()=>{if(url)URL.revokeObjectURL(url);url='';dirty=false;msg.textContent=''};
 const salir=()=>!dirty||confirm('¿Salir sin guardar los cambios?');
 async function run(fn){
  if(ocupado)return;ocupado=root.inert=true;msg.textContent='Cargando…';
  try{const r=await fn();if(typeof r==='string')msg.textContent=r;else if(msg.textContent==='Cargando…')msg.textContent=''}
  catch(e){msg.textContent=e.message;msg.scrollIntoView({block:'nearest'})}finally{ocupado=root.inert=false}
 }
 function btn(p,t,fn,primary=false){const b=boton(t,()=>run(fn));if(primary)b.className='principalS';p.append(b);return b}
 btn(head,'Volver',()=>{if(salir()){limpiar();volver()}});
 const tabs=['Agenda','Informes'].map((l,i)=>btn(nav,l,async()=>{if(!salir())return;tab=i;await inicio()}));
 async function inicio(){
  limpiar();main.replaceChildren();tabs.forEach((b,i)=>b.className=i===tab?'principalS':'');
  modeloReg=await opcional(plantilla,modelo);mod=modeloReg.datos;
  if(g){configurar();if(tab===1)await pendientes();return}
  await carga();listado()
 }
 async function carga(){
  const ruta=rutaCliente({id:coId},client),suffix=ruta.slice('07_DOCUMENTACION_'.length);
  paths=['13_AGENDA_','13_INFORMES_','13_PUBLICADOS_'].map(p=>p+suffix);
  [ag,inf,pub,inst]=await Promise.all([opcional(paths[0],[]),u?null:opcional(paths[1],[]),opcional(paths[2],[]),pro?borradores(ruta):[]]);
  if(![ag.datos,inf?.datos||[],pub.datos,inst].every(Array.isArray))throw Error('Datos de simulacros incompatibles.');
 }
 function campo(p,k,l,type,val=''){
  const label=poner(p,'label',l);let a=poner(label,type==='area'?'textarea':Array.isArray(type)?'select':'input');
  if(Array.isArray(type)){a.append(new Option('Selecciona…',''));type.forEach(x=>a.append(new Option(x,x)))}
  else if(type!=='area')a.type=type||'text';
  if(type==='area')label.className='anchaS';if(type==='number'){a.min=0;a.step=1}
  a.name=k;a.value=val;a.oninput=()=>dirty=true;return a
 }
 function configurar(){
  const form=poner(main,'form');form.onsubmit=e=>e.preventDefault();
  poner(form,'h4',tab?'Formulario del informe de evacuación':'Formulario de agenda');
  poner(form,'small','Modelo común · '+(modeloReg.rev?'Revisión '+mod.version:'Inicial')+' · Los cambios se aplican a las nuevas fichas.');
  const d=poner(form,'details');poner(d,'summary','Editar formulario');
  const valores=[];for(const [title,fields] of tab?secciones:[['Instalación del cliente',agenda]]){
   poner(d,'h4',title);for(const [k,l,,opt] of fields){
    const row=poner(d,'div','','gridS'),n=/^q\d+$/.test(k)?Number(k.slice(1)):-1;
    const q=n>=0?campo(row,k,'Pregunta '+(n+1),'area',mod.preguntas[n]):null;if(q)q.required=true;
    const a=campo(row,'h'+k,q?'Ayuda para Profesionales':l+' · Ayuda','text',mod.ayuda[k]||'');
    const req=campo(row,'r'+k,'Obligatorio','checkbox');req.checked=!opt||mod.obligatorios.includes(k);req.disabled=!opt;
    valores.push({k,q,n,a,req,opt})
   }
  }
  btn(form,'Publicar formulario',async()=>{
   const next=structuredClone(mod);
   for(const {k,q,n,a,req,opt} of valores){
    if(q){if(!q.value.trim())throw Error('Completa la pregunta '+(n+1));next.preguntas[n]=q.value.trim()}
    next.ayuda[k]=a.value.trim();
    if(opt){next.obligatorios=next.obligatorios.filter(x=>x!==k);if(req.checked)next.obligatorios.push(k)}
   }
   next.version=modeloReg.rev?mod.version+1:1;
   await grabar(plantilla,modeloReg,next);await inicio();return 'Formulario publicado en Dropbox.'
  },true)
 }
 function inputGrupo(p,fields,datos,m){
  const grid=poner(p,'div','','gridS');for(const [k,l,type,opt] of fields){
   const req=!opt||m.obligatorios.includes(k),q=/^q\d+$/.test(k)?m.preguntas[Number(k.slice(1))]:l;
   const a=campo(grid,k,q+(req?' *':''),type,datos[k]??'');a.required=req;
   if(k==='conclusiones')a.rows=10;if(m.ayuda[k])poner(a.parentElement,'small',m.ayuda[k])
  }
 }
 function listado(){
  limpiar();main.replaceChildren();const datos=tab?(u?pub.datos.map(x=>x.informe):ag.datos):ag.datos;
  const centros=new Map([...inst.map(i=>[i.id,i.nombre]),...datos.map(a=>[a.centro,a.nombre])]);
  const filtro=selector(main,'Instalación',[...centros],centro);filtro.options[0].text='Todas las instalaciones';filtro.onchange=()=>{centro=filtro.value;listado()};
  const bar=fila(main);if(pro&&!tab)btn(bar,'Añadir simulacro',()=>editarFecha(),true);btn(bar,'Actualizar',inicio);
  const items=datos.filter(a=>!centro||a.centro===centro).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora)*(tab?-1:1));
  if(!items.length)poner(main,'p',tab?(u?'Sin informes publicados.':'Programa un simulacro en la agenda para iniciar su informe.'):'Sin simulacros programados.');
  for(const a of items){
   const card=poner(main,'article'),info=inf?.datos.find(i=>i.evento===a.id),aprob=pub.datos.find(i=>i.informe.evento===(u&&tab?a.evento:a.id));
   poner(card,'strong',fechaES(a.fecha)+' · '+a.hora+' · '+a.nombre);
   if(!tab&&a.nota)poner(card,'p',a.nota);
   if(pro){
    poner(card,'p',info?.id&&info.id===aprob?.informe.id?'Publicado':info?.estado==='enviado'?'Pendiente de aprobación':info?.estado==='borrador'?'Borrador':aprob?'Publicado':'Sin informe');
    if(!tab&&!info&&!aprob){
     btn(card,'Editar fecha',()=>editarFecha(a));btn(card,'Cancelar simulacro',async()=>{if(confirm('¿Retirar el simulacro de '+a.nombre+' del '+fechaES(a.fecha)+'?')){await grabar(paths[0],ag,ag.datos.filter(x=>x.id!==a.id));listado()}})
    }
    btn(card,info||aprob?'Abrir informe':'Rellenar informe',()=>editarInforme(a,info,aprob))
   }else if(aprob){btn(card,'Ver informe',()=>vista(aprob.informe,card));btn(card,'Solicitar PDF firmado',()=>descargar(aprob,card),true)}
  }
 }
 function editarFecha(prev){
  if(!inst.length)throw Error('Registra primero la instalación del cliente en Autoprotección.');
  main.replaceChildren();const form=poner(main,'form');form.onsubmit=e=>e.preventDefault();
  const sel=selector(form,'Instalación *',inst.map(i=>[i.id,i.nombre]),prev?.centro||centro);sel.required=true;sel.onchange=()=>dirty=true;
  inputGrupo(form,agenda,prev||{},mod);
  btn(form,'Guardar en agenda',async()=>{
   if(!form.reportValidity())return;
   const x=inst.find(i=>i.id===sel.value),v=Object.fromEntries(new FormData(form));
   if(ag.datos.some(a=>a.id!==prev?.id&&a.centro===x.id&&a.fecha===v.fecha&&a.hora===v.hora))throw Error('Ya existe una cita a esa hora en esta instalación.');
   if((await opcional(paths[1],[])).datos.some(i=>i.evento===prev?.id))throw Error('La cita ya tiene informe.');
   const nuevo={...v,id:prev?.id||crypto.randomUUID(),centro:x.id,nombre:x.nombre};
   await grabar(paths[0],ag,[...ag.datos.filter(a=>a.id!==nuevo.id),nuevo]);centro=x.id;listado();return 'Fecha guardada en la agenda.'
  },true);btn(form,'Volver',()=>{if(salir())listado()})
 }

 async function editarInforme(a,prev,aprob){
  if(prev?.estado==='enviado'&&prev.id!==aprob?.informe.id){vista(prev,main);return 'Pendiente de aprobación en Gatera.'}
  const x=inst.find(z=>z.id===a.centro);
  if(!x)throw Error('Instalación no disponible.');
  const m=prev?.modelo||mod,ident=await identidad();
  if(!ident)throw Error('No hay técnico vinculado en Gatera.');
  const nombre=ident.nombre.toUpperCase()==='ALS'?'Ángel M. de Llaguno':ident.nombre;
  const logo=await obtenerLogo(client);
  const base=prev?.valores||{centro:a.nombre,codigo:x.codigo||'',direccion:x.direccion||'',contacto:x.telefono||x.correo||'',localidad:x.localidad||'',cp:x.cp||'',director:x.nombreDireccion||'',lugar:x.localidad||'',emision:hoy()};
  main.replaceChildren();poner(main,'h4',a.nombre+' · '+fechaES(a.fecha)+' · '+a.hora);
  poner(main,'small','* Campo obligatorio para enviar. Técnico · '+nombre);
  const form=poner(main,'form');form.onsubmit=e=>e.preventDefault();
  let plantas;
  function nuevaPlanta(row=['','','']){
   const box=poner(plantas,'div','','gridS');['Planta','Tiempo controlado','N.º de evacuados'].forEach((l,i)=>{const a=campo(box,'pl'+i,l,i===2?'number':'text',row[i]);a.required=true});
   btn(box,'Quitar planta',()=>{box.remove();dirty=true})
  }
  secciones.forEach(([title,fields],i)=>{
   const part=poner(form,'fieldset');poner(part,'h4',title);inputGrupo(part,fields,base,m);
   if(i===1){plantas=poner(part,'div');for(const row of prev?.plantas||[])nuevaPlanta(row);btn(part,'Añadir planta',()=>{if(plantas.children.length>=10)throw Error('Máximo de diez plantas en este modelo.');nuevaPlanta();dirty=true})}
  });
  const acciones=fila(form),preview=poner(form,'div');
  function recoger(estado){
   const valores=Object.fromEntries(new FormData(form));for(const k of ['pl0','pl1','pl2'])delete valores[k];
   const filas=Array.from(plantas.children,row=>Array.from(row.querySelectorAll('input'),i=>i.value.trim()));
   if(estado==='enviado'){
    if(!form.reportValidity()||[...form.elements].some(e=>e.required&&!e.value.trim()))throw Error('Revisa los campos obligatorios.');
    if(valores.emision<a.fecha)throw Error('La fecha del informe es anterior al simulacro.');
    if(+valores.dm>+valores.menores||+valores.dp>+valores.docentes + +valores.servicios)throw Error('Comprueba los recuentos de movilidad reducida.');
   }
   return {id:crypto.randomUUID().replaceAll('-',''),evento:a.id,centro:x.id,nombre:a.nombre,fecha:a.fecha,hora:a.hora,estado,tecnico:nombre,modelo:m,preguntas:m.preguntas,logo,plantas:filas,valores:{...valores,fecha:a.fecha,hora:a.hora}}
  }
  async function guardarInforme(estado){
   const r=recoger(estado);
   if(estado==='enviado')documentoSim124(r);
   if((await leer(paths[0])).rev!==ag.rev)throw Error('La agenda cambió. Vuelve a abrir la cita.');
   await grabar(paths[1],inf,[...inf.datos.filter(i=>i.evento!==a.id),r]);dirty=false;
   if(estado==='enviado'){tab=1;await inicio();return 'Informe enviado a la Gatera para aprobación.'}
   return 'Borrador guardado en Dropbox.'
  }
  btn(acciones,'Guardar borrador',()=>guardarInforme('borrador'));
  btn(acciones,'Vista previa',()=>vista(recoger('borrador'),preview));
  btn(acciones,'Enviar a la Gatera',()=>guardarInforme('enviado'),true);
  btn(acciones,'Volver',()=>{if(salir())listado()})
 }
 function mostrarPDF(pdf,p,firmado=false){
  if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
  root.querySelector('.pdfSim')?.remove();const d=poner(p,'div','','pdfSim');
  const a=poner(d,'a',firmado?'Descargar informe firmado':'Abrir vista previa');a.href=url;a.target='_blank';a.rel='noopener';if(firmado)a.download='Informe_simulacro.pdf';
  const frame=poner(d,'iframe');frame.title='Informe de simulacro';frame.src=url;d.scrollIntoView({block:'start'})
 }
 function vista(r,p){mostrarPDF(documentoSim124(r),p)}
 async function descargar(aprob,card){
  const r=aprob.informe;
  if(await huella(r)!==aprob.declaracion.huella)throw Error('El informe ha cambiado desde su aprobación.');
  msg.textContent='Solicitando la firma del informe…';
  const res=await pedirFirma({tipo:'simulacro124',consultora:coId,codigo:String(client.codigo),centro:r.centro,evento:r.evento,revision:r.id},aprob.certificado);
  if(res.estado!=='firmado')throw Error(res.detalle||'No se ha podido firmar el informe.');
  mostrarPDF(res.pdf,card,true);return 'Informe firmado electrónicamente.'
 }
 async function pendientes(){
  const zone=poner(main,'div');poner(zone,'h4','Revisión de informes');
  const cs=(await leer('01_CONSULTORAS.json')).datos.consultoras.filter(x=>x.nombre&&x.id);
  const coSel=selector(zone,'Consultora',cs.map(x=>[x.id,x.nombre]),coId);
  const panelC=poner(zone,'div');
  async function clientes(){
   panelC.replaceChildren();coId=coSel.value;if(!coId)return;
   const clientes=(await leer(maestro(coId))).datos.clientes.filter(x=>x.activo!==false);
   const sel=selector(panelC,'Cliente',clientes.map(c=>[String(c.codigo),c.nombre]),String(client?.codigo||''));
   const list=poner(panelC,'div');
   async function ver(){
    list.replaceChildren();client=clientes.find(x=>String(x.codigo)===sel.value);if(!client)return;
    await carga();
    const env=inf.datos.filter(i=>i.estado==='enviado'&&!pub.datos.some(p=>p.informe.id===i.id));
    if(!env.length)poner(list,'p','Sin informes pendientes.');
    for(const r of env){
     const card=poner(list,'article');poner(card,'strong',fechaES(r.fecha)+' · '+r.nombre);
     const revisar=()=>{
      root.querySelectorAll('.accionesInforme').forEach(n=>n.remove());
      vista(r,card);const opciones=fila(card);opciones.classList.add('accionesInforme');
      btn(opciones,'Devolver a Profesionales',async()=>{await grabar(paths[1],inf,inf.datos.map(i=>i.id===r.id?{...i,estado:'borrador'}:i));await ver()});
      if(tecnico()){const aprobar=async()=>{
       const ident=await identidad();if(!ident?.publica||Date.now()>ident.fin)throw Error('Comprueba el certificado del técnico.');
       const declaracion={accion:tituloAccion,fecha:new Date().toISOString(),ruta:paths[2],centro:r.centro,evento:r.evento,revision:r.id,huella:await huella(r)};
       root.inert=false;let secreto;try{({secreto}=await pedir())}finally{root.inert=true}
       const valor=await firmarLocal(ident.id,secreto,bytesSim(declaracion));await validarLocal(ident.publica,valor,bytesSim(declaracion));
       if(!tecnico()||(await leer(paths[1])).rev!==inf.rev)throw Error('La propuesta ha cambiado. Revisa de nuevo el informe.');
       const registro={informe:r,declaracion,certificado:ident.certificado,firma:{tipo:'RitaQ-ALS-1',valor}};
       await grabar(paths[2],pub,[...pub.datos.filter(i=>i.informe.evento!==r.evento),registro]);
       await ver();return 'Conformidad registrada. Informe disponible en Usuarios.'
      };
      btn(opciones,'Aprobar informe',aprobar,true);
      const arriba=fila(card);arriba.classList.add('accionesInforme');
      card.insertBefore(arriba,card.querySelector('.pdfSim'));
      btn(arriba,'Aprobar informe',aprobar,true);
      }
      card.scrollIntoView({block:'start'});
     };
     btn(card,'Revisar informe',revisar);
     const enlace=poner(card,'a','Enlace directo');enlace.style.marginLeft='12px';
     enlace.href='#simulacros/'+encodeURIComponent(coId)+'/'+encodeURIComponent(client.codigo)+'/'+encodeURIComponent(r.id);
     if(destino===r.id){destino=null;revisar()}
    }
    if(destino){poner(list,'p',pub.datos.some(p=>p.informe.id===destino)?'Este informe ya está aprobado.':'Esta revisión ya no está pendiente.');destino=null}
   }
   sel.onchange=()=>run(ver);if(sel.value)await ver()
  }
  coSel.onchange=()=>run(async()=>{client=null;await clientes()});if(coSel.value)await clientes()
 }
 await run(inicio)
}

const preguntas=[
'¿Se han utilizado las orientaciones de la Comunidad de Madrid sobre evacuación de personas con discapacidad en centros educativos públicos?',
'¿Se han identificado las necesidades de evacuación de las personas con discapacidad o movilidad reducida?',
'¿Se han identificado los medios disponibles para su evacuación?',
'¿Se ha constituido un equipo de ayuda para su evacuación?',
'¿Se han identificado las aulas y demás lugares en los que se encuentran habitualmente las personas con dificultades de movimiento?',
'¿Se han previsto los medios de evacuación y se ha asignado previamente a las personas responsables?',
'¿Se han previsto procedimientos para comunicar la emergencia a personas con limitaciones sensoriales?',
'¿Se conocían el equipo de ayuda, su localización y las acciones que debía realizar?',
'¿Eran adecuados los puntos de reunión y los recorridos de evacuación previstos?',
'¿Se han previsto medios y procedimientos de transporte para personas heridas o con discapacidad?',
'¿Se ha comprobado la evacuación de todas las personas y se ha prestado a cada una la ayuda adecuada?'];
const sn=['Sí','No'],med=['Sí','No','No existe'];
const agenda=[['fecha','Fecha del simulacro','date'],['hora','Hora','time'],['nota','Observaciones de agenda','area',true]];
const secciones=[
['Centro y convocatoria',[['centro','Denominación del centro'],['codigo','Código'],['direccion','Dirección'],['contacto','Teléfono / correo electrónico'],['niveles','Niveles educativos'],['localidad','Localidad'],['cp','Código postal'],['director','Director/a'],['lugar','Lugar de emisión'],['emision','Fecha del informe','date'],['plan','Programado según el Plan de Autoprotección',sn],['colaboracion','Participación de los docentes',['Buena','Media','Baja']],['obs1','Observaciones','area',true]]],
['Tiempos reales de evacuación',[['tiempo','Tiempo total del centro'],['evacuados','N.º de evacuados','number'],['recuento','Tiempo hasta el punto de reunión y recuento'],...['Menores','Docentes','Servicios','Invitados','Menores con discapacidad o movilidad reducida','Personal con discapacidad o movilidad reducida'].map((l,i)=>[['menores','docentes','servicios','invitados','dm','dp'][i],l,'number']),['obs2','Observaciones de evacuación','area',true],['comportamiento','Comportamiento de los menores',['Bueno','Regular','Malo']],['obs3','Observaciones del comportamiento','area',true]]],
['Vías de evacuación',[['capacidad','Capacidad',['Suficiente','Insuficiente']],['interferencias','Interferencias entre plantas',sn],['obstaculos','Obstáculos en las vías de evacuación',sn],['estrechos','Estrechamientos peligrosos',sn],['obs4','Observaciones de las vías','area',true]]],
['Medios de emergencia y suministros',[...['Sistemas de alarma','Alumbrado de emergencia','Escaleras de emergencia','Corte de gas','Corte de electricidad','Corte de gasóleo','Corte de agua'].map((l,i)=>['medio'+i,l,med]),['obs5','Observaciones de los medios','area',true]]],
['Incidentes no previstos',[['incidentes','Incidentes','area'],['dano0','Accidentes de personas'],['dano1','Deterioros en el edificio'],['dano2','Deterioros en el mobiliario']]],
['Balance general',[['balance','Balance general del simulacro'],['conclusiones','Conclusiones','area'],['pedagogicas','Conclusiones pedagógicas'],['general','Balance general'],['sugerencias','Sugerencias','area']]],
['Discapacidad o movilidad reducida',preguntas.flatMap((l,i)=>[['q'+i,l,sn],['o'+i,'Observaciones '+(i+1),'area',true]])]];
const modelo={version:1,preguntas,ayuda:{},obligatorios:[]};
const tituloAccion='Conformidad del informe de simulacro de evacuación · RitaQ 124';

function documentoSim124(r,firmado=false,fecha=''){
const enc=s=>new TextEncoder().encode(s);
function unir(...xs){
 const a=xs.map(x=>typeof x==='string'?enc(x):x),b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));
 let i=0;for(const x of a){b.set(x,i);i+=x.length;}return b;
}
const num=n=>String(Math.round(n*100)/100);
const ref=i=>i+' 0 R',h4=n=>n.toString(16).padStart(4,'0');
const corregir=s=>String(s??'').normalize('NFC').replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-0x2080)).replace(/[\u200b\ufeff]/g,'').replace(/[▪●]/g,'•').replace(/[–—−‑‐]/g,'-').replace(/\s/g,' ').replace(/\u00ad/g,'').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl');
function glifo(c){if(!tipos[c])throw Error('Carácter no disponible en tecnico.ttf · '+c+' (U+'+h4(c.codePointAt(0))+')');return tipos[c];}
const ancho=(s,z)=>[...corregir(s)].reduce((a,c)=>a+glifo(c)[1],0)*z/1000;
const cod=s=>[...corregir(s)].map(c=>h4(glifo(c)[0])).join('');
function lineas(s,w,z){
 const a=[];
 for(const p of String(s??'').split(/\r?\n/)){
  let l='';
  for(const t of corregir(p).trim().split(/ +/)){
   if(l&&ancho(l+' '+t,z)>w){a.push(l);l='';}
   if(l)l+=' ';
   for(const c of t){if(ancho(l+c,z)>w){a.push(l);l='';}l+=c;}
  }
  a.push(l);
 }
 return a;
}
const ini='0 .125 .376',teal='0 .42 .45',red='.71 .035 .11';
function txt(s,x,y,z=12,color=ini,vertical=false){
 return 'BT /F '+z+' Tf '+color+' rg '+(vertical?'0 1 -1 0':'1 0 0 1')+' '+num(x)+' '+num(y)+' Tm <'+cod(s)+'> Tj ET\n';
}
function justificado(s,x,y,z,w,ultimo,color=ini){
 const partes=s.split(' '),n=partes.length-1;
 if(ultimo||!n)return txt(s,x,y,z,color);
 const ajuste=num((ancho(s,z)-w)*1000/z/n);
 const trozos=partes.map((t,i)=>'<'+cod(t+(i<n?' ':''))+'>').join(' '+ajuste+' ');
 return 'BT /F '+z+' Tf '+color+' rg 1 0 0 1 '+num(x)+' '+num(y)+' Tm ['+trozos+'] TJ ET\n';
}
const rect=(x,y,w,h,stroke,fill='1 1 1')=>'q '+fill+' rg '+stroke+' RG .65 w '+[x,y,w,h].map(num).join(' ')+' re B Q\n';
const flujo=(b,k='')=>unir('<< '+k+' /Length '+b.length+' >>\nstream\n',b,'\nendstream');
function fuente(add){
 const raw=bin(atob(ttf));
 const file=add(flujo(raw,'/Length1 '+raw.length));
 const desc=add('<< /Type /FontDescriptor /FontName /Tecnico /Flags 32 /FontBBox [-500 -500 1800 1600] /ItalicAngle 0 /Ascent 1020 /Descent -240 /CapHeight 710 /StemV 70 /FontFile2 '+ref(file)+' >>');
 const map=new Map();for(const [c,[id,w]] of Object.entries(tipos))map.set(id,[c,w]);
 const widths=[...map].map(([id,[,w]])=>id+' ['+w+']').join(' ');
 const sub=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Tecnico /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+ref(desc)+' /CIDToGIDMap /Identity /W ['+widths+'] >>');
 let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin begincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /TecnicoUnicode def /CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
 const pares=[...map].map(([id,[c]])=>'<'+h4(id)+'> <'+h4(c.charCodeAt(0))+'>');
 while(pares.length){const a=pares.splice(0,90);cmap+=a.length+' beginbfchar\n'+a.join('\n')+'\nendbfchar\n';}
 const unicode=add(flujo(enc(cmap+'endcmap CMapName currentdict /CMap defineresource pop end end')));
 return add('<< /Type /Font /Subtype /Type0 /BaseFont /Tecnico /Encoding /Identity-H /DescendantFonts ['+ref(sub)+'] /ToUnicode '+ref(unicode)+' >>');
}

function codigoBarras(id){
 const patterns=[0x034,0x121,0x061,0x160,0x031,0x130,0x070,0x025,0x124,0x064,0x109,0x049,0x148,0x019,0x118,0x058,0x094];
 let y=151;for(const c of '*'+id.slice(0,20).toUpperCase()+'*'){let n=patterns['0123456789ABCDEF*'.indexOf(c)];for(let j=8;j>=0;j--){const h=n&(1<<j)?3:1.28;if(!(j%2))s+=red+' rg 43 '+num(y)+' 9 '+h+' re f\n';y+=h}y+=1.28}
}
const obj=[null,null,null],add=b=>obj.push(b)-1,font=fuente(add),ids=[];
const v=r.valores,q=r.preguntas,negro='0 0 0',f=s=>s.split('-').reverse().join('/');
const logo=r.logo?add(flujo(bin(atob(r.logo.jpg)),'/Type /XObject /Subtype /Image /Width '+r.logo.w+' /Height '+r.logo.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode')):0;
let s='';
function pagina(){
 s='q 1.0705 0 0 1.07247 0 0 cm 0.65 w 0 G\n';
 if(logo){const k=Math.min(70/r.logo.w,23/r.logo.h),w=k*r.logo.w,h=k*r.logo.h;s+='q '+num(w)+' 0 0 '+num(h)+' '+num(503-w)+' 737 cm /L Do Q\n';}
}
function cerrar(){
 const content=add(flujo(enc(s+'Q\n')));
 ids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /Font << /F '+ref(font)+' >> '+(logo?'/XObject << /L '+ref(logo)+' >>':'')+' >> /Contents '+ref(content)+' >>'));
}
function box(x,y,w,h){s+=[x,785-y-h,w,h].map(num).join(' ')+' re S\n'}
function linea(x,y,X,Y){s+=[x,785-y].map(num).join(' ')+' m '+[X,785-Y].map(num).join(' ')+' l S\n'}
function t(x,y,a,w=430,z=10,center=false){
 a=String(a??'');if(!a)return;
 z=Math.min(z,w*1000/(ancho(a,1000)||1));if(z<7)throw Error('Texto demasiado largo para la línea «'+a.slice(0,40)+'».');
 s+=txt(a,x+(center?(w-ancho(a,z))/2:0),785-y,z,negro);
}
function multi(x,y,a,w,h,z=10){
 if(!a)return;
 for(;z>=7;z-=.25){const ls=lineas(a,w,z);if(ls.length*z*1.22<=h){ls.forEach((l,i)=>t(x,y+z+i*z*1.22,l,w,z));return;}}
 throw Error('El texto no cabe en la página '+(ids.length+1)+' · '+a.slice(0,48));
}
function check(x,y,b){box(x,y-6,6,6);if(b){linea(x,y-6,x+6,y);linea(x,y,x+6,y-6)}}
function opciones(y,label,k,x,opts,xx){t(73,y,label,x-78);opts.forEach((o,i)=>{const a=xx[i];check(a,y,v[k]===o);t(a+10,y,o,(xx[i+1]||501)-a-11,9.5)})}
function firmas(y){t(67,y,'DIRECTOR/A: '+v.director);t(67,y+54,'FDO. TÉCNICO/A: '+r.tecnico);t(67,y+68,'T. S. en PRL (Seguridad)')}
pagina();
t(67,50,'ANEXO III',436,11,true);t(67,77,'INFORME DE SIMULACRO DE EVACUACIÓN',436,12,true);
box(67,97,436,85);
['DENOMINACIÓN DEL CENTRO: '+v.centro,'DIRECCIÓN: '+v.direccion,'TELÉFONO/E-MAIL: '+v.contacto,'NIVELES EDUCATIVOS: '+v.niveles,'CÓDIGO: '+v.codigo].forEach((a,i)=>t(72,109+i*15.5,a,425));
box(67,198,436,88);t(73,212,'Fecha del simulacro: '+f(v.fecha)+' · '+v.hora);
const sn=['Sí','No'],med=['Sí','No','No existe'];
opciones(227,'Se ha programado siguiendo el Plan de Autoprotección:','plan',432,sn,[432,466]);
opciones(244,'Participación y colaboración de los docentes','colaboracion',356,['Buena','Media','Baja'],[356,407,457]);
t(73,264,'OBSERVACIONES:');multi(73,268,v.obs1,424,17);
box(68,300,435,318);t(73,314,'TIEMPOS REALES DE LA EVACUACIÓN');
const rows=[['Planta','Tiempo controlado','N.º de evacuados'],['Total del centro',v.tiempo,v.evacuados],...r.plantas];
let y=321;const dh=Math.min(16,123/rows.length);
if(dh<10)throw Error('El modelo admite hasta diez plantas.');
rows.forEach(row=>{[73,190,348].forEach((x,i)=>{const w=[117,158,149][i];box(x,y,w,dh);t(x+4,y+dh*.73,row[i],w-7,Math.min(9,dh*.8))});y+=dh});
t(73,y+14,'Tiempo hasta el punto de reunión y recuento: '+v.recuento);
t(73,y+30,'Participantes: Menores: '+v.menores+' · Docentes: '+v.docentes+' · Servicios: '+v.servicios+' · Invitados: '+v.invitados);
t(73,y+46,'Discapacidad o movilidad reducida: Menores: '+v.dm+' · Personal: '+v.dp);
t(73,y+63,'OBSERVACIONES:');multi(73,y+66,v.obs2,424,529-y-66);
linea(68,530,503,530);opciones(544,'COMPORTAMIENTO DE LOS MENORES:','comportamiento',343,['Bueno','Regular','Malo'],[343,394,457]);t(73,572,'OBSERVACIONES:');multi(73,577,v.obs3,423,38);
const aviso="COPIA NO CONTROLADA. Este documento corresponde a la revisión indicada. Una copia descargada no se actualiza al cambiar los datos. Esta indicación no implica que sea un borrador ni que carezca de validez. Consulta en RitaQ la versión vigente.";const ls=lineas(aviso,418,9.5);s+=rect(67,785-640-14-ls.length*12,436,14+ls.length*12,ini,'.95 .98 1');ls.forEach((l,i)=>s+=justificado(l,76,785-657-i*12,9.5,418,i===ls.length-1,ini));
s+=rect(19,142,37,502,red)+txt(firmado?'FIRMADO ELECTRÓNICAMENTE · '+r.tecnico+' · '+fecha:'VISTA PREVIA · SIN FIRMA ELECTRÓNICA',29,149,8.5,red,true);
if(firmado){s+=txt('Certificado emitido por la FNMT · Revisión '+r.id.slice(0,12),39,149,8.5,red,true);codigoBarras(r.id)}
cerrar();pagina();
box(67,99,436,173);opciones(112,'CAPACIDAD DE LAS VÍAS DE EVACUACIÓN:','capacidad',322,['Suficiente','Insuficiente'],[322,405]);
['Se han producido interferencias entre las diferentes plantas:','Obstáculos en las vías de evacuación','Puntos o zonas con estrechamientos peligrosos:'].forEach((l,i)=>opciones(129+16.5*i,l,['interferencias','obstaculos','estrechos'][i],432,sn,[432,466]));
t(73,179,'OBSERVACIONES:');multi(73,184,v.obs4,424,85);
box(67,283,436,197);t(73,297,'MEDIOS DE EMERGENCIA');
['Sistemas de alarma','Alumbrado de emergencia','Escaleras de emergencia','Gas','Electricidad','Gasóleo','Agua'].forEach((l,i)=>opciones(i<3?313+i*17:419+(i-3)*17,l+':','medio'+i,356,med,[356,390,424]));
t(73,365,'OBSERVACIONES:');multi(73,368,v.obs5,424,20);linea(67,389,503,389);t(73,403,'Pudieron cortarse los suministros de:');
box(67,494,436,110);t(72,507,'INCIDENTES NO PREVISTOS:');multi(72,516,v.incidentes,426,41);
['Accidentes de personas: ','Deterioros en el edificio: ','Deterioros en el mobiliario: '].forEach((a,i)=>t(72,571+15*i,a+v['dano'+i],426));cerrar();pagina();
box(67,99,437,390);t(73,112,'BALANCE GENERAL DEL SIMULACRO');multi(73,113,v.balance,425,27);t(73,153,'CONCLUSIONES:');
multi(73,158,v.conclusiones+'\n\nCONCLUSIONES PEDAGÓGICAS: '+v.pedagogicas+'\nBALANCE GENERAL: '+v.general+'\nSUGERENCIAS: '+v.sugerencias,425,327);
firmas(519);cerrar();pagina();
['INFORME COMPLEMENTARIO SOBRE EL DESARROLLO DEL SIMULACRO ANUAL DE','EVACUACIÓN EN RELACIÓN CON LAS PERSONAS CON DISCAPACIDAD O MOVILIDAD','REDUCIDA'].forEach((a,i)=>t(67,108+i*13.5,a,436,10.4,true));
['CENTRO: '+v.centro,'CÓDIGO: '+v.codigo,'DIRECCIÓN: '+v.direccion,'LOCALIDAD: '+v.localidad].forEach((a,i)=>t(67,155+i*16,a,i===3?340:436));t(421,203,'C. POSTAL: '+v.cp,84);
const xs=[67,89,322,348,373,503];y=217;
function fila(h){linea(67,y,503,y);xs.forEach(x=>linea(x,y,x,y+h));y+=h}
['CUESTIONARIO','SÍ','NO','OBSERVACIONES'].forEach((l,i)=>t(xs[i+1]+4,228,l,123,8.5));fila(16);
q.forEach((a,i)=>{let h=[36,26,26,26,36,26,26,26,26,26,26][i];t(71,y+10,String(i+1),14,8.5);multi(94,y+1,a,223,h-1,8.4);check(327,y+9,v['q'+i]==='Sí');check(353,y+9,v['q'+i]==='No');multi(378,y+1,v['o'+i],120,h-1,8.3);fila(h)});linea(67,y,503,y);
t(67,560,v.lugar+', '+f(v.emision),436,10,true);firmas(581);cerrar();
 obj[1]='<< /Type /Catalog /Pages 2 0 R >>';
 obj[2]='<< /Type /Pages /Count '+ids.length+' /Kids ['+ids.map(ref).join(' ')+'] >>';
 const partes=[enc('%PDF-1.7\n%âãÏÓ\n')],offsets=[];let total=partes[0].length;
 for(let i=1;i<obj.length;i++){
  offsets.push(total);const b=unir(i+' 0 obj\n',obj[i],'\nendobj\n');partes.push(b);total+=b.length;
 }
 partes.push(enc('xref\n0 '+obj.length+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+obj.length+' /Root 1 0 R >>\nstartxref\n'+total+'\n%%EOF\n'));
 return unir(...partes);
}

