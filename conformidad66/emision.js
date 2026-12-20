import {plan} from './plan.js?v=120';
import {servicioFirma,credFirma} from './firma-config.js?v=92';
import {ordenPlan} from '../usuarios/estado-plan.js?v=75';

export function conLimite(p,ms=30000){
 let t;
 return Promise.race([p,new Promise((_,fail)=>{t=setTimeout(()=>fail(Error('La operación no responde.')),ms);})]).finally(()=>clearTimeout(t));
}

async function imagen(src){
 if(!/^data:image\/(png|jpeg|webp|gif);base64,/.test(src||''))throw Error('Imagen no compatible.');
 const img=new Image();img.src=src;await img.decode();
 const w=img.naturalWidth,h=img.naturalHeight;
 if(!w||!h||w*h>40000000)throw Error('Imagen demasiado grande.');
 if(src.startsWith('data:image/jpeg;base64,')){
  const {jpegDirecto}=await import('../sistemas/documentacion/editor/bloques.js?v=99');
  const foto=jpegDirecto(src,w,h);
  if(foto)return foto;
 }
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0);
 const a=ctx.getImageData(0,0,w,h).data,rgb=new Uint8Array(3*w*h);
 for(let i=0,k=0;i<a.length;i+=4){rgb[k++]=a[i];rgb[k++]=a[i+1];rgb[k++]=a[i+2];}
 const b=new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
 return {w,h,b};
}
export function solicitud(co,c,x,docs,dir){
 const ids=docs.map(d=>d.id);
 if(!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!i))throw Error('Selección incorrecta.');
 const seleccion=ordenPlan(x).filter(d=>ids.includes(d.id));
 if(seleccion.length!==ids.length)throw Error('El apartado no pertenece al plan.');
 return {consultora:co.id,codigo:String(c.codigo),centro:x.id,revision:x.conformidad.id,ids:seleccion.map(d=>d.id),direccion:!!dir};
}
// No se envían certificados, contraseñas ni PDF arbitrarios al firmante.
// El servicio usa el generador de RitaQ contra los datos vigentes y entrega los bytes firmados.
export async function pedirFirma(req,fp){
 const cred=credFirma();
 if(!servicioFirma||!cred)return {estado:'pendiente',detalle:'Inicia sesión para solicitar la firma.'};
 let url;
 try{url=new URL(servicioFirma);if(url.protocol!=='https:'||url.hostname!=='script.google.com'||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname))throw Error();}catch{return {estado:'error',detalle:'Servicio de firma mal configurado.'};}
 try{
  const r=await fetch(url.href,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...req,cred}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(180000)});
  if(!r.ok)return {estado:'pendiente',detalle:'Servicio no disponible temporalmente.'};
  const j=await r.json();
  if(j.estado!=='firmado')return {estado:j.estado==='pendiente'?'pendiente':'error',detalle:typeof j.detalle==='string'?j.detalle.slice(0,200):'No se pudo completar la firma.'};
  if(j.certificado!==fp||j.revision!==req.revision||typeof j.pdf!=='string'||j.pdf.length>100000000)throw Error('Respuesta incorrecta');
  const pdf=Uint8Array.from(atob(j.pdf),c=>c.charCodeAt(0));
  if(pdf.length<100||new TextDecoder().decode(pdf.subarray(0,5))!=='%PDF-')throw Error('PDF incorrecto');
  return {estado:'firmado',pdf};
 }catch{return {estado:'pendiente',detalle:'No se pudo conectar con el servicio de firma. Vuelve a solicitarla.'};}
}
export async function obtenerPDF(co,c,x,docs,dir){
 const req=solicitud(co,c,x,docs,dir),fecha=new Date().toISOString();
 const resultado=await pedirFirma(req,x.conformidad.certificado);
 if(resultado.estado==='firmado')return resultado;
 const cache=new Map(),seleccion=ordenPlan(x).filter(d=>req.ids.includes(d.id));
 const pdf=await plan(c,x,seleccion,dir,fecha,src=>{
  if(!cache.has(src))cache.set(src,imagen(src));
  return cache.get(src);
 },resultado.estado);
 return {...resultado,pdf};
}
const etiquetas={firmado:'FIRMADO ELECTRÓNICAMENTE',pendiente:'PENDIENTE DE FIRMA',error:'ERROR DE FIRMA'};
export async function emitirFirmado(w,co,c,ruta,x,docs,dir,descarga=true){
 const d=w.document;
 d.body.textContent='Preparando el PDF…';
 try{
  const r=await obtenerPDF(co,c,x,docs,dir);
  if(w.closed)return;
  const url=w.URL.createObjectURL(new Blob([r.pdf],{type:'application/pdf'}));
  w.addEventListener('pagehide',()=>w.URL.revokeObjectURL(url),{once:true});
  d.title='Plan de Autoprotección · '+x.nombre;
  d.body.style.cssText='margin:0;display:flex;flex-direction:column;height:100vh;color:#002060;font:16px sans-serif';
  const barra=d.createElement('header');barra.style.cssText='padding:14px;background:#e8f4f4;display:flex;gap:15px;flex-wrap:wrap';
  const estado=d.createElement('strong');estado.textContent=etiquetas[r.estado];estado.style.color=r.estado==='firmado'?'#006b50':'#a00020';
  const link=d.createElement('a');link.href=url;link.textContent='Descargar PDF';
  const nombre=x.conformidad.parcial||docs.length!==x.plan.elementos.length?'Extracto':'Plan';
  link.download=nombre+'-'+String(x.codigo||x.nombre).replace(/[^a-z0-9_-]/gi,'_')+(r.estado==='firmado'?'':'-'+r.estado)+'.pdf';
  const abrir=d.createElement('a');abrir.href=url;abrir.target='_blank';abrir.rel='noopener';abrir.textContent='Abrir PDF';
  barra.append(estado,link,abrir);
  if(r.detalle){const nota=d.createElement('span');nota.textContent=r.detalle;barra.append(nota);}
  if(r.estado!=='firmado'){
   const retry=d.createElement('button');retry.type='button';retry.textContent='Volver a solicitar firma';
   retry.onclick=()=>{w.URL.revokeObjectURL(url);return emitirFirmado(w,co,c,ruta,x,docs,dir,false);};barra.append(retry);
  }
  const visor=d.createElement('iframe');visor.title=d.title;visor.style.cssText='width:100%;flex:1;border:0';visor.src=url;
  d.body.replaceChildren(barra,visor);
  if(descarga)link.click();
 }catch(e){if(!w.closed)d.body.textContent='No se ha podido generar el documento. '+e.message;}
}
