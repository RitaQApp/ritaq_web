import {tituloPublico} from '../usuarios/lectura.js?v=73';
import {ordenPlan} from '../usuarios/estado-plan.js?v=60';
import {consultarAutor} from './pdf.js?v=72';
import {plan} from './plan.js?v=72';
import {opcional,vigentes,tecnico,identidad,prepararAutoFirma,rutaCliente} from './datos.js?v=73';
import {guardar,leer,maestro} from '../profesionales/datos.js?v=16';
import {bin,base64,huella,hash} from './motor.js';
import {verificar} from './verificar.js';
const archivo=ruta=>ruta.replace('07_DOCUMENTACION_','12_FIRMAS_PLAN_');
export const leerRegistro=ruta=>opcional(archivo(ruta),{solicitudes:{},firmas:{}});
const fotoId=s=>hash(new TextEncoder().encode(s));
const b64=s=>bin(atob(s.replace(/-/g,'+').replace(/_/g,'/')));
function vigente(x,docs){
 const ids=docs.map(d=>d.id);
 if(!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!i))throw Error('Selección de apartados incorrecta.');
 return ids.map(id=>{const d=x.plan.elementos.find(e=>e.id===id);if(!d)throw Error('Contenido no publicado.');return d;});
}
export async function versionPDF(c,x,docs,dir,logo){
 const ids=vigente(x,docs).map(d=>d.id);
 if(dir&&(!x.nombreDireccion||dir!==x.nombreDireccion.trim()))throw Error('La Dirección ha cambiado.');
 const sel={v:71,centro:x.id,revision:x.conformidad.id,ids,direccion:!!dir};
 const clave=await huella([sel,c.nombre,logo??await fotoId(c.logo_azul||''),x.conformidad.tecnico]);
 return {sel,clave,c,x,docs:vigente(x,docs),dir};
}
async function actualizar(ruta,fn){
 for(let i=0;i<3;i++){
  const a=await leerRegistro(ruta);
  if(!fn(a.datos))return;
  try{await guardar(archivo(ruta),a.datos,a.rev);return;}
  catch(e){if(i===2||!e.message.includes('409'))throw e;}
 }
}
async function comprobar(v){
 const {co,c,ruta,x,sel,dir,clave}=v;
 const clientes=(await leer(maestro(co.id))).datos.clientes;
 const org=clientes.find(o=>String(o.codigo)===String(c.codigo)&&o.activo!==false);
 if(!org||rutaCliente(co,org)!==ruta)throw Error('Cliente no disponible.');
 const actual=(await vigentes(ruta)).find(z=>z.id===x.id);
 if(!actual||(await versionPDF(org,actual,sel.ids.map(id=>({id})),dir)).clave!==clave)throw Error('El plan ha cambiado. Actualiza la pantalla.');
}
// El navegador del firmante prepara la imagen una vez para evitar diferencias de decodificación entre dispositivos.
async function imagen(src,assets,crear){
 if(!/^data:image\/(png|jpeg|webp|gif);base64,/.test(src||''))throw Error('Hay una imagen sin datos compatibles.');
 const id=await fotoId(src);
 if(crear){
  const img=new Image();img.src=src;await img.decode();
  const w=img.naturalWidth,h=img.naturalHeight;
  if(!w||!h||w*h>40000000)throw Error('La imagen supera el tamaño admitido.');
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0);
  const a=ctx.getImageData(0,0,w,h).data,rgb=new Uint8Array(3*w*h);
  for(let i=0,k=0;i<a.length;i+=4){rgb[k++]=a[i];rgb[k++]=a[i+1];rgb[k++]=a[i+2];}
  const b=new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const sha=await hash(b);assets[id]={sha,w,h};
  const nombre='13_IMAGEN_'+sha+'.json';
  if(!(await opcional(nombre,null)).datos)try{await guardar(nombre,{rgb:base64(b)});}catch(e){if(!e.message.includes('409'))throw e;}
  return {w,h,b};
 }
 const m=assets[id];
 if(!m||!/^[a-f0-9]{64}$/.test(m.sha)||!Number.isInteger(m.w)||!Number.isInteger(m.h)||m.w<=0||m.h<=0||m.w*m.h>40000000)throw Error('Imagen de la edición no disponible.');
 const b=b64((await leer('13_IMAGEN_'+m.sha+'.json')).datos.rgb);
 if(await hash(b)!==m.sha)throw Error('La imagen no coincide con la versión firmada.');
 return {w:m.w,h:m.h,b};
}
export async function preparar(v){
 if(!tecnico())throw Error('Acceso reservado a ALS.');
 await comprobar(v);
 const fecha=new Date().toISOString(),assets={};
 const cache=new Map();
 const recurso=src=>{if(!cache.has(src))cache.set(src,imagen(src,assets,true));return cache.get(src);};
 const modelo=await plan(v.c,v.x,v.docs,v.dir,fecha,recurso);

 const id=await hash(modelo.pdf);
 await consultarAutor(id,'Planes de Autoprotección');
 return {v,modelo,fecha,assets,id};
}
export async function solicitar(v,registrar=true){
 await comprobar(v);
 const {ruta,clave,sel}=v;
 const registro=(await leerRegistro(ruta)).datos.firmas[clave];
 if(!registro){
  if(!registrar)throw Error("La firma ya no está disponible. Actualiza la lista.");
  await actualizar(ruta,r=>{
   if(r.firmas[clave]||r.solicitudes[clave])return false;
   r.solicitudes[clave]=sel;return true;
  });
  return null;
 }
 const {fecha,assets,cms,fp}=registro;
 if(new Date(fecha).toISOString()!==fecha)throw Error('Fecha de firma incorrecta.');
 const modelo=await plan(v.c,v.x,v.docs,v.dir,fecha,s=>imagen(s,assets,false));
 const der=b64(cms),id=await identidad(),cert=id?.historial.get(fp);
 if(!cert||Date.parse(fecha)<Math.max(cert.desde,cert.inicio)||Date.parse(fecha)>cert.hasta||
   await verificar(der,modelo.contenido)!==fp)throw Error('La firma no corresponde a esta edición.');
 await comprobar(v);
 return modelo.sellar(der);
}
export function conLimite(p,ms=30000){
 let t;
 return Promise.race([p,new Promise((_,fail)=>{t=setTimeout(()=>fail(Error('Dropbox no responde. Vuelve a comprobar la solicitud.')),ms);})]).finally(()=>clearTimeout(t));
}
function descripcion(v){
 const tipo=v.docs.length===v.x.plan.elementos.length&&!v.x.conformidad.parcial?'Plan completo':'Extracto · '+v.docs.map((d,i)=>tituloPublico(d)||'Apartado '+(i+1)).join(' / ');
 return tipo+(v.dir?' · Con recuadro de Dirección':v.x.nombreDireccion?' · Sin recuadro de Dirección':'');
}
export async function disponibles(co,c,ruta,x,reg){
 const r=reg||(await leerRegistro(ruta)).datos;
 const docs=ordenPlan(x),opciones=new Map(),porId=new Map(docs.map(d=>[d.id,d]));
 const logo=await fotoId(c.logo_azul||'');
 async function incluir(ds,dir,k){
  if(!ds.length||ds.some(d=>!d))return;
  const v=await versionPDF(c,x,ds,dir,logo);
  if(k&&k!==v.clave||!r.firmas[v.clave])return;
  opciones.set(v.clave,{...v,co,ruta});
 }
 for(const [k,f] of Object.entries(r.firmas)){
  const s=f.sel;
  if(s?.centro!==x.id||s.revision!==x.conformidad.id||!Array.isArray(s.ids)||new Set(s.ids).size!==s.ids.length)continue;
  await incluir(s.ids.map(id=>porId.get(id)),s.direccion?x.nombreDireccion?.trim():'',k);
 }
 if(Object.values(r.firmas).some(f=>!f.sel)){
  for(const dir of ['',...(x.nombreDireccion?.trim()?[x.nombreDireccion.trim()]:[])]){
   await incluir(docs,dir);
   for(const d of docs)await incluir([d],dir);
  }
 }
 return [...opciones.values()];
}
function enlaces(d,p,vs,abrir){
 p.replaceChildren();
 const h=d.createElement('strong');h.textContent='PDF firmados de esta instalación · '+vs.length;p.append(h);
 for(const v of vs){
  const b=d.createElement('button');b.type='button';b.textContent=descripcion(v);
  b.style.cssText='display:block;max-width:100%;margin:7px 0;padding:8px 12px;border-radius:6px;border:1px solid #008b95;color:#002060;background:#008b951c;font:inherit;text-align:left;white-space:normal;cursor:pointer';
  b.onclick=()=>abrir(v);p.append(b);
 }
}
export function panelFirmados(p,co,c,ruta,x){
 const d=document,grupo=d.createElement('div'),estado=d.createElement('p'),ref=d.createElement('button');
 ref.type='button';ref.textContent='Consultar PDF firmados';
 ref.onclick=async()=>{
  ref.disabled=true;estado.textContent='Consultando firmas…';grupo.replaceChildren();
  try{
   const a=await conLimite(disponibles(co,c,ruta,x));
   estado.textContent=a.length?'Elige una versión para comprobarla y abrirla.':'No se encontraron firmas para la revisión actual.';
   enlaces(d,grupo,a,v=>{
    const w=window.open('','_blank');if(w)return verFirmado(w,v);
    estado.textContent='Permite ventanas emergentes para abrir el PDF.';
   });
  }catch(e){estado.textContent=e.message;}finally{ref.disabled=false;}
 };
 p.append(ref,estado,grupo);
}
async function espera(w,v){
 const d=w.document;
 d.title='Estado de la solicitud · '+v.x.nombre;
 d.body.style.cssText='font:16px/1.45 system-ui;color:#002060;max-width:900px;margin:32px auto;padding:0 20px;overflow-wrap:anywhere';
 d.body.replaceChildren();
 const poner=(tag,t)=>{const a=d.createElement(tag);a.textContent=t;d.body.append(a);return a;};
 poner('h2',v.x.nombre+' · Solicitud '+v.clave.slice(0,10));
 poner('p',descripcion(v));
 const estado=poner('p','Buscando versiones firmadas…'),btn=poner('button','Comprobar ahora');
 btn.style.cssText='color:#602682;background:#7030a01a;border:1px solid #7030a0;padding:8px;font:inherit;cursor:pointer';
 const nota=poner('p',''),lista=poner('div','');
 let fin=false,activo=false,timer,veces=0;
 function detener(){fin=true;clearTimeout(timer);}
 function salir(){return fin||w.closed||w.document!==d;}
 function abrir(a){
  if(salir())return;
  detener();return verFirmado(w,a,false);
 }
 w.addEventListener('pagehide',detener,{once:true});
 async function comprobarAhora(){
  if(salir()||activo)return;
  activo=true;btn.disabled=true;clearTimeout(timer);
  try{
   const r=(await conLimite(leerRegistro(v.ruta))).datos;
   if(salir())return;
   if(r.firmas[v.clave])return abrir(v);
   const vs=await disponibles(v.co,v.c,v.ruta,v.x,r);
   if(salir())return;
   const iguales=vs.filter(a=>a.docs.length===v.docs.length&&a.docs.every(doc=>v.sel.ids.includes(doc.id)));
   const viejas=Object.values(r.firmas).filter(f=>f.sel?.centro===v.x.id&&f.sel.revision!==v.sel.revision).length;
   estado.textContent=r.solicitudes[v.clave]?'Esperando al firmante automático. Puedes abrir aquí cualquier versión ya firmada.':'La solicitud ya no consta. Vuelve a abrir la instalación para consultar su revisión actual.';
   nota.textContent=iguales.some(a=>!!a.dir!==!!v.dir)?'Hay una versión firmada con otra opción de Dirección.':iguales.length?'Hay una versión firmada con otro orden de apartados.':vs.length?'Puedes abrir los PDF firmados de abajo. Cada combinación lleva su propia firma.':viejas?'Las firmas localizadas corresponden a otra revisión.':'No se encontraron versiones firmadas para esta revisión.';
   enlaces(d,lista,vs,abrir);
   if(!r.solicitudes[v.clave])veces=20;
  }catch(e){if(!salir())estado.textContent=e.message;}
  finally{
   activo=false;btn.disabled=false;
   if(!salir()&&++veces<=20){btn.textContent='Comprobar ahora · actualización automática cada 15 s';timer=setTimeout(comprobarAhora,15000);}
   else {btn.textContent='Comprobar ahora';if(!salir()&&veces>20)estado.textContent='La actualización automática ha terminado. Si la firma sigue sin aparecer, comprueba que el servicio de firma está activo.';}
  }
 }
 btn.onclick=()=>{veces=0;return comprobarAhora();};
 return comprobarAhora();
}
export async function verFirmado(w,v,descarga=false){
 const d=w.document;
 function aviso(t){d.body.textContent=t;}
 try{
  aviso('Comprobando la firma del plan…');
  const pdf=await conLimite(solicitar(v,descarga),60000);
  if(w.closed)return;
  if(!pdf)return await espera(w,v);
  const url=w.URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
  w.addEventListener('pagehide',()=>w.URL.revokeObjectURL(url),{once:true});
  const {x,docs}=v;
  d.title='Vista previa firmada · '+x.nombre;
  d.body.style.cssText='margin:0;display:flex;flex-direction:column;height:100vh;color:#002060;font:16px sans-serif';
  const barra=d.createElement('header');barra.style.cssText='padding:14px;background:#e8f4f4;display:flex;gap:15px;flex-wrap:wrap';
  const link=d.createElement('a');link.href=url;link.textContent='Descargar PDF firmado';
  link.download=(x.conformidad.parcial||docs.length!==x.plan.elementos.length?'Extracto':'Plan')+'-'+String(x.codigo||x.nombre).replace(/[^a-z0-9_-]/gi,'_')+'.pdf';
  barra.append('Firma comprobada · '+x.nombre,link);
  const visor=d.createElement('iframe');visor.title=d.title;visor.style.cssText='width:100%;flex:1;border:0';visor.src=url;
  d.body.replaceChildren(barra,visor);
  if(descarga)link.click();
 }catch(e){if(!w.closed)aviso('Vista y descarga bloqueadas. '+e.message);}
}
export async function emitirFirmado(w,co,c,ruta,x,docs,dir){
 try{return await verFirmado(w,{...await versionPDF(c,x,docs,dir),co,ruta},true);}
 catch(e){if(!w.closed)w.document.body.textContent='Descarga bloqueada. '+e.message;}
}
export async function iniciarLote(){
 if(!tecnico())throw Error('Solo ALS puede firmar.');
 const ident=await identidad();
 if(!ident||Date.now()>ident.fin)throw Error('Comprueba el certificado de ALS.');
 await prepararAutoFirma();
 return ident;
}
// Solo recibe bytes construidos desde el catálogo verificado. Nunca firma una huella propuesta por Usuarios.
export async function firmarEdicion(p,ident){
 if(!tecnico()||Date.now()>ident.fin)throw Error('Sesión o certificado caducado.');
 const {v,modelo,fecha,assets}=p;
 const cms=await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('AutoFirma no respondió.')),150000);
   try{window.AutoScript.sign(base64(modelo.contenido),'SHA256withRSA','CAdES','mode=explicit',
    s=>{clearTimeout(timer);ok(s);},()=>{clearTimeout(timer);fail(Error('Firma cancelada o no disponible.'));});}
   catch(e){clearTimeout(timer);fail(e);}
 });
 const fp=await verificar(b64(cms),modelo.contenido,true);
 if(fp!==ident.certificado||!tecnico()||(await identidad())?.certificado!==fp)throw Error('El certificado seleccionado no es el activo.');
 await comprobar(v);
 await consultarAutor(p.id,'Planes de Autoprotección');
 await actualizar(v.ruta,r=>{
  if(!tecnico()||r.firmas[v.clave])throw Error('Revisa la sesión o actualiza las firmas.');
  r.firmas[v.clave]={cms,fp,fecha,assets,sel:v.sel};delete r.solicitudes[v.clave];return true;
 });
}
