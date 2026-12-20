import {panelTipos} from './tipos.js?v=75';
import {conLimite} from './emision.js?v=75';
import {el,boton,maestro} from '../profesionales/datos.js?v=16';
import {consultoras} from '../profesionales/identificacion.js?v=13';
import {tecnico,rutaCliente,opcional,catalogo,baseInstalaciones,sincronizar,aprobar,identidad} from './datos.js?v=116';
import {lector} from '../usuarios/lectura.js?v=73';

const host=document.getElementById('revisiones64');
const titulo=d=>[d.codigo,d.titulo].filter(Boolean).join(' · ');
if(!tecnico()){
 const pau=document.getElementById('abrirPAU');
 if(pau){pau.disabled=true;pau.title='Autoprotección está reservada al TSPRL';}
}
if(host&&tecnico()){
 let parada=null;
 const detener=boton('Detener consulta',()=>parada?.abort());detener.hidden=true;
 const lista=el('div'),estado=el('p'),abrir=boton('Revisiones de Autoprotección',()=>{if(revisando){lista.hidden=false;lista.scrollIntoView({block:'start'});return;}lista.hidden=!lista.hidden;if(!lista.hidden&&!lista.children.length&&!trabajando&&!revisando)return buscar(true);});
 let trabajando=false,revisando=false,alta=false,actualizar=false;
 const estadoVisible=()=>{host.hidden=!!document.querySelector('.tiles')?.hidden;};
 const menu=document.querySelector('.tiles');
 if(menu){new MutationObserver(estadoVisible).observe(menu,{attributes:true,attributeFilter:['hidden']});estadoVisible();}
 const registro=el('div'),acuse=el('p'),resumen=el('p');
 acuse.setAttribute('role','status');acuse.style.fontWeight='bold';
 const fecha=f=>new Date(f).toLocaleString('es-ES');
 const tituloBandeja='Revisiones de Autoprotección';
 const alerta=el('section');
 alerta.setAttribute('role','alert');
 alerta.style.cssText='background:rgba(193,36,49,.09);border:1px solid #af2336;color:#852033;padding:10px;margin-bottom:12px;overflow-wrap:anywhere';
 alerta.hidden=true;
 host.append(alerta,registro,acuse,resumen);
 function opcionesRevision(destino,a){
   if(a.ambito!=='Gatera'){
     destino.append(boton('Revisar aportaciones · '+a.nombre,()=>revisar(a)));
     return;
   }
   const grupos=new Map();
   for(const item of a.cambios){
     const key=(item.riesgo?'riesgos:':'elemento:')+item.doc.id;
     if(!grupos.has(key))grupos.set(key,[]);
     grupos.get(key).push(item);
   }
   for(const cambios of grupos.values()){
     const {doc,riesgo}=cambios[0];
     const etiqueta=(riesgo?'Riesgos ('+cambios.length+') · ':'')+titulo(doc);
     const seleccion={...a,cambios,origenGuardado:true,nombre:'Gatera · '+etiqueta};
     destino.append(boton('Revisar '+etiqueta,()=>revisar(seleccion)));
   }
 }
 function notificar(avisos,errores){
   alerta.hidden=!avisos.length&&!errores.length;
   alerta.replaceChildren();
   if(avisos.length){
    alerta.append(el('strong','Tienes contenido de Autoprotección que revisar'));
    for(const a of avisos){
     const n=a.cambios.filter(i=>i.riesgo).length;
     alerta.append(el('div',a.nombre+' · Elementos: '+(a.cambios.length-n)+' · Riesgos: '+n));
    }
    for(const a of avisos)opcionesRevision(alerta,a);
   }
   if(errores.length)alerta.append(el('div','Comprobación incompleta. '+errores.join(' / ')),boton('Reintentar consulta',()=>buscar(true)));
 }
 async function configurar(){
   const ident=await conLimite(identidad());
   registro.replaceChildren(el('strong','Certificado del técnico de prevención'));
   if(ident){
    const dias=Math.ceil((ident.fin-Date.now())/86400000);
    const txt=el('p',ident.nombre+' · '+(dias<=0?'Caducado el ':'Válido hasta el ')+new Date(ident.fin).toLocaleDateString('es-ES')+' · '+ident.certificado.slice(0,16));
    if(dias<=30)txt.style.color='#a00020';
    registro.append(txt,el('small','Certificados registrados · '+ident.lista.length+' · Se conservan las conformidades anteriores.'));
   }
   registro.append(el('p',ident?.publica?'Conformidad de datos disponible con tu clave de aprobación.':'La clave de aprobación debe vincularse mediante el procedimiento privado de certificado.'));
   registro.append(el('p','Los planes se firman al solicitarlos cuando el motor está activo. Los PDF pendientes o con error se entregan igualmente.'),panelTipos());
   if(!ident)registro.append(el('p','Certificado técnico sin vincular.'));

 }

 lista.hidden=true;estado.setAttribute('role','status');
 host.append(el('style',`
 #revisiones64{color:#002060;text-align:left;overflow-wrap:anywhere}
 #revisiones64 button{margin:4px;padding:8px 12px;width:auto;height:auto;color:#602682;border:1px solid #7030a0;background:#7030a023;font:inherit;cursor:pointer}
 #revisiones64 button:disabled{opacity:.55;cursor:default}
 #revisiones64 details{margin:8px 0;max-width:100%}
 #revisiones64 select,#revisiones64 input:not([type=checkbox]){max-width:100%;margin:4px;padding:7px;box-sizing:border-box;font:inherit;color:#002060;background:white;border:1px solid #008b95;border-radius:4px}
 #revisiones64 input[type=checkbox]{width:auto;margin:5px}
 #revisiones64 article{padding:10px 0;border-top:1px solid #008b95}
 #revisiones64 img{display:block;max-width:100%;margin:auto}
 #revisiones64 table{margin:auto;max-width:100%;border-collapse:collapse}
 #revisiones64 td{border:1px solid #abc;padding:4px}
 #revisiones64 summary{padding:7px;background:#008b9526;cursor:pointer}
 #revisiones64 [hidden]{display:none!important}
 #revisiones64 p{margin:6px 0}
 `),abrir,boton('Actualizar avisos',()=>{if(revisando){lista.hidden=false;lista.scrollIntoView({block:'start'});return;}if(parada){actualizar=true;parada.abort();return;}return buscar(true);}),detener,estado,lista,el('small','Estos avisos corresponden al contenido técnico, no a solicitudes de PDF.'));
 function mostrar(p,items){
   const lectura=lector(p);
   let anterior;
   for(const {doc,riesgo:f} of items){
     if(anterior!==doc){
       p.append(el('h4',[titulo(doc),doc.revision,doc.fecha,doc.responsable].filter(Boolean).join(' · ')));
       anterior=doc;
     }
     if(f)p.append(el('p',[f.nombre,f.descripcion,'Ig '+(f.ig||'—')+' × Ip '+(f.ip||'—'),f.medidas].filter(Boolean).join(' · ')));
     else lectura.mostrar({...doc,evaluaciones:[],herramientas:[]},null,true);
   }
 }
 async function revisar(a){
   if(alta||trabajando||revisando||!tecnico()){estado.textContent='Termina la operación en curso antes de revisar.';return;}
   revisando=true;lista.hidden=false;alerta.hidden=true;lista.replaceChildren();
   estado.textContent='En revisión · '+a.nombre;
   const comun=a.ambito==='Gatera';
   lista.append(boton('Volver sin aprobar',()=>{revisando=false;return buscar(true);}),el('h3',a.nombre));
   lista.tabIndex=-1;lista.focus({preventScroll:true});lista.scrollIntoView({block:'start'});
   if(!comun)lista.append(el('p',[a.x.codigo,a.x.direccion].filter(Boolean).join(' · ')));
   try{
     if(a.anterior){
       const previo=el('details');previo.append(el('summary','Comparar con los datos anteriores'));
       for(const {doc,riesgo} of a.cambios){
         const d=a.anterior.plan.elementos.find(y=>y.id===doc.id);
         if(!d)continue;
         const f=riesgo&&d.evaluaciones?.flatMap(e=>e.filas).find(f=>f.id===riesgo.id);
         if(!riesgo||f)mostrar(previo,[{doc:d,riesgo:f}]);
       }
       lista.append(previo);
     }
     const nuevo=el('article');lista.append(nuevo);
     mostrar(nuevo,a.cambios);
     const imagenes=Array.from(nuevo.querySelectorAll('img'));
     if(imagenes.some(im=>!im.getAttribute('src')))throw Error('Hay una imagen sin contenido. Revisa los planos.');
     await Promise.all(imagenes.map(im=>im.decode()));
     const ident=await conLimite(identidad());
     if(!ident)throw Error('Vuelve a la bandeja y vincula primero tu certificado.');
     if(!ident.publica)throw Error('Falta vincular la clave de aprobación de RitaQ.');
     if(!lista.contains(nuevo))return;
     const aviso=el('p',comun?'Solo se firma la selección mostrada. Los demás contenidos pendientes quedan sin aprobar.':'Solo se firman las aportaciones mostradas para esta instalación.');
     const ok=boton(comun?'Firmar '+(a.cambios[0].riesgo?'riesgos de ':'')+a.cambios[0].doc.codigo:'OK · Firmar aportaciones',async()=>{
       if(trabajando||!tecnico()||!lista.contains(nuevo)||!confirm('¿Confirmas la revisión de '+a.nombre+'?'))return;
       const protegerSalida=e=>{e.preventDefault();e.returnValue='';};
       window.addEventListener('beforeunload',protegerSalida);
       trabajando=true;lista.inert=true;aviso.textContent='Firma en curso. Mantén abierta la página hasta que se confirme el guardado en Dropbox.';
       try{
         acuse.textContent='';
         await aprobar(a,ident);revisando=false;lista.replaceChildren();acuse.scrollIntoView?.({block:'center'});
         acuse.textContent='Guardado enviado. Comprobando la firma en Dropbox…';
       }catch(e){aviso.textContent=e.message;acuse.textContent='No se ha podido confirmar la firma. '+e.message;}
       finally{trabajando=false;lista.inert=false;if(revisando)window.removeEventListener('beforeunload',protegerSalida);}
       if(!revisando)try{await buscar(true,a);}finally{window.removeEventListener('beforeunload',protegerSalida);}
     });
     lista.append(aviso,ok);
   }catch(e){lista.append(el('p','No se puede aprobar. '+e.message));}
 }
 async function buscar(manual=false,firmado=null){
   if(alta||trabajando||revisando||!tecnico()||document.hidden&&!manual)return;
   trabajando=true;alerta.inert=true;abrir.textContent=tituloBandeja+' · Comprobando…';lista.inert=true;
   estado.textContent='Consultando revisiones…';
   const avisos=[],fallos=[];
   const control=new AbortController(),signal=control.signal;
   parada=control;detener.hidden=false;
   const limite=setTimeout(()=>control.abort(),180000);
   function acotar(tarea,ms,etapa,local){
     return new Promise((ok,fallo)=>{
      let timer;
      const fin=(fn,v)=>{clearTimeout(timer);signal.removeEventListener('abort',cancelar);fn(v);};
      const cancelar=()=>{local?.abort();fin(fallo,Error(etapa+' · consulta interrumpida'));};
      signal.addEventListener('abort',cancelar,{once:true});
      timer=setTimeout(()=>{local?.abort();fin(fallo,Error(etapa+' · sin respuesta en '+ms/1000+' s'));},ms);
      tarea.then(v=>fin(ok,v),e=>fin(fallo,e));
      if(signal.aborted)cancelar();
     });
   }
   try{
     estado.textContent='Comprobando contenido común…';
     const g=await acotar(catalogo(),25000,'Contenido común').catch(async e=>{fallos.push(e.message);estado.textContent='Comprobando las instalaciones de forma independiente…';return acotar(baseInstalaciones(),20000,'Firmas vigentes');});
     const fechas=[...g.comunes.values()].sort();
     resumen.textContent=(g.cambios.length?'Gatera · '+g.cambios.length+(g.cambios.length===1?' contenido sin conformidad':' contenidos sin conformidad'):fechas.length?'Gatera · Contenido común firmado':'Gatera · Sin contenido para revisar')+
       (fechas.length?' · Última firma verificada en Dropbox el '+fecha(fechas.at(-1)):'');
     if(firmado?.ambito==='Gatera'){
       acuse.textContent=firmado.cambios.every(i=>g.comunes.has('Gatera:'+i.clave))?'Firma verificada en Dropbox. Actualizando las instalaciones. Mantén abierta esta página.':'No se han podido verificar todos los contenidos firmados. Actualiza los avisos antes de repetir la firma.';
     }
     if(g.cambios.length)avisos.push(g);
     estado.textContent='Consultando consultoras…';
     const empresas=await acotar(consultoras(),12000,'Consultoras').catch(e=>{fallos.push(e.message);return [];});
     const trabajos=[],lecturas={};
     async function recorrer(items,fn){
       let indice=0;
       await Promise.all(Array.from({length:Math.min(3,items.length)},async()=>{
        while(!signal.aborted&&indice<items.length)await fn(items[indice++]);
       }));
     }
     await recorrer(empresas,async co=>{
       try{
        estado.textContent='Consultando clientes · '+co.nombre;
        const {datos}=await acotar(opcional(maestro(co.id),{clientes:[]}),12000,'Maestro de clientes');
        if(!Array.isArray(datos.clientes))throw Error('Registro incorrecto');
        for(const c of datos.clientes.filter(c=>c.activo!==false))trabajos.push({co,c});
       }catch(e){fallos.push(co.nombre+' · '+e.message);}
     });
     let hechos=0;
     const activos=new Set();
     const progreso=()=>{estado.textContent='Clientes comprobados · '+hechos+' de '+trabajos.length+' · '+[...activos].join(' / ');};
     await recorrer(trabajos,async({co,c})=>{
       const nombre=co.nombre+' · '+c.nombre;
       activos.add(nombre);progreso();
       const local=new AbortController();
       try{
        const r=await acotar(sincronizar(rutaCliente(co,c),co.id,g,local.signal,lecturas),60000,'Instalaciones',local);
        for(const a of r.lista)avisos.push({...a,co,nombre:nombre+' · '+a.x.nombre});
       }catch(e){fallos.push(nombre+' · '+e.message);}
       finally{hechos++;activos.delete(nombre);progreso();}
     });
     if(signal.aborted)fallos.push('Consulta detenida o límite de 180 s alcanzado. Clientes procesados · '+hechos+' de '+trabajos.length);
     avisos.sort((a,b)=>Number(b.ambito==='Gatera')-Number(a.ambito==='Gatera')||a.nombre.localeCompare(b.nombre,'es'));
     lista.replaceChildren();
     notificar(avisos,fallos);
     if(firmado||avisos.length===1)lista.hidden=false;
     if(!avisos.length)lista.append(el('p',fallos.length?'Hay instalaciones sin comprobar.':'No hay revisiones pendientes.'));
     for(const a of avisos){
       const fila=el('article'),n=a.cambios.filter(x=>x.riesgo).length;
       fila.append(el('strong',a.nombre),el('p','Elementos nuevos o modificados · '+(a.cambios.length-n)+' / Riesgos · '+n));
       if(a.espera===true)fila.append(el('p','También hay contenido común pendiente de firma.'));
       opcionesRevision(fila,a);lista.append(fila);
     }
     if(firmado?.ambito==='Gatera'&&firmado.cambios.every(i=>g.comunes.has('Gatera:'+i.clave))){
       acuse.textContent='Firma verificada en Dropbox. '+(fallos.length?'Hay instalaciones sin comprobar. Pulsa Actualizar avisos.':avisos.length?'Revisión terminada. Consulta los avisos pendientes.':'Instalaciones comprobadas. Ya puedes salir.');
     }
     if(firmado)acuse.scrollIntoView?.({block:'center'});
     if(firmado&&firmado.ambito!=='Gatera')try{
       const r=await acotar(opcional(firmado.ruta.replace('07_DOCUMENTACION_','09_PUBLICADAS_'),{firmas:[]}),10000,'Confirmación');
       const ok=r.datos.firmas.some(f=>f.declaracion.ambito===firmado.ambito&&firmado.cambios.every(i=>f.declaracion.claves.includes(i.clave)));
       acuse.textContent=ok?'Registro de firma guardado en Dropbox · '+firmado.nombre:'No se ha encontrado el registro de firma. Actualiza los avisos.';
     }catch(e){acuse.textContent='Sin confirmar. '+e.message+' · Actualiza antes de repetir la firma.';}
     abrir.textContent=tituloBandeja+' · '+(fallos.length?'Consulta incompleta':avisos.length+(avisos.length===1?' pendiente':' pendientes'));
     estado.textContent=fallos.length?'Sin comprobar · '+fallos.join(' / '):avisos.length?'Pendiente de revisión · '+avisos.map(x=>x.nombre).join(' / '):'Sin revisiones pendientes.';
   }catch(e){
     notificar(avisos,[e.message]);lista.replaceChildren();abrir.textContent=tituloBandeja+' · Sin verificar';
     resumen.textContent='';if(firmado)acuse.textContent='No se ha podido confirmar el resultado. Actualiza los avisos antes de repetir la firma.';
     estado.textContent='No se pudieron comprobar los avisos. '+e.message;
   }
   finally{alerta.inert=false;clearTimeout(limite);detener.hidden=true;parada=null;lista.inert=false;trabajando=false;if(actualizar&&!alta){actualizar=false;await buscar(true);}}
 }
 window.addEventListener('ritaq-conformidad',()=>{if(trabajando||alta)actualizar=true;else buscar(true);});
 configurar().then(()=>buscar(true)).catch(e=>{estado.textContent=e.message;notificar([],[e.message]);});setInterval(()=>buscar(),180000);
}
