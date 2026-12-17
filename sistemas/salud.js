import {montar} from './documentacion/editor/inicio.js?v=73';

export function iniciarSalud(){
 const id = key => document.getElementById(key);
 id('modulosSistemas').insertAdjacentHTML('beforeend', `
 <section hidden id="menuSalud">
   <h2>Salud Laboral y Emergencias</h2>
   <div class="tilesSalud"><button type="button" id="abrirPAU">Autoprotección</button></div>
   <button id="volverSalud" type="button">Volver</button>
 </section>
 <section hidden id="menuPAU">
   <h2 tabindex="-1" id="tituloPAU">Autoprotección</h2>
   <div class="contenidoDoc" data-familia="09"></div>
   <button id="volverPAU" type="button">Volver</button>
 </section>
 <style>
 #abrirPAU{width:min(100%,400px);height:115px;margin:0;font-size:21px;color:#b50000;background:rgba(204,0,0,.30);border:1px solid #cc0000;cursor:pointer}
 #abrirPAU:hover,#abrirPAU:focus-visible{background:rgba(204,0,0,.38)}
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
 let mounted=false;
 link('abrirSalud','menuSistemas','menuSalud','abrirPAU');
 link('volverSalud','menuSalud','menuSistemas','abrirSalud');
 link('abrirPAU','menuSalud','menuPAU','tituloPAU');
 link('volverPAU','menuPAU','menuSalud','abrirPAU');
}
