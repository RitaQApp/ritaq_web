import {el,btn,field} from './dom.js?v=20261207-1919';
import {nodo} from './datos.js?v=20261207-1919';
import {contenido,tabla,prepararImagen} from './bloques.js?v=98';
const states=new WeakMap();
export function estructura(p,doc,refresh){
 const s=states.get(doc)||{chapter:null,section:null};states.set(doc,s);
 const grid=el('div',p);grid.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:12px;align-items:start';
 const left=el('div',grid),right=el('div',grid);left.style.minWidth=right.style.minWidth='0';
 const panel=(host,title)=>{const x=el('div',host);x.className='rd-block';el('h3',x,title);return x;};
 const chapters=doc.children.filter(b=>b.tipo==='capitulo');
 const chapter=chapters.find(b=>b.id===s.chapter);const section=chapter?.children.find(b=>b.id===s.section&&b.tipo==='apartado');
 const parent=section||chapter||doc;
 const index=panel(left,'Índice del elemento');
 btn(index,'Contenido directo',()=>{s.chapter=s.section=null;refresh();});
 for(const c of chapters){const line=el('div',index);btn(line,`${c.numero} ${c.titulo}`,()=>{s.chapter=c.id;s.section=null;refresh();});btn(line,'BORRAR',()=>{if(confirm('¿Borrar capítulo y su contenido?')){doc.children.splice(doc.children.indexOf(c),1);s.chapter=s.section=null;refresh();}}).style.color='red';for(const a of c.children.filter(b=>b.tipo==='apartado')){const row=el('div',index);row.style.paddingLeft='12px';btn(row,`${a.numero} ${a.titulo}`,()=>{s.chapter=c.id;s.section=a.id;refresh();});}}
 const nc=panel(left,'Nuevo capítulo'),draft={numero:'',titulo:''};field(nc,'Número',draft,'numero');field(nc,'Título',draft,'titulo');btn(nc,'Añadir capítulo',()=>{const c=Object.assign(nodo('capitulo'),draft);doc.children.push(c);s.chapter=c.id;s.section=null;refresh();});
 el('h2',right,'Apartados y contenido');const na=panel(right,'Nuevo apartado');const sel=el('select',na);sel.style.cssText='max-width:100%;font:inherit';for(const c of chapters){const o=el('option',sel,`${c.numero} ${c.titulo}`);o.value=c.id;}if(chapter)sel.value=chapter.id;const ad={numero:'',titulo:''};field(na,'Número',ad,'numero');field(na,'Título',ad,'titulo');btn(na,'Añadir apartado',()=>{const c=chapters.find(x=>x.id===sel.value);if(!c)return;const a=Object.assign(nodo('apartado'),ad);c.children.push(a);s.chapter=c.id;s.section=a.id;refresh();}).disabled=!chapters.length;
 if(parent!==doc){const ed=panel(right,`${parent.numero} · ${parent.titulo||'Sin título'}`);const d={numero:parent.numero,titulo:parent.titulo};field(ed,'Número',d,'numero');field(ed,'Título',d,'titulo');btn(ed,section?'Guardar apartado':'Guardar capítulo',()=>{Object.assign(parent,d);refresh();});if(section)btn(ed,'Borrar apartado',()=>{if(confirm('¿Borrar apartado?')){chapter.children.splice(chapter.children.indexOf(section),1);s.section=null;refresh();}}).style.color='red';}
 const nb=panel(right,'Nuevo bloque');const type=el('select',nb);type.style.font='inherit';for(const t of ['texto','tabla','imagen']){const o=el('option',type,t);o.value=t;}const draftBlock=nodo('texto');const zone=el('div',nb,'Arrastrar y soltar texto, tabla o imagen');zone.className='rd-drop';const file=el('input',zone);file.type='file';file.accept='image/png,image/jpeg,image/gif,image/webp';const text=field(nb,'Texto',draftBlock,'texto',true);const table=el('textarea',el('label',nb,'Tabla, si procede'));table.placeholder='Pegar tabla de Word, Excel o Numbers';const pie=field(nb,'Pie de figura o tabla',draftBlock,'pie');const preview=el('img',nb);let pending=false,turno=0;
 const progreso=el('small',nb);progreso.setAttribute('role','status');
 async function load(f){
  if(!f)return;
  const actual=++turno;
  pending=true;type.value='imagen';draftBlock.imagen='';preview.removeAttribute('src');
  progreso.textContent='Preparando imagen…';
  try{
   const src=await prepararImagen(f);
   if(actual!==turno)return;
   draftBlock.imagen=src;preview.src=src;progreso.textContent='Imagen preparada.';
  }catch(e){if(actual===turno)progreso.textContent=e.message;}
  finally{if(actual===turno)pending=false;}
 }
 file.onchange=()=>load(file.files[0]);function transfer(d){const f=[...d.files].find(x=>x.type.startsWith('image/'));if(f){load(f);return;}const html=d.getData('text/html');const parsed=new DOMParser().parseFromString(html,'text/html');const rows=[...parsed.querySelectorAll('table tr')];const plain=d.getData('text/plain');if(rows.length){table.value=rows.map(r=>[...r.cells].map(c=>c.textContent).join('\t')).join('\n');type.value='tabla';}else if(plain.includes('\t')){table.value=plain;type.value='tabla';}else if(plain){text.value=plain;draftBlock.texto=plain;type.value='texto';}}zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();transfer(e.dataTransfer);};zone.tabIndex=0;zone.onpaste=e=>{e.preventDefault();transfer(e.clipboardData);};btn(nb,'PEGAR TABLA DEL PORTAPAPELES',async()=>{try{table.value=await navigator.clipboard.readText();type.value='tabla';}catch{table.focus();alert('Pega la tabla con Cmd+V o Ctrl+V.');}});table.onpaste=e=>{const h=e.clipboardData.getData('text/html');if(h&&new DOMParser().parseFromString(h,'text/html').querySelector('table')){e.preventDefault();transfer(e.clipboardData);}else type.value='tabla';};btn(nb,'AÑADIR BLOQUE',()=>{if(pending)return;const b=Object.assign(nodo(type.value),{texto:text.value,filas:tabla(table.value),imagen:draftBlock.imagen,pie:pie.value});if(b.tipo==='texto'&&!b.texto.trim()||b.tipo==='tabla'&&!table.value.trim()||b.tipo==='imagen'&&!b.imagen)return;parent.children.push(b);refresh();});
 const list=panel(right,'Bloques incorporados');let moving=null;for(const b of parent.children.filter(x=>!['capitulo','apartado'].includes(x.tipo))){const box=el('div',list);box.className='rd-block';const handle=el('span',box,'↕ '+b.tipo.toUpperCase());handle.draggable=true;handle.ondragstart=e=>{moving=b;e.dataTransfer.setData('application/x-ritaq',b.id);};handle.ondragend=()=>moving=null;box.ondragover=e=>{if(moving)e.preventDefault();};box.ondrop=e=>{if(!moving||moving===b)return;e.preventDefault();const i=parent.children.indexOf(b);parent.children.splice(parent.children.indexOf(moving),1);parent.children.splice(i,0,moving);moving=null;refresh();};btn(box,'Borrar bloque',()=>{if(confirm('¿Borrar bloque?')){parent.children.splice(parent.children.indexOf(b),1);refresh();}}).style.color='red';contenido(box,b,refresh);}
}
