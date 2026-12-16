import {el,boton} from '../profesionales/datos.js?v=16';
import {disponibles} from './datos.js';
import {ventana,tabla,selector} from './interfaz.js';
import {codigo,validar,introduccion,resultados} from './motor.js';
export function editarEvaluacion(doc,id,guardarDoc){
  return ventana('HER-001 · '+doc.titulo,async({body,cambio,guardar})=>{
    if(!introduccion(doc))throw Error('Edita el elemento y añade una introducción antes de evaluar.');
    const vs=await disponibles(doc,id);
    if(!vs.length)throw Error('Sin vínculo disponible. Vincula primero el original en la Gatera.');
    const grupos=vs.map(v=>{
      const previo=resultados(doc).find(e=>e.sistema===v.sistema);
      return {v,filas:structuredClone(previo?.filas||[]),previo};
    });
    const panel=el('div');
    let actual=0;
    body.append(el('p','Selecciona los riesgos aplicables y confirma Ig e Ip para este cliente. Los cambios se guardan por sistema.'),
      selector('Sistema',grupos.map(({v},i)=>[String(i),v.sistema]),'0',n=>{
        actual=n===''?-1:Number(n);pintar();
      }),panel);
    body.querySelector('select').setAttribute('data-navegacion','');
    function pintar(){
      panel.replaceChildren();
      if(actual<0)return;
      const {v,filas}=grupos[actual];
      const opciones=el('div');panel.append(opciones);
      const agregar=tabla(panel,filas,cambio);
      for(const f of v.filas){
        opciones.append(boton('+ '+f.nombre+(f.ig?' (Ig '+f.ig+', Ip '+f.ip+')':''),()=>{
          agregar({...structuredClone(f),origen:f.id,id:crypto.randomUUID(),ig:null,ip:null});
        }));
      }
      if(!v.filas.length)opciones.append(el('small','Catálogo vacío. Puedes añadir riesgos específicos.'));
    }
    pintar();
    guardar('Guardar evaluación',async()=>{
      if(actual<0)throw Error('Selecciona el sistema.');
      const vigentes=await disponibles(doc,id);
      const copia=structuredClone(doc);
      copia.evaluaciones??=[];
      let cambios=0;
      for(const {v,filas,previo} of grupos){
        if(!filas.length&&!previo)continue;
        if(previo&&JSON.stringify(filas)===JSON.stringify(previo.filas))continue;
        if(!vigentes.some(x=>x.sistema===v.sistema))throw Error('Ha cambiado el vínculo. Vuelve a abrir la herramienta.');
        if(filas.length)validar(filas);
        else if(!confirm('¿Retirar la evaluación de '+v.sistema+'?'))throw Error('Operación cancelada.');
        copia.evaluaciones=copia.evaluaciones.filter(e=>e.herramienta!==codigo||e.sistema!==v.sistema);
        if(filas.length)copia.evaluaciones.push({herramienta:codigo,elemento:v.elemento,sistema:v.sistema,filas,fecha:new Date().toISOString()});
        cambios++;
      }
      if(!cambios)throw Error('No hay cambios para guardar.');
      await guardarDoc(copia);
    });
  });
}
