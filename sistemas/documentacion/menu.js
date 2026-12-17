import { montar } from './editor/inicio.js?v=73';
import d1 from './generalidades.js?v=20261207-1919';
import d2 from './contexto.js?v=20261207-1919';
import d3 from './partes_interesadas.js?v=20261207-1919';
import d4 from './alcance.js?v=20261207-1919';
import d5 from './politicas_compromisos.js?v=20261207-1919';
import d6 from './roles_responsabilidades.js?v=20261207-1919';
import d7 from './legislacion.js?v=20261207-1919';
import d8 from './otros_aspectos.js?v=20261207-1919';
export default `<section id="menuDocumentacion" hidden><h2>Información Documentada del Sistema</h2>${d1}${d2}${d3}${d4}${d5}${d6}${d7}${d8}<button id="volverDocumentacion" type="button">Volver</button></section>`;
queueMicrotask(()=>montar());

