import {montar} from './documentacion/editor/inicio.js?v=73';

export function iniciarSalud(){
 const id = key => document.getElementById(key);
 id('modulosSistemas').insertAdjacentHTML('beforeend', `
 <section hidden id="menuSalud">
   <h2>Salud Laboral y Emergencias</h2>
   <div class="tilesSalud">
     <button type="button" id="abrirPAU">Autoprotección</button>
     <button type="button" data-apartado>Simulacros de Evacuación</button>
     <button type="button" data-apartado>Resúmenes de Simulacros</button>
     <button type="button" data-apartado>Formación del Personal</button>
     <button type="button" data-apartado>Circulares</button>
     <button type="button" id="incidenciasSalud">Incidencias</button>
   </div>
   <button id="volverSalud" type="button">Volver</button>
 </section>
 <section hidden id="apartadoSalud">
   <h2 tabindex="-1" id="tituloApartadoSalud"></h2>
   <p>Este apartado todavía no tiene contenido.</p>
   <button id="volverApartadoSalud" type="button">Volver</button>
 </section>
 <section hidden id="menuIncidencias">
   <h2 tabindex="-1" id="tituloIncidencias">Incidencias y Evaluación del Desempeño</h2>
   <p>Este apartado común todavía no tiene contenido.</p>
   <button id="volverIncidencias" type="button">Volver</button>
 </section>
 <section hidden id="tipoPAU">
   <h2>Autoprotección</h2>
   <div class="tilesSalud">
     <button type="button" id="generalesPAU">Elementos generales</button>
     <button type="button" id="especificosPAU">Elementos específicos</button>
   </div>
   <button id="volverTipoPAU" type="button">Volver</button>
 </section>
 <section hidden id="menuEspecificosPAU">
   <h2 tabindex="-1" id="tituloEspecificosPAU">Autoprotección · Elementos específicos</h2>
   <div class="tilesSalud">
     <button type="button" id="capitulo1PAU">1. Identificación de titulares y emplazamiento</button>
     <button type="button" id="capitulo2PAU">2. Descripción de la actividad y del medio físico</button>
     <button type="button" id="capitulo4PAU">4. Medidas y medios de autoprotección</button>
     <button type="button" id="capitulo5PAU">5. Mantenimiento de instalaciones y equipos</button>
     <button type="button" id="planosPAU">PLANOS</button>
   </div>
   <section id="listaPlantillasPAU">
  <h2 tabindex="-1" id="tituloRegistroPAU">Plantillas aprobadas</h2>
  <div id="registroPAU"></div>
   </section>
   <button id="volverEspecificosPAU" type="button">Volver</button>
 </section>
 <section hidden id="disenarCapitulo1">
   <h2 tabindex="-1" id="tituloFormulario1">1. Identificación de titulares y emplazamiento</h2>
   <div id="formularioPAU1"></div>
   <button id="volverFormulario1" type="button">Volver</button>
 </section>
 <section hidden id="disenarCapitulo2">
   <h2 tabindex="-1" id="tituloFormulario2">2. Descripción de la actividad y del medio físico</h2>
   <div id="pau2"></div>
   <button id="volverFormulario2" type="button">Volver</button>
 </section>
 <section hidden id="detalleEspecificoPAU">
   <h2 tabindex="-1" id="tituloDetallePAU"></h2>
   <p>Este apartado todavía no tiene contenido.</p>
   <button id="volverDetallePAU" type="button">Volver</button>
 </section>
 <section hidden id="menuPAU">
   <h2 tabindex="-1" id="tituloPAU">Autoprotección</h2>
   <div class="contenidoDoc" data-familia="09"></div>
   <button id="volverPAU" type="button">Volver</button>
 </section>
 <style>
 .tilesSalud{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .tilesSalud button{width:100%;min-height:115px;height:auto;padding:10px;overflow-wrap:anywhere;margin:0;font-size:21px;color:#b50000;background:rgba(204,0,0,.30);border:1px solid #cc0000;cursor:pointer}
 .tilesSalud button:hover,.tilesSalud button:focus-visible{background:rgba(204,0,0,.38)}
 #planosPAU{grid-column:1 / -1}
 #incidenciasSalud{color:var(--azul);border-color:var(--azul);background:rgba(0,32,96,.30)}
 #incidenciasSalud:hover,#incidenciasSalud:focus-visible{background:rgba(0,32,96,.38)}
 @media(max-width:540px){.tilesSalud{grid-template-columns:1fr}.tilesSalud button{min-height:75px;font-size:19px}}
 #menuPAU .contenidoDoc{min-width:0;overflow-x:auto;text-align:left}
 #menuPAU .rd-bar,#menuPAU .rd-tabs{flex-wrap:wrap}
 #menuPAU .rd-bar button,#menuPAU .rd-tabs button{height:auto;min-height:42px;white-space:normal}
 #menuPAU .pau-list button{display:block;width:100%;margin:0;border:0;border-bottom:1px solid #b9d8da;border-radius:0;text-align:left;color:#002060;overflow-wrap:anywhere}
 #menuPAU .pau-list button:hover,#menuPAU .pau-list button:focus-visible{background:#e5f4f4}
 #menuPAU .rd-bar button:first-child{background:rgba(0,139,149,.17)}
 @media(max-width:540px){#menuPAU .rd-tabs{grid-template-columns:1fr}}
 </style>`);
 function link(button,from,to,target){
   id(button).onclick=()=>{
     if(to==='menuPAU'&&!mounted){
       montar(id('menuPAU'));
       mounted=true;
     }
     id(from).hidden=true;
     id(to).hidden=false;
     id(target).focus();
   };
 }
 function abrirApartado(origen,boton,seccion,titulo,volver){
   origen.hidden=true;
   seccion.hidden=false;
   titulo.focus();
   volver.onclick=()=>{
     seccion.hidden=true;
     origen.hidden=false;
     if(origen===especificos)refrescarRegistro();
     boton.focus();
   };
 }
 const acceso=document.createElement('button');
 acceso.type='button';acceso.id='accesoPlantillasPAU';
 acceso.textContent='Plantillas aprobadas · Autoprotección';
 acceso.style.cssText='grid-column:1/-1;height:auto;min-height:62px;padding:12px;color:#00595f';
 const tiles=document.querySelector('.tiles');
 tiles.append(acceso);
 const especificos=id('menuEspecificosPAU'),atras=id('volverEspecificosPAU');
 let directo=false;
 function refrescarRegistro(){
   catalogoPlantillasPAU(id('registroPAU'),atras);
 }
 acceso.onclick=()=>{
   directo=true;tiles.hidden=true;id('ficha').hidden=true;
   especificos.hidden=false;refrescarRegistro();
   id('tituloRegistroPAU').focus();
   id('tituloRegistroPAU').scrollIntoView({block:'start'});
 };
 let reabrirFormulario;
 id('capitulo1PAU').onclick=async()=>{
   const panel=id('formularioPAU1'),volver=id('volverFormulario1');
   abrirApartado(id('menuEspecificosPAU'),id('capitulo1PAU'),id('disenarCapitulo1'),id('tituloFormulario1'),volver);
   if(reabrirFormulario)return reabrirFormulario();
   panel.textContent='Abriendo el diseñador…';volver.disabled=true;
   try{
     const {iniciarFormulario}=await import('./pau-formulario.js?v=104');
     panel.replaceChildren();volver.disabled=false;
     reabrirFormulario=iniciarFormulario(panel,volver);
   }catch(e){panel.textContent='No se pudo abrir el diseñador. '+e.message;volver.disabled=false;}
 };
 for(const key of ['capitulo2PAU','planosPAU'])id(key).onclick=async()=>{
   const p=id('pau2'),v=id('volverFormulario2');
   abrirApartado(id('menuEspecificosPAU'),id(key),id('disenarCapitulo2'),id('tituloFormulario2'),v);
   p.textContent='Abriendo el editor…';v.disabled=true;
   try{await abrirCapituloDos(p,v,key==='planosPAU');}
   catch(e){p.textContent='No se pudo cargar el capítulo 2. '+e.message;}
   finally{v.disabled=false;}
 };
 for(const key of ['capitulo4PAU','capitulo5PAU']){
   const boton=id(key);
   boton.onclick=()=>{
     id('tituloDetallePAU').textContent=boton.textContent;
     abrirApartado(id('menuEspecificosPAU'),boton,id('detalleEspecificoPAU'),id('tituloDetallePAU'),id('volverDetallePAU'));
   };
 }
 const salud=id('menuSalud');
 for(const boton of salud.querySelectorAll('[data-apartado]')){
   boton.onclick=()=>{
     id('tituloApartadoSalud').textContent=boton.textContent;
     abrirApartado(salud,boton,id('apartadoSalud'),id('tituloApartadoSalud'),id('volverApartadoSalud'));
   };
 }
 const sistemas=id('menuSistemas');
 const comun=[...sistemas.querySelectorAll('.sistemasComunes button')].find(b=>b.textContent.includes('Incidencias'));
 function conectarIncidencias(origen,boton){
   boton.removeAttribute('aria-disabled');
   boton.style.cursor='pointer';
   boton.onclick=()=>abrirApartado(origen,boton,id('menuIncidencias'),id('tituloIncidencias'),id('volverIncidencias'));
 }
 if(comun)conectarIncidencias(sistemas,comun);
 conectarIncidencias(salud,id('incidenciasSalud'));
 let mounted=false;
 link('abrirSalud','menuSistemas','menuSalud','abrirPAU');
 link('volverSalud','menuSalud','menuSistemas','abrirSalud');
 link('abrirPAU','menuSalud','tipoPAU','generalesPAU');
 link('volverTipoPAU','tipoPAU','menuSalud','abrirPAU');
 link('generalesPAU','tipoPAU','menuPAU','tituloPAU');
 link('volverPAU','menuPAU','tipoPAU','generalesPAU');
 link('especificosPAU','tipoPAU','menuEspecificosPAU','tituloEspecificosPAU');
 id('especificosPAU').addEventListener('click',()=>{directo=false;refrescarRegistro();});
 atras.onclick=()=>{
   especificos.hidden=true;
   if(directo){tiles.hidden=false;acceso.focus();}
   else{id('tipoPAU').hidden=false;id('especificosPAU').focus();}
   directo=false;
 };
}

import {leer,guardar} from '../profesionales/datos.js?v=16';
const archivo2='09_PLANTILLA_PAU_2.json';
const tipos2={plano:'Plano del anexo',texto:'Texto variable',fijo:'Texto común',ficha:'Ficha de datos',tabla:'Tabla de filas variables',imagen:'Imágenes y pies de foto'};
const modalidades2={comun:'Común',opcional:'Opcional',condicional:'Si procede'};
function modelo2(){
 const bloque=(id,tipo,nombre,modo='comun',repetible=false,campos='')=>({
  id,tipo,nombre,modo,repetible,contenido:'',
  campos:campos?campos.split('|').map((s,i)=>({id:id+'-c'+i,nombre:s.replace(/^\?/,''),
    modo:s.startsWith('?')?'condicional':'comun',tipo:'texto',origen:''})):[]
 });
 const txt=(id,n,m,r)=>bloque(id,'texto',n,m,r);
 const plano=(id,n)=>bloque(id,'plano',n,'condicional',true);
 const fotos=(id,n)=>bloque(id,'imagen',n,'opcional',true);
 const tabla=(id,n,c,m='condicional')=>bloque(id,'tabla',n,m,true,c);
 const apart=(id,nombre,...bloques)=>({id,nombre,modo:'comun',repetible:false,bloques});
 const ficha=bloque('datos','ficha','Datos generales','comun',false,'Ubicación|Uso principal|?Plantas sobre rasante|?Plantas bajo rasante|?Altura de evacuación descendente (m)|?Altura de evacuación ascendente (m)|?Superficie construida (m²)|?Superficie exterior (m²)');
 ficha.campos[0].origen='instalacion.direccion';
 ficha.campos.slice(2).forEach(c=>c.tipo='numero');
 return {version:1,capitulo:'2',revision:0,anexo:{titulo:'Planos',posicionPlan:'P1',origen:'2',orden:'primeraReferencia',capitulo:{anchoPorcentaje:65,centrado:true,mostrarReferencia:true,mostrarTitulo:true},hoja:{ajuste:'pagina',orientacion:'automatica'},clave:'planoId'},apartados:[
  apart('actividad','Descripción de las actividades desarrolladas',
   txt('principal','Actividad principal, usos y funcionamiento'),
   txt('otras','Actividades complementarias, temporales o estacionales','condicional',true),
   tabla('periodos','Horarios y periodos de actividad','Actividad|Zona|Periodo|Horario|?Observaciones','opcional')),
  apart('centro','Descripción del centro, dependencias e instalaciones',
   ficha,txt('conjunto','Descripción del conjunto y distribución de espacios'),
   tabla('zonas','Edificios, plantas y zonas','Zona o sector|?Edificio o pabellón|?Planta|?Superficie (m²)'),
   txt('edificio','Descripción por edificio, pabellón o área exterior','condicional',true),
   tabla('espacios','Espacios, superficies y ocupación','Zona|?Edificio|?Planta|Dependencia o espacio|?Superficie (m²)|Actividad|?Ocupación (personas)|?Peligros asociados','comun'),
   plano('plantas','Distribución por edificios y plantas'),fotos('fotosCentro','Vistas del centro y sus dependencias'),
   txt('construccion','Características constructivas y resistencia de materiales','condicional',true),
   tabla('sectores','Sectores de incendio','Edificio|Sector|Plantas o zonas|?Superficie (m²)|?Compartimentación'),
   txt('servicios','Instalaciones y servicios. Ubicación de cuadros y cortes de suministro','condicional',true),
   plano('sectoresPlano','Sectores, instalaciones y medios de protección'),fotos('fotosServicios','Sectores, instalaciones y servicios')),
  apart('usuarios','Clasificación y descripción de los usuarios',
   txt('grupos','Tipos de usuarios, autonomía y necesidades de asistencia'),
   tabla('ocupacion','Ocupación por colectivo o zona','Colectivo o zona|?Turno|?Ocupación media|?Ocupación máxima|?Necesidades de ayuda'),
   txt('pernocta','Alojamiento, pernocta y ocupación nocturna','condicional')),
  apart('entorno','Situación, emplazamiento y entorno',
   txt('situacion','Situación y referencias de localización'),
   plano('planoSituacion','Plano de situación y emplazamiento'),
   txt('limites','Límites, colindantes y características del entorno'),
   ...['Urbano','Rural','Industrial','Natural'].map(n=>txt('entorno-'+n,'Entorno '+n.toLowerCase(),'condicional')),
   fotos('vistas','Fotografías del entorno')),
  apart('accesos','Accesos y condiciones de accesibilidad para la ayuda externa',
   txt('aproximacion','Vías de aproximación y acceso de los servicios de emergencia'),
   txt('entrada','Accesos al recinto y a cada edificio','condicional',true),
   tabla('cuadroAccesos','Cuadro de accesos','Acceso|Situación|?Edificio o fachada|?Ancho libre (m)|?Altura libre (m)|?Restricciones y maniobra'),
   fotos('fotosAccesos','Fotografías de accesos y fachadas'),plano('planoAccesos','Accesos y zonas de maniobra')),
  apart('evacuacion','Vías y condiciones de evacuación',
   txt('recorridos','Recorridos, salidas y condiciones de evacuación','comun',true),
   tabla('horizontal','Evacuación horizontal','?Edificio|?Planta|Puerta o salida|Zona|Vía de evacuación|Ocupación teórica|Ancho disponible (m)|?Ancho necesario (m)|?Capacidad|?Flujo teórico|Valoración'),
   tabla('vertical','Evacuación vertical','?Edificio|Plantas|Escalera o rampa|?Sentido|Ocupación|Ancho útil (m)|?Capacidad|Valoración'),
   txt('general','Evacuación general y confluencia de recorridos','condicional',true),
   fotos('fotosEvac','Fotografías de recorridos y salidas'),plano('planoEvac','Vías y salidas de evacuación'),plano('otrosPlanos','Otros planos de la instalación'))
 ]};
}
function validar2(d){
 if(d?.version!==1||d.capitulo!=='2'||!Number.isSafeInteger(d.revision)||!d.apartados?.length)throw Error('Revisa la estructura del capítulo 2.');
 const ids=new Set();
 function revisar(x){
  if(!x.id||ids.has(x.id)||!x.nombre?.trim()||!Object.hasOwn(modalidades2,x.modo))throw Error('Revisa el nombre y la configuración de cada apartado, bloque y campo.');
  ids.add(x.id);
 }
 for(const a of d.apartados){
  revisar(a);if(!a.bloques?.length)throw Error('Añade contenido en '+a.nombre);
  for(const b of a.bloques){
   revisar(b);if(!Object.hasOwn(tipos2,b.tipo))throw Error('Tipo de bloque desconocido.');
   if(b.tipo==='fijo'&&!b.contenido.trim())throw Error('Falta el texto común de '+b.nombre);
   if(['tabla','ficha'].includes(b.tipo)&&!b.campos?.length)throw Error('Añade campos en '+b.nombre);
   b.campos.forEach(revisar);
  }
 }
}
// Almacenar cada imagen una sola vez por instalación. Los bloques conservan sus identificadores.
export function componerPlanos2(d,recursos,enlaces){
 const indice=new Map(),capitulo=new Map();
 for(const a of d.apartados)for(const b of a.bloques){
  if(b.tipo!=='plano')continue;
  const refs=[];
  for(const id of new Set(enlaces.get(b.id)||[])){
   const r=recursos.get(id);
   if(!r?.titulo?.trim()||!r.imagen||!(r.ancho>0&&r.alto>0))throw Error('Plano incompleto en '+b.nombre);
   if(!indice.has(id))indice.set(id,{planoId:id,referencia:'P-'+String(indice.size+1).padStart(2,'0'),titulo:r.titulo,orientacion:r.ancho>r.alto?'horizontal':'vertical'});
   refs.push(indice.get(id));
  }
  capitulo.set(b.id,refs);
 }
 return {capitulo,anexo:[...indice.values()]};
}
async function abrirCapituloDos(p,volver,anexo=false){
 const el=(dest,t,s='',c='')=>{const x=document.createElement(t);x.textContent=s;x.className=c;dest.append(x);return x;};
 p.replaceChildren();el(p,'style',`
 .panel:has(#disenarCapitulo2:not([hidden])){width:min(1120px,100%);max-width:100%;margin:auto}
 #pau2{text-align:left;overflow-wrap:anywhere;line-height:1.35}
 #pau2 .barra{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:10px 0}
 #pau2 button{width:auto;min-height:36px;height:auto;padding:6px 12px;margin:0;font:inherit;background:#e8f4f4;color:#07555c;border:1px solid #008b95;border-radius:6px}
 #pau2 button:hover,#pau2 .activo{background:#00767e;color:#fff}
 #pau2 :is(input,textarea,select){margin:0;padding:7px;font:inherit;min-width:0;color:#002060;background:white;border:1px solid #8db9c1;border-radius:4px;width:auto;max-width:100%}
 #pau2 input,#pau2 textarea{flex:1 1 200px}
 #pau2 .caja{padding:10px 14px;border:1px solid #b0d1d2;border-radius:8px;margin:12px 0;background:white;min-width:0}
 #pau2 .linea{padding:9px 0;border-bottom:1px solid #d6e5e5}
 #pau2 .aviso{background:#edf7f6;color:#124c51;padding:10px;border-left:4px solid #008b95}
 #pau2 .error{background:#fff1ef;color:#a21420;border-color:#a21420}
 #pau2 .quitar{color:#981429;background:#fff3f1;border-color:#bb7676}
 #pau2 .indice{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:7px}
 #pau2 .indice button{text-align:left;padding:10px}
 #pau2 .hueco{border:1px dashed #7fa8aa;background:#f7fbfb;padding:12px;text-align:center;margin:10px auto}
 #pau2 figure{text-align:center;margin:14px auto;max-width:100%}
 #pau2 .hoja{padding:12px;box-shadow:0 1px 5px #00206044;margin:20px auto;background:white;break-before:page}
 #pau2 table{border-collapse:collapse;width:100%;font-size:.94em}
 #pau2 td,#pau2 th{padding:6px;border:1px solid #9dbbbf;text-align:left;min-width:75px}
 #pau2 th{background:#dcf0f0}
 #pau2 summary{cursor:pointer;font-weight:bold}
 #pau2 h3,#pau2 h4{margin:12px 0 6px}
 `);
 const aviso=el(p,'p','','aviso');aviso.setAttribute('role','status');
 const zona=el(p,'div');
 const informar=(s,error=false)=>{aviso.textContent=s;aviso.className='aviso'+(error?' error':'');};
 const btn=(dest,s,fn,c='')=>{const b=el(dest,'button',s,c);b.type='button';b.onclick=fn;return b;};
 const barra=dest=>el(dest,'div','','barra');
 let d,rev,i=0,dirty=false,busy=false,vista=anexo?'anexo':'diseno';
 const marcar=()=>{dirty=true;informar('Cambios en la plantilla sin guardar');};
 const cambio=fn=>{fn();marcar();pintar();};
 function campo(dest,x,k,label,multi=false){
  const z=el(dest,multi?'textarea':'input');z.setAttribute('aria-label',label);z.placeholder=label;z.value=x[k]||'';
  if(multi)z.rows=4;
  z.oninput=()=>{x[k]=z.value;marcar();};return z;
 }
 function lista(dest,x,k,opciones,label){
  const z=el(dest,'select');z.setAttribute('aria-label',label);
  for(const [v,t] of Object.entries(opciones))z.add(new Option(t,v));z.value=x[k];
  z.onchange=()=>cambio(()=>x[k]=z.value);
 }
 function ordenar(dest,x,grupo,apartado=false){
  const j=grupo.indexOf(x);
  for(const n of [-1,1])if(grupo[j+n])btn(dest,n<0?'↑':'↓',()=>cambio(()=>{
   [grupo[j],grupo[j+n]]=[grupo[j+n],grupo[j]];if(apartado)i=j+n;
  })).title=n<0?'Subir':'Bajar';
  if(!apartado||grupo.length>1)btn(dest,'Quitar',()=>{
   if(confirm('¿Quitar de la plantilla «'+x.nombre+'»?'))cambio(()=>{grupo.splice(j,1);i=Math.min(i,d.apartados.length-1);});
  },'quitar');
 }
 function base(nombre){return {id:crypto.randomUUID(),nombre,modo:'opcional'};}
 function nuevoCampo(){return {...base('Nuevo campo'),tipo:'texto',origen:''};}
 function editar(){
  const idx=el(zona,'div','','indice');
  d.apartados.forEach((a,j)=>btn(idx,'2.'+(j+1)+' · '+a.nombre,()=>{i=j;pintar();},j===i?'activo':''));
  const a=d.apartados[i],cab=barra(zona);
  el(cab,'strong','2.'+(i+1));campo(cab,a,'nombre','Nombre del apartado');
  lista(cab,a,'modo',modalidades2,'Aplicación del apartado');ordenar(cab,a,d.apartados,true);
  for(const b of a.bloques){
   const box=el(zona,'div','','caja'),f=barra(box);
   el(f,'strong',tipos2[b.tipo]);campo(f,b,'nombre','Título del bloque');
   lista(f,b,'modo',modalidades2,'Aplicación del bloque');
   if(['texto','ficha'].includes(b.tipo))btn(f,b.repetible?'Repetible':'Único',()=>cambio(()=>b.repetible=!b.repetible));
   ordenar(f,b,a.bloques);
   if(b.tipo==='fijo')campo(barra(box),b,'contenido','Texto común a todas las instalaciones',true);
   if(b.tipo==='plano')el(box,'small','Profesionales podrá cargar o reutilizar un plano. Imagen al 65 % y referencia en el capítulo. La misma imagen a página completa en el anexo.');
   if(b.tipo==='imagen')el(box,'small','Fotografías con pie de imagen en el capítulo. No se incluyen en el anexo de planos.');
   if(b.tipo==='tabla'||b.tipo==='ficha'){
    const det=el(box,'details');el(det,'summary',b.tipo==='tabla'?'Columnas · '+b.campos.length+' · Filas ampliables en Profesionales':'Campos · '+b.campos.length);
    for(const c of b.campos){
     const r=barra(det);campo(r,c,'nombre','Etiqueta');
     lista(r,c,'tipo',{texto:'Texto',numero:'Número',booleano:'Sí / No'},'Tipo');
     lista(r,c,'modo',modalidades2,'Aplicación del campo');
     if(b.tipo==='ficha')lista(r,c,'origen',{'':'Manual','instalacion.nombre':'Nombre del centro','instalacion.direccion':'Dirección del centro'},'Origen');
     ordenar(r,c,b.campos);
    }
    btn(det,b.tipo==='tabla'?'+ Columna':'+ Campo',()=>{const pos=Array.from(zona.querySelectorAll('details')).indexOf(det);b.campos.push(nuevoCampo());marcar();pintar();zona.querySelectorAll('details')[pos].open=true;});
   }
  }
  const f=barra(zona);
  for(const [tipo,n] of Object.entries(tipos2))btn(f,'+ '+n,()=>cambio(()=>a.bloques.push({...base(n),tipo,repetible:['imagen','plano','tabla'].includes(tipo),campos:['ficha','tabla'].includes(tipo)?[nuevoCampo()]:[],contenido:''})));
  btn(barra(zona),'+ Apartado',()=>cambio(()=>{d.apartados.push({...base('Nuevo apartado'),repetible:false,bloques:[]});i=d.apartados.length-1;}));
 }
 function mostrar(){
  const recursos=new Map(),enlaces=new Map();
  for(const a of d.apartados)for(const b of a.bloques)if(b.tipo==='plano'){
   recursos.set(b.id,{titulo:b.nombre,imagen:'muestra',ancho:4,alto:3});enlaces.set(b.id,[b.id]);
  }
  const planos=componerPlanos2(d,recursos,enlaces);
  function figura(dest,r,grande){
   const f=el(dest,'figure','',grande?'hoja':'');f.style.width=grande?'100%':d.anexo.capitulo.anchoPorcentaje+'%';
   const recurso=recursos.get(r.planoId);
   if(recurso.imagen!=='muestra'){
    const im=el(f,'img');im.alt=r.titulo;im.src=recurso.imagen;im.style.cssText='display:block;width:100%;object-fit:contain;max-height:'+(grande?(r.orientacion==='horizontal'?'180mm':'265mm'):'130mm');
   }else{
   const marco=el(f,'div','Espacio para el plano · '+(grande?'Página completa':'Imagen reducida'),'hueco');
   marco.style.cssText='display:grid;place-items:center;min-height:'+(grande?'260px':'125px');
   }
   el(f,'figcaption',r.referencia+' · '+r.titulo);
  }
  if(vista==='anexo'){
   el(zona,'h3','Anexo de planos');
   el(zona,'p','Vista de la plantilla. Cada plano utilizado tendrá una sola hoja, orientada según sus dimensiones. La numeración se asignará por orden de aparición.');
   for(const r of planos.anexo)figura(zona,r,true);
   return;
  }
  for(const [j,a] of d.apartados.entries()){
   const det=el(zona,'details','','caja');det.open=j===i;el(det,'summary','2.'+(j+1)+'. '+a.nombre+' · '+modalidades2[a.modo]);
   for(const b of a.bloques){
    const box=el(det,'div','','linea');el(box,'strong',b.nombre);el(box,'small',' · '+modalidades2[b.modo]);
    if(b.tipo==='plano'){for(const ref of planos.capitulo.get(b.id))figura(box,ref,false);}
    else if(b.tipo==='fijo')el(box,'p',b.contenido);
    else if(b.tipo==='texto'||b.tipo==='imagen')el(box,'div',b.tipo==='texto'?'Texto de la instalación':'Fotografía y pie de imagen','hueco');
    else{
     const z=el(box,'div');z.style.overflowX='auto';const t=el(z,'table');
     if(b.tipo==='tabla'){const h=el(t,'tr'),r=el(t,'tr');for(const c of b.campos){el(h,'th',c.nombre);el(r,'td','');}}
     else for(const c of b.campos){const r=el(t,'tr');el(r,'th',c.nombre);el(r,'td',c.origen?'Dato de la instalación':'');}
    }
   }
  }
 }
 function pintar(){
  zona.replaceChildren();const f=barra(zona);
  for(const [v,n] of [['diseno','Diseñar plantilla'],['previa','Vista previa del capítulo'],['anexo','Anexo de planos']])btn(f,n,()=>{vista=v;pintar();},v===vista?'activo':'');
  btn(f,'Guardar plantilla',grabar,'activo');
  el(zona,'p','Gatera define apartados, campos y espacios para imágenes. Los datos de cada instalación se cumplimentan en Profesionales.');
  if(vista==='diseno')editar();else mostrar();
 }
 async function grabar(){
  if(busy||(!dirty&&rev))return;
  busy=zona.inert=volver.disabled=true;
  try{
   validar2(d);informar('Guardando la plantilla…');
   const dato={...d,revision:d.revision+1};
   const nueva=await guardar(archivo2,dato,rev),real=await leer(archivo2);
   if(!nueva||nueva!==real.rev||JSON.stringify(real.datos)!==JSON.stringify(dato))throw Error('No se pudo verificar el guardado.');
   rev=nueva;d.revision=dato.revision;dirty=false;informar('Plantilla verificada en Dropbox · Revisión '+d.revision);
  }catch(e){informar(e.message,true);}
  finally{busy=zona.inert=volver.disabled=false;}
 }
 let r;
 try{r=await leer(archivo2);}catch(e){if(!e.ausente)throw e;}
 if(r&&!r.rev)throw Error('Falta la revisión de Dropbox.');
 d=r?r.datos:modelo2();rev=r?.rev;validar2(d);pintar();
 informar(rev?'Plantilla común · Revisión '+d.revision:'Plantilla inicial · Sin guardar');
 const salir=e=>{if(dirty||busy){e.preventDefault();e.returnValue='';}};
 window.addEventListener('beforeunload',salir);
 volver.addEventListener('click',function cerrar(e){
  if(dirty&&!confirm('¿Salir sin guardar los cambios en la plantilla?')){e.stopImmediatePropagation();return;}
  window.removeEventListener('beforeunload',salir);volver.removeEventListener('click',cerrar,true);p.replaceChildren();
 },true);
}

// El catálogo conserva una copia por aprobación. No modifica las propuestas ni la firma de los planes.
const registroPAU='09_PLANTILLAS_APROBADAS_PAU.json';
const fuentesPAU={'1':'09_FORMULARIO_PAU_1.json','2':'09_PLANTILLA_PAU_2.json'};
const igualPAU=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function validarRegistroPAU(d){
 if(d?.version!==1||!d.vigentes||!Array.isArray(d.aprobadas)||!Array.isArray(d.historial))throw Error('Registro de plantillas no reconocido.');
 const ids=new Set();
 for(const x of d.aprobadas){
  if(!x.id||ids.has(x.id)||!x.rev||x.datos?.capitulo!==x.capitulo||!x.datos.apartados?.length||!x.nombre?.trim())throw Error('Revisa el registro de plantillas.');
  ids.add(x.id);
 }
 for(const cap of Object.keys(d.vigentes))if(!d.aprobadas.some(x=>x.capitulo===cap&&x.id===d.vigentes[cap]))throw Error('La plantilla en vigor no se encuentra en el listado.');
 return d;
}
async function registroActualPAU(){
 try{const r=await leer(registroPAU);if(!r.rev)throw Error('No se pudo identificar la revisión.');validarRegistroPAU(r.datos);return r;}
 catch(e){if(!e.ausente)throw e;return {datos:{version:1,aprobadas:[],vigentes:{},historial:[]}};}
}
function cambioPlantillaPAU(d,cap,usuario,v,nueva,activar,fecha){
 const datos=structuredClone(d);
 if(nueva){
  if(datos.aprobadas.some(x=>x.capitulo===cap&&x.rev===v.rev))throw Error('Esa revisión ya está aprobada.');
  datos.aprobadas.push(v);
 }
 if(!datos.aprobadas.some(x=>x.capitulo===cap&&x.id===v.id))throw Error('Versión no disponible.');
 if(activar||!datos.vigentes[cap])datos.vigentes[cap]=v.id;
 datos.historial.push({fecha,usuario,capitulo:cap,id:v.id,accion:nueva?'aprobar':'activar',vigente:datos.vigentes[cap]});
 return validarRegistroPAU(datos);
}
function catalogoPlantillasPAU(panel,volver){
 const el=(p,t,s='',c='')=>{const x=document.createElement(t);x.textContent=s;x.className=c;p.append(x);return x;};
 panel.replaceChildren();
 el(panel,'style',`
 .panel:has(#menuEspecificosPAU:not([hidden])){width:min(1040px,100%);max-width:100%;margin:auto}
 #registroPAU{text-align:left;overflow-wrap:anywhere;line-height:1.35}
 #registroPAU .tarjeta{border:1px solid #85bfc1;border-radius:8px;margin:12px 0;padding:13px}
 #registroPAU .linea{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}
 #registroPAU .linea strong{flex:1 1 270px}
 #registroPAU button{width:auto;height:auto;min-height:37px;padding:7px 12px;margin:0;font:inherit;background:#e6f4f4;color:#00595f;border:1px solid #008b95;border-radius:6px}
 #registroPAU button:hover,#registroPAU button.activa{background:#00767e;color:white}
 #registroPAU input[type=text]{min-width:0;flex:1 1 260px;font:inherit;padding:7px;margin:0}
 #registroPAU input[type=checkbox]{width:18px;height:18px;margin:0 6px;vertical-align:middle}
 #registroPAU label{margin:0}
 #registroPAU summary{cursor:pointer;padding:7px 0}
 #registroPAU .estado{background:#e8f4f4;padding:8px 10px;border-left:4px solid #008b95}
 #registroPAU .error{background:#fff1ed;color:#9e1111;border-color:#9e1111}
 #registroPAU .vigente{border-left:6px solid #008b95}
 #registroPAU small{display:block;color:#385778}
 #registroPAU h3{margin:14px 0 6px}
 `);
 const aviso=el(panel,'p','','estado'),acciones=el(panel,'div','','linea'),lista=el(panel,'div');
 aviso.setAttribute('role','status');
 const btn=(p,t,f,c='')=>{const x=el(p,'button',t,c);x.type='button';x.onclick=f;return x;};
 const titulo=cap=>document.getElementById('capitulo'+cap+'PAU').textContent;
 const fecha=s=>new Date(s).toLocaleString('es-ES',{timeZone:'Europe/Madrid'});
 const autor=()=>{const u=window.usuarioActivo?.();if(!u?.administrador||String(u.usuario).trim().toUpperCase()!=='ALS')return '';return 'ALS';};
 function detalle(p,d){
  const det=el(p,'details');el(det,'summary','Ver estructura · '+d.apartados.length+' apartados');
  for(const [i,a] of d.apartados.entries()){
   el(det,'strong',d.capitulo+'.'+(i+1)+'. '+a.nombre);
   const ul=el(det,'ul');
   for(const b of a.bloques||a.tablas){
    const campos=b.campos||b.filas.flatMap(x=>x.campos);
    const li=el(ul,'li',b.nombre+(b.tipo?' · '+tipos2[b.tipo]+' · '+modalidades2[b.modo]+(b.repetible?' · Repetible':''):''));
    if(b.contenido)el(li,'p',b.contenido);
    if(campos.length)el(li,'small',campos.map(x=>x.nombre+' ('+x.tipo+(x.obligatorio?', obligatorio':x.modo?', '+modalidades2[x.modo]:'')+(x.opciones?.length?' · '+x.opciones.join(' / '):'')+(x.origen?' · '+x.origen:'')+')').join(' · '));
   }
  }
  if(d.anexo)el(det,'p','Planos · Imagen reducida con referencia en el capítulo y a página completa en el anexo.');
 }
 let ocupado=false,registro;
 async function ejecutar(fn){
  if(ocupado)return;ocupado=lista.inert=acciones.inert=volver.disabled=true;
  aviso.className='estado';aviso.textContent='Comprobando las plantillas en Dropbox…';
  try{await fn();}catch(e){aviso.textContent=e.message+' Actualiza el listado antes de continuar.';aviso.className='estado error';}
  finally{ocupado=lista.inert=acciones.inert=volver.disabled=false;}
 }
 function actuar(cap,v,nueva,activar){
  const usuario=autor();if(!usuario){alert('La aprobación corresponde a ALS.');return;}
  if(!v.nombre.trim()){alert('Indica un nombre para distinguir la versión.');return;}
  const mensaje=(nueva?'Aprobar':'Poner en vigor')+' «'+v.nombre+'» del capítulo '+cap+' (revisión '+v.datos.revision+'). '+(activar?'Será la opción predeterminada en Profesionales. ':'Se conservará la plantilla en vigor. ')+'Los planes ya firmados no cambian. ¿Continuar?';
  if(!confirm(mensaje))return;
  ejecutar(async()=>{
   if(nueva){
    const r=await leer(fuentesPAU[cap]);
    if(!r.rev||r.rev!==v.rev||!igualPAU(r.datos,v.datos))throw Error('La plantilla ha cambiado.');
    v.fecha=new Date().toISOString();v.usuario=usuario;
   }
   const actual=await registroActualPAU();
   if(actual.rev!==registro.rev||autor()!==usuario)throw Error('La sesión o el catálogo han cambiado.');
   const dato=cambioPlantillaPAU(actual.datos,cap,usuario,v,nueva,activar,new Date().toISOString());
   const rev=await guardar(registroPAU,dato,actual.rev);
   const real=await registroActualPAU();
   if(!rev||real.rev!==rev||!igualPAU(real.datos,dato))throw Error('No se pudo confirmar la operación.');
   await pintar();aviso.textContent=(nueva?'Aprobación':'Cambio de vigencia')+' verificado en Dropbox · '+v.nombre;
  });
 }
 async function pintar(){
  lista.replaceChildren();
  registro=await registroActualPAU();
  const {aprobadas,vigentes}=registro.datos;
  aviso.textContent=aprobadas.length?'Plantillas aprobadas · '+aprobadas.length:'Todavía no hay plantillas aprobadas.';
  el(lista,'h3','Versiones aprobadas');
  el(lista,'p','En vigor indica la versión predeterminada. Las demás versiones aprobadas siguen disponibles para cada instalación.');
  for(const cap of Object.keys(fuentesPAU)){
   const versiones=aprobadas.filter(x=>x.capitulo===cap).reverse().sort((a,b)=>Number(b.id===vigentes[cap])-Number(a.id===vigentes[cap]));
   el(lista,'h4',titulo(cap));
   if(!versiones.length)el(lista,'small','Sin versiones aprobadas');
   for(const v of versiones){
    const activa=vigentes[cap]===v.id,box=el(lista,'div','','tarjeta'+(activa?' vigente':'')),f=el(box,'div','','linea');
    el(f,'strong',v.nombre+' · Rev. '+v.datos.revision);el(f,'span',activa?'En vigor':'Disponible');
    if(!activa&&autor())btn(f,'Poner en vigor',()=>actuar(cap,v,false,true));
    el(box,'small','Aprobada por '+v.usuario+' · '+fecha(v.fecha));detalle(box,v.datos);
   }
  }
  el(lista,'h3','Plantillas guardadas en Gatera');
  el(lista,'p','Aprueba aquí la revisión guardada de cada capítulo. Cada aprobación conserva una copia independiente.');
  for(const [cap,file] of Object.entries(fuentesPAU)){
   const box=el(lista,'div','','tarjeta');el(box,'strong',titulo(cap));
   try{
    const {datos:d,rev}=await leer(file);
    if(!rev||d.capitulo!==cap||d.version!==1||!d.revision||!d.apartados.length)throw Error('Estructura no válida.');
    if(cap==='2')validar2(d);
    const existe=aprobadas.some(x=>x.capitulo===cap&&x.rev===rev);
    el(box,'small','Revisión '+d.revision+(existe?' · Ya aprobada':' · Pendiente de aprobación'));detalle(box,d);
    if(existe||!autor())continue;
    const f=el(box,'div','','linea'),nombre=el(f,'input');nombre.type='text';nombre.maxLength=100;nombre.setAttribute('aria-label','Nombre de versión del capítulo '+cap);
    nombre.value=titulo(cap).slice(3)+' · R'+d.revision;
    const l=el(f,'label'),active=el(l,'input');active.type='checkbox';active.checked=true;active.disabled=!vigentes[cap];l.append('Poner en vigor');
    btn(f,'Aprobar revisión '+d.revision,()=>actuar(cap,{id:crypto.randomUUID(),capitulo:cap,rev,nombre:nombre.value.trim(),datos:d},true,active.checked),'activa');
   }catch(e){el(box,'p',e.ausente?'No hay una estructura guardada.':e.message);}
  }
 }
 btn(acciones,'Actualizar listado',()=>ejecutar(pintar));ejecutar(pintar);
}
