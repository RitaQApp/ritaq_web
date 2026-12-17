import {conLimite} from './emision.js?v=73';
import {bandeja} from './bandeja.js?v=73';
import {panelPDF} from './pdf.js?v=72';
import {el,boton,maestro} from '../profesionales/datos.js?v=16';
import {pedir,abrirConClic} from './acceso.js?v=72';
import {consultoras} from '../profesionales/identificacion.js?v=13';
import {tecnico,rutaCliente,opcional,catalogo,sincronizar,prepararAutoFirma,aprobar,identidad,vincular} from './datos.js?v=73';
import {lector} from '../usuarios/lectura.js?v=73';

const host=document.getElementById('revisiones64');
const titulo=d=>[d.codigo,d.titulo].filter(Boolean).join(' · ');
if(!tecnico()){
 const pau=document.getElementById('abrirPAU');
 if(pau){pau.disabled=true;pau.title='Autoprotección está reservada al TSPRL';}
}
if(host&&tecnico()){
 const lista=el('div'),estado=el('p'),abrir=boton('Revisiones de Autoprotección',()=>{lista.hidden=!lista.hidden;if(!lista.hidden&&!lista.children.length&&!trabajando&&!revisando)return buscar(true);});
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
 function notificar(avisos,errores){
   alerta.hidden=!avisos.length&&!errores.length;
   alerta.replaceChildren();
   if(avisos.length){
    alerta.append(el('strong','Tienes contenido de Autoprotección que revisar'));
    for(const a of avisos){
     const n=a.cambios.filter(i=>i.riesgo).length;
     alerta.append(el('div',a.nombre+' · Elementos: '+(a.cambios.length-n)+' · Riesgos: '+n));
    }
    alerta.append(boton('Revisar ahora',()=>{lista.hidden=false;lista.scrollIntoView?.({block:'start'});}));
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
   const mensaje=el('p');mensaje.setAttribute('role','status');
   const botonAlta=boton(ident?'Renovar certificado':'Incorporar certificado',async()=>{
    if(alta)return;
    if(revisando){mensaje.textContent='Pulsa «Volver sin aprobar» para cerrar la revisión antes de cambiar el certificado.';return;}
    alta=true;botonAlta.disabled=true;
    try{
     mensaje.textContent='Abriendo el formulario…';
     const datos=await pedir(true,ident?.nombre||'',!!ident?.publica);
     mensaje.textContent='Cargando AutoFirma…';
     await prepararAutoFirma();
     await vincular(datos.nombre,datos.secreto,datos.prev,{ident,abrir:abrirConClic,progreso:t=>mensaje.textContent=t});
     mensaje.textContent='Certificado guardado. Actualizando la Gatera…';
     await configurar();actualizar=true;
    }catch(e){mensaje.textContent=e.message||'No se pudo completar el alta.';}
    finally{alta=false;botonAlta.disabled=false;}
    if(actualizar&&!trabajando){actualizar=false;await buscar(true);}
   });
   registro.append(botonAlta,mensaje,el('p','Para el alta y la renovación utiliza AutoFirma en el equipo que tiene el certificado. Después podrás aprobar datos desde el navegador con tu frase de firma.'));
   registro.append(bandeja(),panelPDF(ident));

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
 `),abrir,boton('Actualizar avisos',()=>buscar(true)),estado,lista);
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
   if(alta||trabajando||revisando||!tecnico())return;
   revisando=true;lista.replaceChildren();
   const comun=a.ambito==='Gatera';
   lista.append(boton('Volver sin aprobar',()=>{revisando=false;return buscar(true);}),el('h3',a.nombre));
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
     if(!ident.publica)await prepararAutoFirma();
     if(!lista.contains(nuevo))return;
     const aviso=el('p',comun?'Una firma para todo lo que ves aquí. Se reutiliza en cualquier instalación mientras el contenido sea idéntico.':'Solo se firman las aportaciones mostradas para esta instalación.');
     const ok=boton(comun?'Firmar novedades de la Gatera':'OK · Firmar aportaciones',async()=>{
       if(trabajando||!tecnico()||!lista.contains(nuevo)||!confirm('¿Confirmas la revisión de '+a.nombre+'?'))return;
       trabajando=true;lista.inert=true;aviso.textContent=ident.publica?'Esperando la firma…':'Esperando a AutoFirma…';
       try{
         acuse.textContent='';
         await aprobar(a,ident);revisando=false;lista.replaceChildren();acuse.scrollIntoView?.({block:'center'});
         acuse.textContent='Guardado enviado. Comprobando la firma en Dropbox…';
       }catch(e){aviso.textContent=e.message;acuse.textContent='No se ha podido confirmar la firma. '+e.message;}
       finally{trabajando=false;lista.inert=false;}
       if(!revisando)await buscar(true,a);
     });
     lista.append(aviso,ok);
   }catch(e){lista.append(el('p','No se puede aprobar. '+e.message));}
 }
 async function buscar(manual=false,firmado=null){
   if(alta||trabajando||revisando||!tecnico()||document.hidden&&!manual)return;
   trabajando=true;abrir.textContent=tituloBandeja+' · Comprobando…';lista.inert=true;
   estado.textContent='Consultando revisiones…';
   const avisos=[],fallos=[];
   const lento=setTimeout(()=>{estado.textContent='La consulta de revisiones de Autoprotección sigue en curso. Puedes gestionar el certificado por separado.';},25000);
   try{
     const g=await conLimite(catalogo(),90000);
     const fechas=[...g.comunes.values()].sort();
     resumen.textContent=(g.cambios.length?'Gatera · '+g.cambios.length+' contenidos sin conformidad':fechas.length?'Gatera · Contenido común firmado':'Gatera · Sin contenido para revisar')+
       (fechas.length?' · Última firma verificada en Dropbox el '+fecha(fechas.at(-1)):'');
     if(firmado?.ambito==='Gatera'){
       acuse.textContent=firmado.cambios.every(i=>g.comunes.has('Gatera:'+i.clave))?'Firma del contenido común verificada en Dropbox.':'No se han podido verificar todos los contenidos firmados. Actualiza los avisos antes de repetir la firma.';
     }
     if(g.cambios.length)avisos.push(g);
     const empresas=await conLimite(consultoras());
     for(const [pos,co] of empresas.entries()){
       estado.textContent='Comprobando revisiones · '+(pos+1)+' de '+empresas.length+' · '+co.nombre;
       let clientes;
       try{clientes=(await conLimite(opcional(maestro(co.id),{clientes:[]}))).datos.clientes;if(!Array.isArray(clientes))throw Error('Registro incorrecto');}catch{fallos.push(co.nombre);continue;}
       for(const c of clientes.filter(c=>c.activo!==false)){
         try{
           for(const a of (await sincronizar(rutaCliente(co,c),co.id,g)).lista)avisos.push({...a,co,nombre:[co.nombre,c.nombre,a.x.nombre].join(' · ')});
         }catch(e){fallos.push(co.nombre+' · '+c.nombre+' · '+e.message);}
       }
     }
     lista.replaceChildren();
     notificar(avisos,fallos);
     if(firmado||avisos.length===1)lista.hidden=false;
     if(!avisos.length)lista.append(el('p',fallos.length?'Hay instalaciones sin comprobar.':'No hay revisiones pendientes.'));
     for(const a of avisos){
       const fila=el('article'),n=a.cambios.filter(x=>x.riesgo).length;
       fila.append(el('strong',a.nombre),el('p','Elementos nuevos o modificados · '+(a.cambios.length-n)+' / Riesgos · '+n));
       if(a.espera===true)fila.append(el('p','También hay contenido común pendiente de firma.'));
       fila.append(boton(a.ambito==='Gatera'?'Revisar contenido común':'Revisar aportaciones',()=>revisar(a)));lista.append(fila);
     }
     if(firmado)acuse.scrollIntoView?.({block:'center'});
     if(firmado&&firmado.ambito!=='Gatera'){
       const r=await opcional(firmado.ruta.replace('07_DOCUMENTACION_','09_PUBLICADAS_'),{firmas:[]});
       const ok=r.datos.firmas.some(f=>f.declaracion.ambito===firmado.ambito&&firmado.cambios.every(i=>f.declaracion.claves.includes(i.clave)));
       acuse.textContent=ok?'Registro de firma guardado en Dropbox · '+firmado.nombre:'No se ha encontrado el registro de firma. Actualiza los avisos.';
     }
     abrir.textContent=tituloBandeja+' · '+(fallos.length?'Consulta incompleta':avisos.length+(avisos.length===1?' pendiente':' pendientes'));
     estado.textContent=fallos.length?'Sin comprobar · '+fallos.join(' / '):avisos.length?'Pendiente de revisión · '+avisos.map(x=>x.nombre).join(' / '):'Sin revisiones pendientes.';
   }catch(e){
     notificar(avisos,[e.message]);lista.replaceChildren();abrir.textContent=tituloBandeja+' · Sin verificar';
     resumen.textContent='';if(firmado)acuse.textContent='No se ha podido confirmar el resultado. Actualiza los avisos antes de repetir la firma.';
     estado.textContent='No se pudieron comprobar los avisos. '+e.message;
   }
   finally{clearTimeout(lento);lista.inert=false;trabajando=false;if(actualizar&&!alta){actualizar=false;await buscar(true);}}
 }
 window.addEventListener('ritaq-conformidad',()=>{if(trabajando||alta)actualizar=true;else buscar(true);});
 configurar().then(()=>buscar(true)).catch(e=>{estado.textContent=e.message;notificar([],[e.message]);});setInterval(()=>buscar(),180000);
}
