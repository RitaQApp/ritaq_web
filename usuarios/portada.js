import catalogo from '../sistemas/menu.js';
import {mostrarDocumentacion} from './documentacion.js?v=120';
const $=id=>document.getElementById(id);
const abrir=(titulo,detalle,acceso=false)=>{document.getElementById('panelComunicaciones')?.remove();document.getElementById('documentacionCliente')?.remove();$('portada').hidden=true;$('visor').hidden=false;$('contenido').textContent=titulo;$('detalle').textContent=detalle;$('cambiar').hidden=!acceso;};
export function mostrarPortada(cliente,actor,gestion,co){
 const doc=new DOMParser().parseFromString(catalogo,'text/html');
 let puedeLeerDocumentacion=false;
 const permisos=Array.isArray(cliente.sistemas)?cliente.sistemas:[];
 for(const [origen,destino,comun] of [['.sistemasComunes button','comunes',true],['.sistemasGrandes button','sistemas',false]]){
  const zona=$(destino);zona.replaceChildren();
  for(const original of doc.querySelectorAll(origen)){
   const nombre=original.textContent.trim(),b=document.createElement('button');b.type='button';b.textContent=nombre;b.style.setProperty('--tono',original.style.getPropertyValue('--tono')||'#008B95');b.disabled=(!comun&&!permisos.includes(nombre))||(!actor?.superadmin&&!!actor&&!actor.permisos?.includes(nombre));if(original.id==='abrirDocumentacion')puedeLeerDocumentacion=!b.disabled;b.onclick=()=>{if(b.disabled)return;if(comun&&/informaci.n documentada/i.test(nombre)){abrir(nombre,'');mostrarDocumentacion($('visor'),cliente,co);}else if(original.id==='abrirSalud'&&puedeLeerDocumentacion){
     abrir(nombre,'');mostrarDocumentacion($('visor'),cliente,co,false,true);
   }else abrir(nombre,'Visor de consulta pendiente de contenido.');};zona.append(b);
  }
 }
 $('generadorNC').onclick=()=>{abrir('GENERADOR DE DOCUMENTOS N/C','Elementos disponibles para generar documentos.');mostrarDocumentacion($('visor'),cliente,co,true,false,puedeLeerDocumentacion);};
 $('portada').hidden=false;$('visor').hidden=true;
 $('accesos').disabled=!!actor&&actor.funcion!=='Administrador del Sistema (QM)'; $('accesos').onclick=()=>{abrir('00.- Gestión de Accesos','');document.getElementById('gestionAccesos')?.remove();$('visor').append(gestion());}; $('avisos').disabled=false; $('avisos').onclick=()=>alert('Comunicaciones: cargando módulo'); import('./comunicaciones.js?v=42').then(({comunicaciones})=>comunicaciones(co,cliente,actor,$('avisos'))).catch(e=>{console.error(e);$('avisos').onclick=()=>alert('Comunicaciones no disponibles: '+e.message);});
 $('volver').onclick=()=>{document.getElementById('documentacionCliente')?.remove();document.getElementById('panelComunicaciones')?.remove();document.getElementById('gestionAccesos')?.remove();$('visor').hidden=true;$('portada').hidden=false;};
}
