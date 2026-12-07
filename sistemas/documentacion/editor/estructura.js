import {el,boton,campo} from './dom.js';
import {seccion} from './datos.js';
import {bloques} from './bloques.js';
export function estructura(parent,doc,redibujar){bloques(parent,doc.bloques,redibujar);function pintar(lista,p,nivel){lista.forEach((s,i)=>{const c=el('section',undefined,p);c.className='ed-section';el('h3',nivel,c);campo(c,'Número',s,'numero');campo(c,'Título',s,'titulo');bloques(c,s.bloques,redibujar);if(nivel==='Capítulo'){pintar(s.apartados,c,'Apartado');boton(c,'Añadir apartado',()=>{s.apartados.push(seccion());redibujar();});}boton(c,'Borrar '+nivel.toLowerCase(),()=>{if(confirm('¿Borrar sección y contenido?')){lista.splice(i,1);redibujar();}});});}pintar(doc.capitulos,parent,'Capítulo');boton(parent,'Añadir capítulo',()=>{doc.capitulos.push(seccion());redibujar();});}
