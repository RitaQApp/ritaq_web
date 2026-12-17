import {plan} from './plan.js?v=75';
import {servicioFirma} from './firma-config.js?v=75';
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
 if(!servicioFirma)return {estado:'pendiente',detalle:'Servicio de firma todavía no configurado.'};
 const url=new URL(servicioFirma);
 if(url.protocol!=='https:'||url.username||url.password) return {estado:'error',detalle:'Configuración del servicio incorrecta.'};
 let r;
 try{
  const token=await conLimite(window.obtenerDropboxAccessToken(),10000);
  r=await fetch(url.href.replace(/\/$/,'')+'/firmar',{
   method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(req),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(65000)
  });
 }catch{return {estado:'pendiente',detalle:'Servicio de firma no disponible temporalmente.'};}
 if(r.status===202||r.status===503)return {estado:'pendiente',detalle:'Firma pendiente.'};
 if(!r.ok||r.headers.get('X-RitaQ-Estado')!=='firmado'||r.headers.get('X-RitaQ-Certificado')!==fp||!r.headers.get('Content-Type')?.startsWith('application/pdf')){
  let detalle='El servicio no ha confirmado una firma válida.';
  try{const j=await r.json();if(typeof j.detalle==='string')detalle=j.detalle.slice(0,200);}catch{}
  return {estado:'error',detalle};
 }
 try{
  const pdf=new Uint8Array(await r.arrayBuffer());
  if(pdf.length<100||new TextDecoder().decode(pdf.subarray(0,5))!=='%PDF-')throw Error();
  return {estado:'firmado',pdf};
 }catch{return {estado:'error',detalle:'La respuesta de firma no es un PDF válido.'};}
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
