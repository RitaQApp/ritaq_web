import {lector} from './lectura.js?v=60';
import {el} from '../profesionales/datos.js?v=16';
const css=`
@font-face{font-family:Tecnico;src:url('${new URL('../tecnico.ttf',import.meta.url)}')}
@page{size:A4 portrait;margin:0}
*{box-sizing:border-box}
body{margin:0;color:#101820;font:11pt/1.2 Tecnico,sans-serif;overflow-wrap:anywhere;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.hoja{display:flex;flex-direction:column;width:210mm;height:296mm;padding:10mm 15mm 9mm 25mm;background:white;margin:auto;break-after:page}
.hoja:last-child{break-after:auto}
header{display:grid;grid-template-columns:24mm 1fr 23mm;align-items:center;text-align:center;border:1px solid #002060;font-size:9pt;color:#002060;padding:1mm;flex:none}
header img{max-height:10mm}header strong{display:block;font-size:11pt}
footer{text-align:right;font-size:9pt;color:#002060;height:5mm;flex:none}
main{flex:1;min-height:0;margin:3mm 0;display:flow-root}
h2,h3{font-size:13pt;margin:6pt 0 3pt;color:#002060}h3{font-size:12pt}
p{margin:3pt 0;text-align:justify}
img{display:block;margin:auto;max-width:100%;max-height:220mm;object-fit:contain}
table{width:100%;border-collapse:collapse;margin:4px auto;font:inherit}
td,th{padding:3px;border-bottom:1px solid #bbc9cf;text-align:left;overflow-wrap:anywhere}
.her-resultados{table-layout:fixed;width:100%!important}
.her-resultados :is(td,th):nth-child(1){width:34%}
.her-resultados :is(td,th):nth-child(n+2):nth-child(-n+4){width:7%}
.her-resultados :is(td,th):nth-child(5){width:20%}
.aviso{border:1px solid #002060;color:#002060;padding:5pt;margin:0 0 5pt;font-size:10pt}
.parcial{color:#97001c;background:#c0000015;border-color:#c00000}
.indice,.indice p{font:10pt/1 Tecnico,sans-serif;text-align:justify;margin:0;padding:0}
.indice p{display:flex;align-items:baseline;align-items:last baseline;gap:3pt}
.indice .texto{min-width:0;max-width:calc(100% - 35pt);text-align:justify}
.indice .puntos{flex:1;border-bottom:1px dotted #697689}
.indice .numero{width:25pt;text-align:right;flex:none}
.indice .sub{padding-left:12pt}
@media screen{body{background:#e2e8ec}.hoja{margin:10px auto;box-shadow:0 1px 5px #00206030}}
`;
function hoja(d,cab){
 const h=el('section'),main=el('main'),pie=el('footer');h.className='hoja';
 h.append(cab.cloneNode(true),main,pie);d.body.append(h);
 return {h,main,pie};
}
function cabe(main){return main.scrollHeight<=main.clientHeight;}
function paginar(d,cab,origen){
 const paginas=[],entradas=[];
 let main;
 function nueva(){
   const p=hoja(d,cab);paginas.push(p);main=p.main;
 }
 nueva();
 function poner(n){
   main.append(n);if(cabe(main))return;
   n.remove();
   if(main.children.length){nueva();main.append(n);if(cabe(main))return;n.remove();}
   throw Error('Un bloque supera el alto de la página. Revisa sus dimensiones antes de imprimir.');
 }
 function parrafo(n){
   let texto=n.textContent;
   while(texto){
     const tramo=n.cloneNode(false);tramo.textContent=texto;main.append(tramo);
     if(cabe(main))break;
     tramo.remove();
     if(main.children.length&&main.clientHeight-main.scrollHeight<0){nueva();continue;}
     main.append(tramo);
     let a=0,b=texto.length;
     while(b-a>1){
       const m=Math.floor((a+b)/2);tramo.textContent=texto.slice(0,m);
       if(cabe(main))a=m;else b=m;
     }
     if(!a){tramo.remove();if(!main.children.length)throw Error('No cabe el texto.');nueva();continue;}
     const espacio=texto.lastIndexOf(' ',a-1);if(espacio>a/2)a=espacio+1;
     tramo.textContent=texto.slice(0,a);texto=texto.slice(a);nueva();
   }
 }
 function tabla(t){
   const filas=Array.from(t.rows).filter(r=>r.parentElement.tagName!=='THEAD');
   let copia,body;
   function empezar(){
     copia=t.cloneNode(false);
     if(t.tHead)copia.append(t.tHead.cloneNode(true));
     body=el('tbody');copia.append(body);main.append(copia);
   }
   empezar();
   for(const f of filas){
     body.append(f);
     if(!cabe(main)){
       f.remove();if(!body.children.length)copia.remove();
       nueva();empezar();body.append(f);
       if(!cabe(main))throw Error('Una fila de tabla ocupa más de una página. Revisa su contenido.');
     }
   }
 }
 function procesar(n){
   if(n.tagName==='DIV'){for(const hijo of Array.from(n.children))procesar(hijo);return;}
   if(n.tagName==='TABLE'){tabla(n);return;}
   if(n.tagName==='P'){parrafo(n);return;}
   if(/^H[23]$/.test(n.tagName)){
     const reserva=el('div');reserva.style.height='12mm';
     main.append(n,reserva);const falta=!cabe(main);reserva.remove();n.remove();
     if(falta&&main.children.length)nueva();
     poner(n);entradas.push({texto:n.textContent,sub:n.tagName==='H3',pagina:paginas.length});return;
   }
   poner(n);
 }
 for(const n of Array.from(origen.children))procesar(n);
 return {paginas,entradas};
}
function indice(d,cab,avisos,entradas){
 const hojas=[],numeros=[];
 let main;
 function nueva(){
   const h=hoja(d,cab);hojas.push(h);main=h.main;
   if(hojas.length===1)main.append(...avisos);
   const titulo=el('div','ÍNDICE');titulo.style.cssText='font:bold 10pt/1 Tecnico,sans-serif;color:#002060';
   main.append(titulo);
 }
 nueva();
 for(const e of entradas){
   const linea=el('div'),p=el('p'),t=el('span',e.texto),puntos=el('span'),n=el('span','000');
   linea.className='indice';if(e.sub)p.className='sub';
   t.className='texto';puntos.className='puntos';n.className='numero';
   p.append(t,puntos,n);linea.append(p);main.append(linea);
   if(!cabe(main)){linea.remove();nueva();main.append(linea);if(!cabe(main))throw Error('Título del índice demasiado largo.');}
   numeros.push([n,e.pagina]);
 }
 for(const [n,pagina] of numeros)n.textContent=String(pagina+hojas.length);
 return hojas;
}
export async function imprimir(w,c,elegidos,organizacion,centro,parcial){
 const d=w.document;
 try{
   d.title=centro?'Plan de Autoprotección · '+centro.nombre:'Información Documentada del Sistema a Demanda';
   d.head.append(el('style',css));
   const cab=el('header'),logo=el('div'),texto=el('div');
   if(/^data:image\/(png|jpeg|webp|gif);base64,/.test(c.logo_azul||'')){const im=el('img');im.src=c.logo_azul;logo.append(im);}
   texto.append(el('strong',centro?'PLAN DE AUTOPROTECCIÓN':d.title),el('div',c.nombre));
   if(centro)texto.append(el('strong',[centro.nombre,centro.direccion].filter(Boolean).join(' · ')));
   cab.append(logo,texto,el('div',new Date().toLocaleDateString('es-ES')));
   const aviso=el('div','COPIA NO CONTROLADA. Este PDF refleja el contenido de RitaQ en la fecha de emisión. La copia descargada no se actualiza cuando cambia el original. Esta indicación no implica que sea un borrador ni que carezca de validez. Comprueba en RitaQ que siga vigente antes de utilizarla.');
   aviso.className='aviso';const avisos=[aviso];
   if(parcial){
     const alerta=el('div','EXTRACTO PARCIAL DEL PLAN DE AUTOPROTECCIÓN. Este documento recoge únicamente parte de la información de la instalación y no sustituye al plan completo.');
     alerta.className='aviso parcial';avisos.push(alerta);
   }
   const origen=el('section'),lectura=lector(origen);
   for(const o of elegidos){
     if(o.doc)lectura.mostrar(o.doc,centro?null:o.anexos,!!centro);
     else lectura.organizacion(organizacion(c,false).querySelector('table'));
   }
   if(!origen.children.length)throw Error('La selección no tiene contenido para imprimir.');
   d.body.append(cab,origen);
   await Promise.all([d.fonts.load('11pt Tecnico'),d.fonts.load('10pt Tecnico'),...Array.from(d.images,img=>img.decode())]);
   await d.fonts.ready;
   cab.remove();origen.remove();
   const {paginas,entradas}=paginar(d,cab,origen);
   if(!entradas.length)entradas.push({texto:'Contenido seleccionado',pagina:1});
   const primeras=indice(d,cab,avisos,entradas);
   const todas=[...primeras,...paginas];
   d.body.replaceChildren(...todas.map(x=>x.h));
   todas.forEach((p,i)=>{p.pie.textContent='Página '+(i+1)+' de '+todas.length;});
   await Promise.all(Array.from(d.images,img=>img.decode()));
   if(todas.some(p=>!cabe(p.main)))throw Error('La composición ha cambiado. Revisa el contenido antes de imprimir.');
   w.print();
 }catch(e){d.body.replaceChildren(el('p','No se ha podido generar el documento. '+e.message));}
}
