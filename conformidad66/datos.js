import {leer,guardar,claveConsultora} from '../profesionales/datos.js?v=16';
import {base64,bin,huella,version} from './motor.js';
import {pedir} from './acceso.js?v=72';
import {generar,guardarCaja,firmarLocal,validarLocal} from './caja.js?v=72';
import {verificar} from './verificar.js';

export function tecnico(){
 const u=window.usuarioActivo?.();
 return u?.administrador===true&&String(u.usuario).trim().toLowerCase()==='als';
}
export const rutaCliente=(co,c)=>'07_DOCUMENTACION_'+claveConsultora(co.id)+'_'+claveConsultora(String(c.codigo))+'.json';
const bytes=o=>new TextEncoder().encode(JSON.stringify(o));
const limpiar=o=>Array.isArray(o)?o.map(limpiar):o&&typeof o==='object'?
 Object.fromEntries(Object.keys(o).sort().map(k=>[k,limpiar(o[k])])):o;
export const propuestas=ruta=>ruta.replace('07_DOCUMENTACION_','10_PROPUESTAS_');
export const publicadas=ruta=>ruta.replace('07_DOCUMENTACION_','09_PUBLICADAS_');
export async function opcional(ruta,valor){
 try{const r=await leer(ruta);if(!r.rev)throw Error('Falta la revisión de Dropbox.');return r;}
 catch(e){if(!e.ausente)throw e;return {datos:valor};}
}
export async function borradores(ruta){
 let r=await opcional(propuestas(ruta),null);
 if(!r.datos)r=await opcional(ruta,{});
 const xs=r.datos.instalaciones??[];
 if(!Array.isArray(xs))throw Error('Instalaciones incorrectas.');
 return xs;
}
const archivoALS='09_TSPRL_ALS.json';
const reto='RitaQ · Vinculación del certificado para la conformidad de datos de Autoprotección · ALS';
const alcance='Autorizo la clave pública adjunta exclusivamente para aprobar datos de Autoprotección en RitaQ y acreditar la continuidad de mi cuenta al renovar. No autoriza la firma de PDF.';
const continuidad=a=>bytes({accion:'Renovación RitaQ ALS',reto:a.reto,certificado:a.certificado});
async function personal(d){
 const b=bytes(d);
 const firma=await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('AutoFirma no respondió. Comprueba si hay una ventana detrás del navegador y vuelve a intentarlo.')),120000);
   const salir=e=>{clearTimeout(timer);fail(e);};
   try{
    window.AutoScript.sign(base64(b),'SHA256withRSA','CAdES','mode=explicit',
      s=>{clearTimeout(timer);try{ok(s.replace(/-/g,'+').replace(/_/g,'/'));}catch(e){fail(e);}},
      (tipo,msg)=>salir(Error('AutoFirma no completó la firma. '+String(msg||tipo||'Operación cancelada.').slice(0,200))));
   }catch(e){salir(e);}
 });
 return {firma,certificado:await verificar(bin(atob(firma)),b,true)};
}
export async function identidad(){
 const {datos:a,rev}=await opcional(archivoALS,null);
 if(!a)return null;
 const anteriores=a.historial||[],lista=[...anteriores,a];
 let previo;const historial=new Map();
 for(const x of lista){
  const info={},r=x.reto;
  if(r?.accion!==reto||!r.nombre||await verificar(bin(atob(x.firma)),bytes(r),false,info)!==x.certificado||
    (r.publica&&r.alcance!==alcance)||historial.has(x.certificado))throw Error('Vinculación de ALS incorrecta.');
  if(previo){
   if(r.anterior!==previo.certificado||previo.nombre!==r.nombre||previo.sujeto!==info.sujeto)throw Error('El nuevo certificado no corresponde al mismo titular.');
   if(previo.publica)await validarLocal(previo.publica,x.prueba,continuidad(x));
   previo.hasta=Math.min(previo.fin,Date.parse(r.fecha));
  }
  previo={...info,nombre:r.nombre,certificado:x.certificado,publica:r.publica,id:r.id,desde:Date.parse(r.fecha),hasta:info.fin};
  historial.set(x.certificado,previo);
 }
 return {...previo,historial,rev,lista};
}
export async function vincular(nombre,secreto,prev,op={}){
 if(!tecnico()||!nombre?.trim()||nombre.trim().length>95||!window.isSecureContext)throw Error('Acceso reservado a ALS por HTTPS.');
 const anterior=Object.hasOwn(op,'ident')?op.ident:await identidad(),id=crypto.randomUUID();
 const progreso=op.progreso||(()=>{});
 progreso('Preparando la clave de RitaQ…');
 if(anterior?.publica&&!prev)throw Error('Introduce tu frase anterior.');
 const par=secreto?await generar(id,secreto):null;
 const solicitud={accion:reto,nombre:anterior?.nombre||nombre.trim(),fecha:new Date().toISOString(),id,anterior:anterior?.certificado||null};
 if(par)Object.assign(solicitud,{publica:par.publica,alcance});
 const iniciar=()=>{
   if(!tecnico())throw Error('Sesión finalizada.');
   progreso('Solicitud enviada a AutoFirma. Comprueba si el navegador pide permiso para abrirla.');
   return personal(solicitud);
 };
 progreso('Listo para abrir AutoFirma.');
 const nuevo={reto:solicitud,...await (op.abrir?op.abrir(iniciar):iniciar())};
 progreso('AutoFirma ha respondido. Comprobando el certificado…');
 const info={};
 await verificar(bin(atob(nuevo.firma)),bytes(solicitud),true,info);
 if(anterior?.historial.has(nuevo.certificado))throw Error('Selecciona el certificado nuevo. Este ya está registrado.');
 if(anterior&&anterior.sujeto!==info.sujeto)throw Error('El titular no coincide con el anterior.');
 if(anterior?.publica){
   progreso("Comprobando la clave anterior en Dropbox…");
   nuevo.prueba=await firmarLocal(anterior.id,prev,continuidad(nuevo));
   await validarLocal(anterior.publica,nuevo.prueba,continuidad(nuevo));
 }
 if(!tecnico()||!confirm('¿Activar el certificado de '+solicitud.nombre+' hasta el '+new Date(info.fin).toLocaleDateString('es-ES')+'? Comprueba la huella SHA-256.\n'+nuevo.certificado))throw Error('Operación cancelada.');
 if(par){
  progreso("Guardando y verificando la clave cifrada en Dropbox…");
  await guardarCaja(id,par.caja);
  await validarLocal(par.publica,await firmarLocal(id,secreto,bytes(solicitud)),bytes(solicitud));
 }
 if(!tecnico())throw Error('Sesión finalizada.');
 const historial=(anterior?.lista||[]).map(({historial,...x})=>x);
 progreso("Registrando el certificado en Dropbox…");
 await guardar(archivoALS,{...nuevo,historial},anterior?.rev);
}
async function firmar(d){
 const a=await identidad();
 if(!tecnico()||!a||Date.now()>a.fin)throw Error('Renueva el certificado antes de firmar.');
 if(!a.publica)return personal(d);
 const {secreto}=await pedir();
 const valor=await firmarLocal(a.id,secreto,bytes(d));
 await validarLocal(a.publica,valor,bytes(d));
 if(!tecnico()||Date.now()>a.fin)throw Error('Sesión o certificado caducado.');
 return {firma:{tipo:'RitaQ-ALS-1',valor},certificado:a.certificado};
}
async function comprobarFirma(ident,certificado,firma,d){
 const a=ident?.historial.get(certificado),fecha=Date.parse(d.fecha);
 if(!a||!Number.isFinite(fecha)||fecha<a.inicio||fecha>a.hasta||fecha<a.desde)return false;
 if(typeof firma==='string')return await verificar(bin(atob(firma)),bytes(d))===certificado;
 if(!a.publica||firma.tipo!=='RitaQ-ALS-1')return false;
 await validarLocal(a.publica,firma.valor,bytes(d));return true;
}
let carga;
export function prepararAutoFirma(){
 if(!tecnico())throw Error('Se requiere el acceso del técnico de prevención.');
 if(!window.isSecureContext||!window.WebSocket||/Android|iPhone|iPad|iPod/.test(navigator.userAgent))throw Error('Abre la Gatera en un ordenador con AutoFirma y conexión HTTPS.');
 if(!carga)carga=new Promise((ok,fail)=>{
   const s=document.createElement('script');s.src=new URL('autoscript.js',import.meta.url);
   const tiempo=setTimeout(()=>{s.remove();s.onload=s.onerror=null;carga=null;fail(Error('AutoFirma no se ha cargado. Vuelve a intentarlo.'));},15000);
   s.onload=()=>{clearTimeout(tiempo);try{const a=window.AutoScript;a.setForceWSMode(false);a.cargarAppAfirma();a.setStickySignatory(false);ok();}catch(e){carga=null;fail(e);}};
   s.onerror=()=>{clearTimeout(tiempo);carga=null;fail(Error('No se ha podido cargar AutoFirma.'));};document.head.append(s);
 });
 return carga;
}
import {listar,leer as documento} from '../sistemas/documentacion/editor/almacenamiento.js?v=49';
import {maestro} from '../herramientas/datos.js';
import {comprobarPlan} from '../usuarios/estado-plan.js?v=60';
const globales='09_MAESTROS_AUT_FIRMAS.json';
const accion='Declaro conformes los contenidos técnicos identificados por sus huellas. Se excluyen los datos identificativos de la organización.';
const hash=o=>huella(limpiar(o));
const conjunto=items=>[...new Set(items.map(i=>i.clave))].sort();
const ambitoDe=(ruta,x)=>hash([ruta,x.id,x.plan.id]);
async function piezas(doc,master=false){
 const origen=master?doc.id:doc.origen?.id;
 const {id,origen:ref,copiaDe,clasificacion,evaluaciones,herramientas,...contenido}=doc;
 const padre=origen||'propio:'+id;
 const items=[{doc,clave:await hash(['elemento',padre,contenido]),comun:!!origen}];
 for(const ev of evaluaciones||[]){
   if(ev.herramienta!=='HER-001'||ev.sistema!=='Autoprotección'||ev.elemento!==origen)throw Error('Evaluación sin vínculo válido.');
   for(const riesgo of ev.filas){
     const {id,origen:fuente,...datos}=riesgo;
     const base=master?id:fuente;
     items.push({doc,riesgo,comun:!!base&&!!origen,clave:await hash(['HER-001',padre,base||'propio:'+id,datos])});
   }
 }
 return items;
}
async function registro(firmas,ident,global){
 const mapa=new Map();
 for(const {declaracion:d,certificado,firma} of firmas){
   if(!ident||ident.nombre!==d.nombre||d.accion!==accion||d.version!==version||
     d.usuario!=='ALS'||(d.ambito==='Gatera')!==global||!await comprobarFirma(ident,certificado,firma,d))
     throw Error('Conformidad no verificable.');
   for(const k of d.claves)mapa.set(d.ambito+':'+k,d.fecha);
 }
 return mapa;
}
async function base(){
 const ident=await identidad();
 const archivo=await opcional(globales,{firmas:[]});
 const comunes=await registro(archivo.datos.firmas,ident,true);
 return {ident,archivo,comunes};
}
export async function catalogo(){
 const b=await base(),items=[];
 const vs=(await maestro()).datos.vinculos.filter(v=>v.sistema==='Autoprotección');
 for(const f of await listar('09')){
   const doc=await documento(f.path_lower);
   if(!doc.id||doc.id!==f.id||doc.family!=='09')throw Error('Revisa el índice de Autoprotección.');
   const evaluaciones=vs.filter(v=>v.elemento===doc.id).map(v=>({...v,herramienta:'HER-001'}));
   items.push(...await piezas({...doc,evaluaciones},true));
 }
 const cambios=items.filter(i=>!b.comunes.has('Gatera:'+i.clave));
 return {...b,cambios,espera:new Set(conjunto(cambios)),ambito:'Gatera',nombre:'Gatera · contenido común'};
}
async function analizar(ruta,x,b,locales){
 if(!x.id||!x.plan?.id)throw Error('Instalación sin identificar.');
 const ambito=await ambitoDe(ruta,x),cambios=[],fechas=[];
 let espera=false;
 for(const d of x.plan.elementos){
   for(const i of await piezas(d)){
     const fecha=(i.comun&&b.comunes.get('Gatera:'+i.clave))||locales.get(ambito+':'+i.clave);
     if(fecha)fechas.push(fecha);
     else if(i.comun&&b.espera?.has(i.clave))espera=true;
     else cambios.push(i);
   }
 }
 return {ruta,x,ambito,cambios,espera,fecha:fechas.sort().at(-1)};
}
async function archivoCliente(ruta,b){
 const a=await opcional(publicadas(ruta),{registros:[],firmas:[]});
 return {...a,locales:await registro(a.datos.firmas,b.ident,false)};
}
export async function vigentes(ruta){
 const b=await base(),a=await archivoCliente(ruta,b),result=[];
 for(const {instalacion:x,parcial} of a.datos.registros){
   const r=await analizar(ruta,x,b,a.locales);
   if(!r.fecha||r.cambios.length)throw Error('Hay contenido sin conformidad verificable.');
   result.push({...x,conformidad:{fecha:r.fecha,id:await hash([ruta,x,parcial]),parcial,tecnico:b.ident.nombre,certificado:b.ident.certificado}});
 }
 return result;
}
export async function sincronizar(ruta,co,b=null){
 b=b||await base();
 const a=await archivoCliente(ruta,b),xs=await borradores(ruta);
 const lista=[],registros=[];
 let espera=false;
 for(const x of xs){
   if(!x.plan?.elementos?.length)continue;
   const previo=a.datos.registros.find(t=>t.instalacion.id===x.id);
   const r=await analizar(ruta,x,b,a.locales);
   if(r.cambios.length||r.espera){
     if(previo)registros.push(previo);
     if(r.cambios.length)lista.push({...r,anterior:previo?.instalacion});
     espera||=r.espera;
   }else{
     const informe=await comprobarPlan(x,co);
     if(informe.startsWith('No se ha podido'))throw Error(informe);
     registros.push({instalacion:x,parcial:!!informe});
   }
 }
 if(await hash(registros)!==await hash(a.datos.registros)){
   if(await hash(xs)!==await hash(await borradores(ruta)))throw Error('Han cambiado las propuestas. Actualiza la bandeja.');
   await guardar(publicadas(ruta),{...a.datos,registros},a.rev);
 }
 return {lista,espera};
}
export async function aprobar(a,ident){
 if(!tecnico()||!ident||!a.cambios.length)throw Error('Comprueba el acceso, el certificado y los cambios.');
 const declaracion={version,accion,nombre:ident.nombre,usuario:'ALS',fecha:new Date().toISOString(),ambito:a.ambito,claves:conjunto(a.cambios)};
 const firma=await firmar(declaracion);
 const b=await catalogo();
 if(!tecnico()||firma.certificado!==ident.certificado||b.ident?.certificado!==ident.certificado||b.ident.nombre!==ident.nombre)throw Error('Certificado diferente del vinculado.');
 let actual=b,archivo=b.archivo,ruta=globales;
 if(a.ambito!=='Gatera'){
   archivo=await archivoCliente(a.ruta,b);ruta=publicadas(a.ruta);
   const x=(await borradores(a.ruta)).find(y=>y.id===a.x.id);
   if(!x||await hash(x)!==await hash(a.x))throw Error('Ha cambiado la propuesta. Vuelve a revisarla.');
   actual=await analizar(a.ruta,x,b,archivo.locales);
 }
 if(a.ambito==='Gatera'&&a.origenGuardado){
   const solicitadas=new Set(declaracion.claves);
   actual={...actual,cambios:actual.cambios.filter(i=>solicitadas.has(i.clave))};
 }
 if(actual.ambito!==a.ambito||await hash(conjunto(actual.cambios))!==await hash(declaracion.claves))throw Error('Han cambiado los contenidos. Actualiza la bandeja.');
 archivo.datos.firmas.push({declaracion,...firma});
 await guardar(ruta,archivo.datos,archivo.rev);
}

export async function firmarOrigen(origen,herramienta){
 if(!tecnico())throw Error('Solo ALS puede aprobar contenidos.');
 const guardadas=[];
 if(herramienta){
  for(const v of origen.vinculos.filter(v=>v.sistema==='Autoprotección')){
   const ps=await piezas({id:v.elemento,evaluaciones:[{...v,herramienta:'HER-001'}]},true);
   guardadas.push(...ps.filter(i=>i.riesgo));
  }
 }else guardadas.push(...(await piezas({...origen,evaluaciones:[]},true)).filter(i=>!i.riesgo));
 const g=await catalogo(),claves=new Set(conjunto(guardadas));
 const cambios=g.cambios.filter(i=>claves.has(i.clave));
 if([...claves].some(k=>!g.comunes.has('Gatera:'+k)&&!cambios.some(i=>i.clave===k)))throw Error('El catálogo ha cambiado. Revisa el contenido.');
 if(!cambios.length)return 'Guardado. No hay cambios técnicos pendientes de firma.';
 if(!g.ident)throw Error('Incorpora primero tu certificado.');
 try{
 if(!confirm(herramienta?'¿Firmar ahora la conformidad de los riesgos de Autoprotección nuevos o modificados ('+cambios.length+')?':'¿Firmar la conformidad de este elemento para todas las instalaciones?'))return 'Guardado sin aprobar. La nueva versión queda pendiente.';
 if(!g.ident.publica)await prepararAutoFirma();
 await aprobar({...g,cambios,origenGuardado:true},g.ident);
 const b=await base();
 if(cambios.some(i=>!b.comunes.has('Gatera:'+i.clave)))throw Error('No se pudo verificar el registro de conformidad.');
 return 'Guardado y firmado. La conformidad se reutiliza en todas las instalaciones.';
 }finally{window.dispatchEvent(new Event('ritaq-conformidad'));}
}
