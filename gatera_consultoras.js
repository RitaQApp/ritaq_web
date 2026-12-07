(()=>{
'use strict';
const $=id=>document.getElementById(id), path='/00_RITAQ/00_MAESTROS/01_CONSULTORAS.json';
let maestro=null, rev=null, actual=null, ocupado=false;
const campos=['nombre','nif','direccion','contacto','contrato'];
const msg=t=>{$('estadoConsultoras').textContent=t;};
function bloquear(v){ocupado=v; $('nueva').disabled=v||!maestro; $('guardar').disabled=v||!maestro; $('listaConsultoras').querySelectorAll('button').forEach(b=>b.disabled=v);}
async function cargar(){
 const token=await window.obtenerDropboxAccessToken();
 const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path})}});
 if(!r.ok)throw Error('Dropbox: '+r.status+' '+await r.text());
 const d=await r.json(); if(!Array.isArray(d.consultoras))throw Error('Maestro de consultoras no valido');
 const meta=JSON.parse(r.headers.get('Dropbox-API-Result')||'{}'); if(!meta.rev)throw Error('No se pudo obtener la revision del maestro');
 maestro=d;rev=meta.rev; pintar();
}
async function escribir(d){
 const token=await window.obtenerDropboxAccessToken();
 const r=await fetch('https://content.dropboxapi.com/2/files/upload',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/octet-stream','Dropbox-API-Arg':JSON.stringify({path,mode:{'.tag':'update',update:rev},autorename:false,mute:true,strict_conflict:true})},body:JSON.stringify(d,null,2)});
 if(!r.ok)throw Error('No se guardaron los cambios: '+r.status+' '+await r.text());
 const meta=await r.json(); maestro=d;rev=meta.rev;pintar();
}
function pintar(){const l=$('listaConsultoras');l.replaceChildren();if(!maestro.consultoras.length){l.textContent='No hay consultoras autorizadas.';return;} maestro.consultoras.forEach((c,i)=>{const fila=document.createElement('div');fila.className='filaConsultora';const t=document.createElement('span');t.textContent=(c.nombre||'')+' | '+(c.nif||'')+' | '+(c.contrato||'');fila.append(t);for(const [nombre,fn] of [['VER',()=>editar(i,true)],['MODIFICAR',()=>editar(i,false)],['BORRAR',()=>borrar(i)]]){const b=document.createElement('button');b.type='button';b.textContent=nombre;b.onclick=fn;fila.append(b);}l.append(fila);});}
function editar(i,solo){actual=i;const c=i===null?{}:maestro.consultoras[i];$('datos').reset();for(const k of campos){$(k).value=c[k]|| (k==='contrato'?'Estándar':'');$(k).disabled=solo;}for(const k of ['blanco','azul']){$(k).disabled=solo;const img=$(k+'Vista');const src=c['logo_'+k];img.hidden=!(typeof src==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,/.test(src));if(!img.hidden)img.src=src;else img.removeAttribute('src');} $('guardar').hidden=solo;$('datos').hidden=false;}
function imagen(file){return new Promise((ok,no)=>{if(!file)return ok(null);if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type))return no(Error('Logo: utiliza PNG, JPG, WEBP o GIF'));if(file.size>5*1024*1024)return no(Error('Logo superior a 5 MB'));const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error('No se pudo leer el logo'));r.readAsDataURL(file);});}
async function tarea(fn){if(ocupado)return;bloquear(true);try{await fn();}catch(e){msg(e.message);}finally{bloquear(false);}}
function borrar(i){if(!confirm('Borrar esta consultora?'))return;tarea(async()=>{const d={...maestro,consultoras:maestro.consultoras.filter((_,j)=>j!==i)};await escribir(d);$('datos').hidden=true;msg('Consultora borrada.');});}
$('alta').onclick=()=>{ $('ficha').hidden=false;$('datos').hidden=true;maestro=null;msg('Cargando consultoras...');tarea(async()=>{await cargar();msg('');});$('ficha').scrollIntoView();};
$('nueva').onclick=()=>editar(null,false);
$('volver').onclick=()=>{$('ficha').hidden=true;};
$('cancelar').onclick=()=>{$('datos').hidden=true;};
$('datos').onsubmit=e=>{e.preventDefault();tarea(async()=>{const c=actual===null?{id:crypto.randomUUID()}:{...maestro.consultoras[actual]};for(const k of campos)c[k]=$(k).value.trim();if(maestro.consultoras.some((x,i)=>i!==actual&&String(x.nif).trim().toUpperCase()===c.nif.toUpperCase()))throw Error('Ya existe una consultora con ese NIF');for(const k of ['blanco','azul']){const v=await imagen($(k).files[0]);if(v)c['logo_'+k]=v;}const lista=maestro.consultoras.slice();if(actual===null)lista.push(c);else lista[actual]=c;await escribir({...maestro,consultoras:lista});$('datos').hidden=true;msg('Consultora guardada en Dropbox.');});};
})();
