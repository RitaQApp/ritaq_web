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
   <button id="volverEspecificosPAU" type="button">Volver</button>
 </section>
 <section hidden id="disenarCapitulo1">
   <h2 tabindex="-1" id="tituloFormulario1">1. Identificación de titulares y emplazamiento</h2>
   <div id="formularioPAU1"></div>
   <button id="volverFormulario1" type="button">Volver</button>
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
     boton.focus();
   };
 }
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
 for(const key of ['capitulo2PAU','capitulo4PAU','capitulo5PAU','planosPAU']){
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
 link('volverEspecificosPAU','menuEspecificosPAU','tipoPAU','especificosPAU');
}
