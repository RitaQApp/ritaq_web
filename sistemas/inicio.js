import menuHTML from "./menu.js?v=49";
import docHTML from "./documentacion/menu.js?v=73";
import {iniciarSalud} from "./salud.js?v=73";
document.getElementById("modulosSistemas").innerHTML=menuHTML+docHTML;
(()=>{const menu=document.getElementById('menuSistemas'),tiles=document.querySelector('.tiles');document.getElementById('abrirSistemas').addEventListener('click',()=>{tiles.hidden=true;document.getElementById('ficha').hidden=true;menu.hidden=false;});document.getElementById('volverSistemas').addEventListener('click',()=>{menu.hidden=true;tiles.hidden=false;});})();
(()=>{const doc=document.getElementById("menuDocumentacion"),menu=document.getElementById("menuSistemas");document.getElementById("abrirDocumentacion").addEventListener("click",()=>{menu.hidden=true;doc.hidden=false;});document.getElementById("volverDocumentacion").addEventListener("click",()=>{doc.hidden=true;menu.hidden=false;});})();

iniciarSalud();
