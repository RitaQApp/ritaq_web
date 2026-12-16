import {montar} from './documentacion/editor/inicio.js?v=49';

export function iniciarSalud(){
 const id = key => document.getElementById(key);
 id('modulosSistemas').insertAdjacentHTML('beforeend', `
 <section hidden id="menuSalud">
   <h2>Salud Laboral y Emergencias</h2>
   <div class="tilesSalud"><button type="button" id="abrirPAU">Autoprotección</button></div>
   <button id="volverSalud" type="button">Volver</button>
 </section>
 <section hidden id="menuPAU">
   <h2>Autoprotección</h2>
   <div class="contenidoDoc" data-familia="09"></div>
   <button id="volverPAU" type="button">Volver</button>
 </section>
 <style>
 #abrirPAU{width:min(100%,400px);height:115px;margin:0;font-size:21px;color:#b50000;background:rgba(204,0,0,.30);border:1px solid #cc0000;cursor:pointer}
 #abrirPAU:hover,#abrirPAU:focus-visible{background:rgba(204,0,0,.38)}
 #menuPAU .contenidoDoc{min-width:0;overflow-x:auto;text-align:left}
 #menuPAU .rd-bar,#menuPAU .rd-tabs{flex-wrap:wrap}
 #menuPAU .rd-bar button,#menuPAU .rd-tabs button{height:auto;min-height:42px;white-space:normal}
 </style>`);
 function link(button,from,to,target){
   id(button).onclick=()=>{
     id(from).hidden=true;
     id(to).hidden=false;
     id(target).focus();
   };
 }
 montar(id('menuPAU'));
 link('abrirSalud','menuSistemas','menuSalud','abrirPAU');
 link('volverSalud','menuSalud','menuSistemas','abrirSalud');
 link('abrirPAU','menuSalud','menuPAU','volverPAU');
 link('volverPAU','menuPAU','menuSalud','abrirPAU');
}
