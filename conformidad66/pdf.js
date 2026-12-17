import {tecnico,identidad,prepararAutoFirma,opcional} from './datos.js?v=68';
import {base64,bin,hash} from './motor.js';
import {verificar} from './verificar.js';
import {el,boton,guardar} from '../profesionales/datos.js?v=16';
const dec=s=>bin(atob(s.replace(/-/g,'+').replace(/_/g,'/')));
const tipos='11_TIPOS_FIRMA_PDF.json',autores='11_AUTORES_PDF.json';
export const iniciales=['Planes de Autoprotección','Informes de simulacros de incendios','Informes de auditorías realizadas por mí','Informes de huella de carbono','Informes de brecha salarial','Informes de auditoría retributiva','Facturas de lifeLearning','Resúmenes de simulacros de incendios'];
const validar=t=>typeof t==='string'&&t.trim()&&t.length<=100&&!/[\x00-\x1f\x7f]/.test(t);
async function tiposActivos(){
 const a=await opcional(tipos,{otros:[]});
 if(!Array.isArray(a.datos.otros)||!a.datos.otros.every(validar))throw Error('Revisa el catálogo de tipos de PDF.');
 return {...a,lista:[...iniciales,...a.datos.otros]};
}
export async function agregar(nombre){
 const t=nombre.trim(),a=await tiposActivos();
 if(!tecnico()||!validar(t)||a.lista.some(y=>y.localeCompare(t,'es',{sensitivity:'base'})===0))throw Error('Nombre vacío, no válido o repetido.');
 await guardar(tipos,{otros:[...a.datos.otros,t]},a.rev);
}
// El módulo de origen aporta {autorId,tipo} para la huella exacta del PDF, nunca el usuario que solicita la descarga.
export async function consultarAutor(id,tipo){
 if(!tecnico()||!(await tiposActivos()).lista.includes(tipo))throw Error('Tipo de PDF o acceso no autorizado.');
 const r=await opcional(autores,{porHuella:{}});
 const a=r.datos.porHuella[id];
 if(a===undefined)return null;
 if(a?.tipo!==tipo||a?.autorId!=='ALS')throw Error('El autor o el tipo registrado no coincide. Firma bloqueada.');
 return a;
}
export async function comprobarPDF(b,fp){
 const s=new TextDecoder('latin1').decode(b);
 const m=[...s.matchAll(/\/ByteRange\s*\[\s*0\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g)].at(-1);
 if(!m||!s.startsWith('%PDF-'))throw Error('Falta la firma del PDF.');
 const [l,r,n]=m.slice(1).map(Number);
 if(l<5||r<=l||r+n!==b.length||n===0||r-l>100000||!/^<[\da-fA-F]+>$/.test(s.slice(l,r)))throw Error('La firma no cubre el PDF completo.');
 const hex=s.slice(l+1,r-1);
 const cms=Uint8Array.from(hex.match(/../g),x=>parseInt(x,16));
 let size=cms[1],p=2;
 if(size>=128){const k=size-128;if(!k||k>4)throw Error('Firma incompatible.');size=0;while(p<k+2)size=size*256+cms[p++];}
 const contenido=new Uint8Array(l+n);contenido.set(b.subarray(0,l));contenido.set(b.subarray(r),l);
 if(await verificar(cms.subarray(0,p+size),contenido,true)!==fp)throw Error('Firma de un certificado distinto del activo.');
}
export async function firmarPDF(datos,ident,tipo,confirmado){
 if(!tecnico()||!ident||Date.now()>ident.fin||new TextDecoder().decode(datos.subarray(0,5))!=='%PDF-')throw Error('Comprueba el PDF y el certificado activo.');
 const id=await hash(datos),a=await consultarAutor(id,tipo);
 if(!a&&confirmado!==id)throw Error('Falta tu confirmación personal de autoría.');
 if((await identidad())?.certificado!==ident.certificado)throw Error('Actualiza el certificado.');
 await prepararAutoFirma();
 const pdf=await new Promise((ok,fail)=>window.AutoScript.sign(base64(datos),'SHA256withRSA','PAdES','reason=Autor ALS - '+tipo+' - SHA256 '+id+'\nalwaysCreateRevision=true',ok,()=>fail(Error('Firma cancelada o PDF incompatible.'))));
 const b=dec(pdf);
 if(!tecnico()||(await identidad())?.certificado!==ident.certificado||b.length<=datos.length||await hash(b.subarray(0,datos.length))!==id)throw Error('El archivo devuelto no conserva el original. No se ha descargado.');
 await comprobarPDF(b,ident.certificado);
 await consultarAutor(id,tipo);
 return b;
}
export function panelPDF(ident){
 const panel=el('details'),tipo=el('select'),file=el('input'),estado=el('p'),ok=el('input'),label=el('label'),nuevo=el('input');
 panel.append(el('summary','Firma electrónica de PDF · Tipos y autoría'),el('p','Selecciona el tipo y el PDF final. AutoFirma utilizará tu certificado personal. El archivo no se guarda en Dropbox.'));
 tipo.setAttribute('aria-label','Tipo de documento');nuevo.placeholder='Nuevo tipo de documento';
 file.type='file';file.accept='application/pdf';ok.type='checkbox';label.append(ok,' Confirmo que soy el autor de esta versión sin autor registrado.');
 let datos=null,id=null,turno=0;
 const reiniciar=()=>{turno++;ok.checked=false;label.hidden=true;datos=id=null;estado.textContent='';firmar.disabled=true;};
 const cargar=async()=>{
  reiniciar();tipo.replaceChildren(el('option','Selecciona el tipo de PDF'));tipo.firstChild.value='';
  for(const t of (await tiposActivos()).lista){const o=el('option',t);o.value=t;tipo.append(o);}
 };
 const mas=boton('Añadir tipo',async()=>{
  try{mas.disabled=true;await agregar(nuevo.value);nuevo.value='';file.value='';await cargar();estado.textContent='Tipo guardado en Dropbox.';}
  catch(e){estado.textContent=e.message;}finally{mas.disabled=false;}
 });
 file.onchange=tipo.onchange=async()=>{
  reiniciar();const i=turno,f=file.files[0],t=tipo.value;
  if(!f||!t)return;
  try{
   if(!ident||Date.now()>ident.fin)throw Error('Incorpora o renueva el certificado.');
   const bytes=new Uint8Array(await f.arrayBuffer()),h=await hash(bytes),a=await consultarAutor(h,t);
   if(i!==turno)return;
   datos=bytes;id=h;label.hidden=!!a;firmar.disabled=!a;
   estado.textContent=(a?'Autor registrado · ALS':'Sin autor registrado. Solo ALS puede confirmar su autoría.')+' · '+h.slice(0,16);
  }catch(e){if(i===turno)estado.textContent=e.message;}
 };
 ok.onchange=()=>{firmar.disabled=!ok.checked||!datos;};
 const firmar=boton('Firmar y descargar PDF',async()=>{
  const f=file.files[0];if(!datos||!f)return;
  panel.inert=true;
  try{
   estado.textContent='Esperando a AutoFirma…';
   const pdf=await firmarPDF(datos,ident,tipo.value,ok.checked?id:null);
   const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'})),a=el('a');
   a.download=f.name.replace(/\.pdf$/i,'')+'-firmado.pdf';a.href=url;a.click();
   setTimeout(()=>URL.revokeObjectURL(url),60000);file.value='';reiniciar();
   estado.textContent='Firma comprobada. Descarga solicitada.';
  }catch(e){estado.textContent=e.message;}finally{panel.inert=false;}
 });
 panel.append(tipo,nuevo,mas,el('p'),file,estado,label,firmar);
 reiniciar();panel.ontoggle=()=>{if(panel.open)cargar().catch(e=>{estado.textContent=e.message;});else{file.value='';reiniciar();}};
 return panel;
}
