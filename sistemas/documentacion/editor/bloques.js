import {el,btn,field} from './dom.js?v=20261207-1919';
export function tabla(text){return text.trimEnd().split(/\r?\n/).map(x=>x.split('\t'));}
function dimensiones(w,h){
 if(!w||!h)throw Error('La imagen no tiene dimensiones válidas.');
 const k=Math.min(1,1440/w,1920/h);
 return [Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];
}
function leerImagen(file){
 return new Promise((ok,fallo)=>{
  const lector=new FileReader();
  lector.onload=()=>ok(lector.result);
  lector.onerror=()=>fallo(Error('No se pudo leer la imagen.'));
  lector.readAsDataURL(file);
 });
}
function jpeg99(src){
 const b=Uint8Array.from(atob(src.slice(23)),c=>c.charCodeAt(0));
 if(b.length<12||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)throw Error('JPEG no válido');
 let w=0,h=0,metadatos=false;
 for(let p=2;p+3<b.length;){
  if(b[p++]!==255)break;
  while(b[p]===255)p++;
  const tag=b[p++],len=b[p]*256+b[p+1];
  if(len<2||p+len>b.length)break;
  if((tag>=225&&tag<=239)||tag===254)metadatos=true;
  if(tag===192||tag===194){
   if(len!==17||b[p+2]!==8||b[p+7]!==3||w)break;
   h=b[p+3]*256+b[p+4];w=b[p+5]*256+b[p+6];
   if(!w||!h||w*h>4000000)break;
  }
  if(tag===218&&w&&h)return {w,h,b,jpeg:true,metadatos};
  p+=len;
 }
 throw Error('JPEG no compatible. Vuelve a cargar la imagen en el editor.');
}
// El navegador normaliza orientación y color si hay EXIF o perfiles incrustados.
export function jpegDirecto(src,w,h){
 if(!src.startsWith('data:image/jpeg;base64,'))return null;
 try{
  const foto=jpeg99(src);
  if(!foto.metadatos&&foto.w===w&&foto.h===h)return foto;
 }catch{}
 return null;
}
export async function prepararImagen(file){
 if(!file||!/^image\/(png|jpeg|gif|webp)$/.test(file.type))throw Error('Usa una imagen PNG, JPEG, GIF o WebP.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  img.src=url;
  await img.decode();
  const [w,h]=dimensiones(img.naturalWidth,img.naturalHeight);
  const original=w===img.naturalWidth&&h===img.naturalHeight;
  if(original&&file.type==='image/jpeg'){
   const src=await leerImagen(file);
   if(jpegDirecto(src,w,h))return src;
  }
  if(original&&file.type==='image/png'){
   const bytes=new Uint8Array(await file.slice(0,29).arrayBuffer());
   if(bytes[24]===8&&bytes[25]===6&&bytes[28]===0)return await leerImagen(file);
  }
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d');
  if(!ctx)throw Error('No se pudo preparar la imagen.');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,w,h);
  const src=file.type==='image/jpeg'?cv.toDataURL('image/jpeg',0.9):cv.toDataURL('image/png');
  if(!src.startsWith('data:image/'))throw Error('No se pudo preparar la imagen.');
  return src;
 }finally{URL.revokeObjectURL(url);}
}
const reemplazos=new WeakMap();
export async function imagen(file,b,refresh){
 if(!file)return;
 const token={};reemplazos.set(b,token);
 try{
  const src=await prepararImagen(file);
  if(reemplazos.get(b)!==token)return;
  b.imagen=src;refresh();
 }catch(e){if(reemplazos.get(b)===token)alert(e.message);}
}
export function contenido(p,b,refresh){if(b.tipo==='texto'){field(p,'Texto',b,'texto',true);return;}if(b.tipo==='tabla'){const input=el('textarea',p);input.placeholder='Pegar celdas de Excel, Numbers o Word';input.value=b.filas.map(x=>x.join('\t')).join('\n');input.oninput=()=>b.filas=tabla(input.value);input.ondragover=e=>e.preventDefault();input.ondrop=e=>{e.preventDefault();input.value=e.dataTransfer.getData('text/plain');input.oninput();};field(p,'Pie de tabla',b,'pie');return;}const zone=el('div',p,'Arrastrar imagen o seleccionar archivo');zone.className='rd-drop';const f=el('input',zone);f.type='file';f.accept='image/png,image/jpeg,image/gif,image/webp';f.onchange=()=>imagen(f.files[0],b,refresh);zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();e.stopPropagation();imagen(e.dataTransfer.files[0],b,refresh);};zone.tabIndex=0;zone.onpaste=e=>{const f=[...e.clipboardData.files][0];if(f){e.preventDefault();imagen(f,b,refresh);}};if(b.imagen){const im=el('img',p);im.src=b.imagen;}field(p,'Pie de imagen',b,'pie');}
