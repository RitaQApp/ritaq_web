import catalogo from '../sistemas/menu.js';
const $=id=>document.getElementById(id);
const abrir=(titulo,detalle,acceso=false)=>{$('portada').hidden=true;$('visor').hidden=false;$('contenido').textContent=titulo;$('detalle').textContent=detalle;$('cambiar').hidden=!acceso;};
export function mostrarPortada(cliente){
 const doc=new DOMParser().parseFromString(catalogo,'text/html');
 const permisos=Array.isArray(cliente.sistemas)?cliente.sistemas:[];
 for(const [origen,destino,comun] of [['.sistemasComunes button','comunes',true],['.sistemasGrandes button','sistemas',false]]){
  const zona=$(destino);zona.replaceChildren();
  for(const original of doc.querySelectorAll(origen)){
   const nombre=original.textContent.trim(),b=document.createElement('button');b.type='button';b.textContent=nombre;b.style.setProperty('--tono',original.style.getPropertyValue('--tono')||'#008B95');b.disabled=!comun&&!permisos.includes(nombre);b.onclick=()=>abrir(nombre,'Visor de consulta pendiente de contenido.');zona.append(b);
  }
 }
 $('portada').hidden=false;$('visor').hidden=true;
 $('accesos').onclick=()=>abrir('00.- Gestión de Accesos','Gestión de la contraseña del cliente.',true);
 $('avisos').onclick=()=>abrir('0.- Avisos y comunicaciones','Módulo de comunicaciones pendiente de conexión.');
 $('volver').onclick=()=>{$('visor').hidden=true;$('portada').hidden=false;};
}
