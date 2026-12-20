import {leer,guardar,claveConsultora} from '../profesionales/datos.js?v=16';
import {base64,bin,huella,version} from './motor.js';
import {pedir} from './acceso.js?v=75';
import {firmarLocal,validarLocal} from './caja.js?v=72';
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
export const reto='RitaQ · Vinculación del certificado para la conformidad de datos de Autoprotección · ALS';
export const alcance='Autorizo la clave pública adjunta exclusivamente para aprobar datos de Autoprotección en RitaQ y acreditar la continuidad de mi cuenta al renovar. No autoriza la firma de PDF.';
export const continuidad=a=>bytes({accion:'Renovación RitaQ ALS',reto:a.reto,certificado:a.certificado});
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
  // Permite que un certificado histórico sin clave de aprobación se habilite una sola vez,
  // sin reescribir ni invalidar sus aprobaciones anteriores.
  if(x.habilitacion){
   const h=x.habilitacion,d=h.reto,fecha=Date.parse(d?.fecha);
   if(r.publica||d?.accion!==reto||d.alcance!==alcance||d.nombre!==r.nombre||d.anterior!==x.certificado||
      !d.publica||!d.id||!Number.isFinite(fecha)||fecha<previo.desde||fecha>info.fin||
      await verificar(bin(atob(h.firma)),bytes(d))!==x.certificado)throw Error('Habilitación de ALS incorrecta.');
   Object.assign(previo,{publica:d.publica,id:d.id,desdeLocal:fecha});
  }
  historial.set(x.certificado,previo);
 }
 return {...previo,historial,rev,lista};
}
async function firmar(d){
 const a=await identidad();
 if(!tecnico()||!a||Date.now()>a.fin)throw Error('Renueva el certificado antes de firmar.');
 if(!a.publica)throw Error('Falta vincular la clave de aprobación de RitaQ con el certificado activo.');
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
 if(!a.publica||firma.tipo!=='RitaQ-ALS-1'||(a.desdeLocal&&fecha<a.desdeLocal))return false;
 await validarLocal(a.publica,firma.valor,bytes(d));return true;
}
import {listar,leer as documento} from '../sistemas/documentacion/editor/almacenamiento.js?v=49';
import {indice,maestro} from '../herramientas/datos.js';
import {comprobarPlan} from '../usuarios/estado-plan.js?v=75';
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
 const [ident,archivo]=await Promise.all([identidad(),opcional(globales,{firmas:[]})]);
 const comunes=await registro(archivo.datos.firmas,ident,true);
 return {ident,archivo,comunes};
}
export async function baseInstalaciones(){return {...await base(),soloLocales:true,cambios:[]};}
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
     else if(i.comun&&(b.espera?.has(i.clave)||b.soloLocales))espera=true;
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

// Recupera los elementos específicos que una versión intermedia de Profesionales
// guardó como un array dentro del plan. No toca el registro de conformidades.
export function normalizarPropuestaPAU(xs){
 let modificada=false;
 const instalaciones=xs.map(x=>{
  if(!Array.isArray(x.plan?.elementos))return x;
  const vistos=new Map(),elementos=[];
  let cambio=false;
  for(const grupo of x.plan.elementos){
   const lote=Array.isArray(grupo)?grupo:[grupo];
   if(Array.isArray(grupo)){
    if(!grupo.length||!grupo.every(d=>d&&typeof d==='object'&&!Array.isArray(d)&&['2','2-planos'].includes(d.formularioPAU)&&Array.isArray(d.children)&&d.id))throw Error('Estructura del plan no reconocida. No se han cambiado los datos.');
    cambio=true;
   }
   for(let d of lote){
    if(!d||Array.isArray(d)||typeof d!=='object'||!Array.isArray(d.children))throw Error('Elemento del plan no reconocido. No se han cambiado los datos.');
    if(typeof d.id!=='string'||!d.id.trim()){
     d={...d,id:crypto.randomUUID()};cambio=true;
    }
    if(vistos.has(d.id)){
     const previo=vistos.get(d.id);cambio=true;
     if(JSON.stringify(limpiar(previo))===JSON.stringify(limpiar(d)))continue;
     d={...d,id:crypto.randomUUID()};
    }
    vistos.set(d.id,d);elementos.push(d);
   }
  }
  if(!cambio)return x;
  modificada=true;
  return {...x,plan:{...x.plan,elementos}};
 });
 return {instalaciones,modificada};
}
async function repararPropuestaPAU(ruta,xs,signal){
 if(!tecnico())return xs;
 const {instalaciones,modificada}=normalizarPropuestaPAU(xs);
 if(!modificada)return xs;
 const nombre=propuestas(ruta),previo=await opcional(nombre,null);
 if(!previo.datos||!previo.rev||await hash(previo.datos.instalaciones)!==await hash(xs))throw Error('La propuesta ha cambiado mientras se reparaba. Actualiza los avisos.');
 signal?.throwIfAborted();
 const dato={...previo.datos,instalaciones};
 await guardar(nombre,dato,previo.rev);
 const real=await leer(nombre);
 if(!real.rev||await hash(real.datos)!==await hash(dato))throw Error('No se pudo confirmar la corrección. Actualiza los avisos.');
 return real.datos.instalaciones;
}

function validarInstalacionPAU(x){
 const elementos=x.plan?.elementos;
 if(!Array.isArray(elementos)||elementos.some(d=>!d||Array.isArray(d)||typeof d.id!=='string'||!d.id.trim()||!Array.isArray(d.children))||new Set(elementos.map(d=>d.id)).size!==elementos.length)
  throw Error('Estructura de elementos incorrecta. Actualiza los avisos antes de aprobar.');
}

export async function sincronizar(ruta,co,b=null,signal=null,lecturas=null){
 b=b||await base();
 const [a,originales]=await Promise.all([archivoCliente(ruta,b),borradores(ruta)]);
 signal?.throwIfAborted();
 const xs=await repararPropuestaPAU(ruta,originales,signal);
 const lista=[],registros=[];
 let espera=false;
 for(const x of xs){
   if(!x.plan?.elementos?.length)continue;
   validarInstalacionPAU(x);
   const previo=a.datos.registros.find(t=>t.instalacion.id===x.id);
   const r=await analizar(ruta,x,b,a.locales);
   if(r.cambios.length||r.espera){
     if(previo)registros.push(previo);
     if(r.cambios.length)lista.push({...r,anterior:previo?.instalacion});
     espera||=r.espera;
   }else{
     signal?.throwIfAborted();
     if(lecturas)lecturas.catalogo??=Promise.all([indice(),maestro()]);
     const informe=await comprobarPlan(x,co,lecturas?.catalogo);
     if(informe.startsWith('No se ha podido'))throw Error(informe);
     registros.push({instalacion:x,parcial:!!informe});
   }
 }
 if(await hash(registros)!==await hash(a.datos.registros)){
   if(await hash(xs)!==await hash(await borradores(ruta)))throw Error('Han cambiado las propuestas. Actualiza la bandeja.');
   signal?.throwIfAborted();
   await guardar(publicadas(ruta),{...a.datos,registros},a.rev);
 }
 return {lista,espera};
}
// Verificar el capítulo seleccionado sin depender de documentos ajenos.
async function catalogoElemento(id){
 const [b,indiceActual]=await Promise.all([base(),listar('09')]);
 const filas=indiceActual.filter(f=>f.id===id);
 if(filas.length!==1)throw Error('El elemento ya no figura de forma única en el índice.');
 const doc=await documento(filas[0].path_lower);
 if(!doc||doc.id!==id||doc.family!=='09')throw Error('El elemento no coincide con el índice.');
 const items=await piezas({...doc,evaluaciones:[]},true);
 const cambios=items.filter(i=>!b.comunes.has('Gatera:'+i.clave));
 return {...b,cambios,ambito:'Gatera',claveActual:items[0].clave};
}
async function registrarElemento(a,ident,declaracion,firma){
 const item=a.cambios[0],clave=item.clave;
 let fallo;
 for(let intento=0;intento<2;intento++){
  const b=await catalogoElemento(item.doc.id);
  if(!tecnico()||firma.certificado!==ident.certificado||b.ident?.certificado!==ident.certificado||b.ident.nombre!==ident.nombre)throw Error('Certificado diferente del vinculado.');
  if(b.claveActual!==clave)throw Error('El elemento ha cambiado. Revisa la versión actual.');
  if(b.comunes.has('Gatera:'+clave))return;
  const {datos,rev}=b.archivo;
  try{
   await guardar(globales,{...datos,firmas:[...datos.firmas,{declaracion,...firma}]},rev);
   fallo=null;
  }catch(e){fallo=e;}
  // Si se perdió la respuesta, comprobar antes de reintentar con la misma autorización.
  let comprobacion;
  try{comprobacion=await base();}catch(e){fallo=e;continue;}
  if(comprobacion.comunes.has('Gatera:'+clave))return;
 }
 throw Error('No se confirmó la escritura en Dropbox. '+(fallo?.message||'Actualiza los avisos.'));
}
export async function aprobar(a,ident){
 if(!tecnico()||!ident||!a.cambios.length)throw Error('Comprueba el acceso, el certificado y los cambios.');
 if(a.ambito!=='Gatera')validarInstalacionPAU(a.x);
 const declaracion={version,accion,nombre:ident.nombre,usuario:'ALS',fecha:new Date().toISOString(),ambito:a.ambito,claves:conjunto(a.cambios)};
 const firma=await firmar(declaracion);
 if(a.ambito==='Gatera'&&a.origenGuardado&&a.cambios.length===1&&!a.cambios[0].riesgo){
  return registrarElemento(a,ident,declaracion,firma);
 }
 const b=a.ambito!=='Gatera'&&a.cambios.every(i=>!i.comun)?await baseInstalaciones():await catalogo();
 if(!tecnico()||firma.certificado!==ident.certificado||b.ident?.certificado!==ident.certificado||b.ident.nombre!==ident.nombre)throw Error('Certificado diferente del vinculado.');
 let actual=b,archivo=b.archivo,ruta=globales;
 if(a.ambito!=='Gatera'){
   archivo=await archivoCliente(a.ruta,b);ruta=publicadas(a.ruta);
   const x=(await borradores(a.ruta)).find(y=>y.id===a.x.id);
   if(!x||await hash(x)!==await hash(a.x))throw Error('Ha cambiado la propuesta. Vuelve a revisarla.');
   validarInstalacionPAU(x);
   actual=await analizar(a.ruta,x,b,archivo.locales);
 }
 if(a.ambito==='Gatera'&&a.origenGuardado){
   const solicitadas=new Set(declaracion.claves);
   actual={...actual,cambios:actual.cambios.filter(i=>solicitadas.has(i.clave))};
 }
 if(actual.ambito!==a.ambito||await hash(conjunto(actual.cambios))!==await hash(declaracion.claves))throw Error('Han cambiado los contenidos. Actualiza la bandeja.');
 // Firma y publicación de la misma revisión en una escritura con control de versión.
 // No se publica si queda contenido técnico común sin conformidad.
 if(a.ambito!=='Gatera'&&!actual.espera){
   const informe=await comprobarPlan(actual.x,a.co?.id);
   if(await hash(actual.x)!==await hash((await borradores(a.ruta)).find(y=>y.id===actual.x.id)))throw Error('La propuesta ha cambiado. Vuelve a revisar.');
   const registros=archivo.datos.registros.filter(r=>r.instalacion.id!==actual.x.id);
   registros.push({instalacion:actual.x,parcial:!!informe});
   archivo.datos.registros=registros;
 }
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
 const g=herramienta?await catalogo():await catalogoElemento(origen.id),claves=new Set(conjunto(guardadas));
 const cambios=g.cambios.filter(i=>claves.has(i.clave));
 if([...claves].some(k=>!g.comunes.has('Gatera:'+k)&&!cambios.some(i=>i.clave===k)))throw Error('El catálogo ha cambiado. Revisa el contenido.');
 if(!herramienta&&g.claveActual!==guardadas[0].clave)throw Error('El elemento ha cambiado. Vuelve a revisarlo.');
 if(!cambios.length)return 'Guardado. No hay cambios técnicos pendientes de firma.';
 if(!g.ident)throw Error('Incorpora primero tu certificado.');
 try{
 if(!confirm(herramienta?'¿Firmar ahora la conformidad de los riesgos de Autoprotección nuevos o modificados ('+cambios.length+')?':'¿Firmar la conformidad de este elemento para todas las instalaciones?'))return 'Guardado sin aprobar. La nueva versión queda pendiente.';

 await aprobar({...g,cambios,origenGuardado:true},g.ident);
 if(!herramienta)return 'Guardado y firmado. Conformidad verificada en Dropbox.';
 const b=await base();
 if(cambios.some(i=>!b.comunes.has('Gatera:'+i.clave)))throw Error('No se pudo verificar el registro de conformidad.');
 return 'Guardado y firmado. La conformidad se reutiliza en todas las instalaciones.';
 }finally{window.dispatchEvent(new Event('ritaq-conformidad'));}
}
