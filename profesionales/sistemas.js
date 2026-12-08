export default {"titulo": "2.- Sistemas de los Clientes", "icono": "<path d=\"m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5\"/>"};
import {iniciar,guardar,maestro,el,boton} from './datos.js?v=16';
import catalogo from '../sistemas/menu.js';
export async function abrir(p,id){
 const doc=new DOMParser().parseFromString(catalogo,'text/html');
 const opciones=[...doc.querySelectorAll('.sistemasGrandes button')].map(b=>b.textContent.trim());
 if(!opciones.length)throw Error('No se encuentra el catálogo de sistemas de Gatera.');
 let {datos,rev}=await iniciar(id);
 const buscar=el('input'),lista=el('div'),estado=el('p');buscar.placeholder='Buscar nombre, NIF o código';
 const ventana=el('dialog');ventana.style.cssText='width:min(90%,650px);border:2px solid #008B95;border-radius:8px;color:#008B95;font:inherit';
 function editar(c){ventana.replaceChildren();ventana.append(el('h2','Sistemas: '+c.nombre));const checks=opciones.map(s=>{const l=el('label'),i=el('input');i.type='checkbox';i.style.width='auto';i.checked=Array.isArray(c.sistemas)&&c.sistemas.includes(s);l.append(i,document.createTextNode(' '+s));ventana.append(l);return i;});const aviso=el('p');const guardarBtn=boton('GUARDAR',async()=>{guardarBtn.disabled=true;cancelar.disabled=true;try{const sistemas=opciones.filter((s,i)=>checks[i].checked);const copia={...datos,clientes:datos.clientes.map(x=>x.codigo===c.codigo?{...x,sistemas}:x)};rev=await guardar(maestro(id),copia,rev);datos=copia;ventana.close();estado.textContent='Sistemas guardados.';mostrar();}catch(e){aviso.textContent=e.message;}finally{guardarBtn.disabled=false;cancelar.disabled=false;}});const cancelar=boton('CANCELAR',()=>ventana.close());ventana.append(aviso,cancelar,guardarBtn);ventana.showModal();}
 function mostrar(){lista.replaceChildren();for(const c of datos.clientes.filter(x=>x.activo!==false&&[x.nombre,x.nif,x.codigo].join(' ').toLowerCase().includes(buscar.value.toLowerCase()))){const r=el('div');r.className='registro';r.style.gridTemplateColumns='55px 85px minmax(180px,1fr) auto';const n=el('div',String(c.numero??String(c.codigo).split('-').pop()).padStart(3,'0'));const logo=el('img');logo.className='logo-cliente';logo.alt='';const valido=/^data:image\/(png|jpeg|webp|gif);base64,/.test(c.logo_azul||'');if(valido)logo.src=c.logo_azul;const hueco=el('div','—');hueco.className='logo-cliente';const nombre=boton(c.nombre,()=>editar(c));nombre.className='nombre-cliente';r.append(n,valido?logo:hueco,nombre,boton('EDITAR',()=>editar(c)));lista.append(r);}if(!lista.children.length)lista.append(el('p','No hay clientes para mostrar.'));}
 buscar.oninput=mostrar;p.append(buscar,estado,lista,ventana);mostrar();
}
