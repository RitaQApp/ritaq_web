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
export async function prepararImagen(file){
 if(!file||!/^image\/(png|jpeg|gif|webp)$/.test(file.type))throw Error('Usa una imagen PNG, JPEG, GIF o WebP.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  img.src=url;
  await img.decode();
  const [w,h]=dimensiones(img.naturalWidth,img.naturalHeight);
  const original=w===img.naturalWidth&&h===img.naturalHeight;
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
  const src=cv.toDataURL('image/png');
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
