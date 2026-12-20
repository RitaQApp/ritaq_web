import {numerador,rotulo,etiqueta,posicion} from './orden-pau.js';
import {el,boton} from '../profesionales/datos.js?v=16';
import {resultados,informe} from '../herramientas/motor.js';

const esTitulo=b=>b.tipo==='capitulo'||b.tipo==='apartado';
function limpiar(texto){
  return String(texto||'').trim()
    .replace(/^AUT-\d+\s*(?:[.·:\-–—]+\s*)?/i,'')
    .replace(/^(?:cap[ií]tulo\s+|apartado\s+)?\d+(?:\.\d+)*(?:\.\s*[-–—]?|[):–—-])\s+(?=\S)/i,'')
    .replace(/^\d+(?:\.\d+)+\s+(?=\S)/,'');
}
export function tituloPublico(doc){
  for(const b of doc.children||[]){
    if(!esTitulo(b))continue;
    const t=limpiar(b.titulo)||tituloPublico(b);
    if(t)return t;
  }
  return '';
}
// Un contador por documento visible. Los subniveles pertenecen a su encabezado.
export function lector(destino,raiz={prefijo:'',n:0}){
  function titulo(p,nivel,texto){
    const numero=nivel.siguiente?nivel.siguiente():nivel.subnivel?nivel.subnivel():nivel.prefijo+(++nivel.n);
    p.append(el(nivel===raiz||nivel.siguiente?'h2':'h3',rotulo(numero,texto)));
    return {prefijo:numero?numero+'.':'',n:0,subnivel:nivel.siguiente};
  }
  function bloques(p,doc,nivel){
    for(const b of doc.children||[]){
      if(esTitulo(b)){
        const t=limpiar(b.titulo);
        bloques(p,b,t?titulo(p,nivel,t):nivel);
      }else if(b.tipo==='texto'){
        const t=el('p',b.texto||'');t.style.whiteSpace='pre-wrap';p.append(t);
      }else if(b.tipo==='tabla'){
        const caja=el('div'),t=el('table');caja.style.overflowX='auto';t.style.margin='6px auto';
        for(const fila of b.filas||[]){
          const tr=el('tr');for(const celda of fila)tr.append(el('td',String(celda??'')));t.append(tr);
        }
        caja.append(t);p.append(caja);
        if(b.pie)p.append(el('p',b.pie));
      }else if(b.tipo==='imagen'){
        const im=el('img');
        if(/^data:image\/(png|jpeg|webp|gif);base64,/.test(b.imagen||''))im.src=b.imagen;
        im.alt=b.pie||'';im.style.maxWidth=b.esProceso===true||b.tipoImagen==='proceso'?'100%':'50%';
        im.style.height='auto';p.append(im);if(b.pie)p.append(el('p',b.pie));
      }
    }
  }
  return {
    organizacion(t){titulo(destino,raiz,'Información de la Organización');destino.append(t);},
    mostrar(doc,anexos,soloPlan=false){
      const nivel=soloPlan?{siguiente:numerador(doc)}:raiz;
      bloques(destino,doc,nivel);
      for(const e of resultados(doc)){
        if(soloPlan&&e.sistema!=='Autoprotección')continue;
        if(anexos&&!anexos.some(a=>a.e===e&&a.check.checked))continue;
        const caja=el('div');informe(caja,doc,e);
        caja.querySelector('h3')?.remove();
        titulo(destino,nivel,soloPlan?'Evaluación de riesgos':'Evaluación de riesgos · '+e.sistema);
        destino.append(caja);
      }
    }
  };
}

export function visorPlan(p,centros,ordenPlan,estadoPlan,emitir,firmados){
  const zona=el('section'),rotuloCentro=el('label','Instalación'),s=el('select'),salida=el('div');
  zona.className='visorPlan';s.setAttribute('aria-label','Instalación');
  zona.append(el('style',`
    #documentacionCliente .visorPlan{color:#002060;text-align:left;overflow-wrap:anywhere;margin:10px 0}
    #documentacionCliente .visorPlan select{display:block;width:100%;padding:8px;margin:5px 0;border:1px solid #008b95;border-radius:6px;color:#002060;background:white;font:inherit}
    #documentacionCliente .visorPlan h2{text-align:left;font-size:1.24em;margin:16px 0 6px}
    #documentacionCliente .visorPlan h3{margin:12px 0 4px}
    #documentacionCliente .visorPlan p{margin:6px 0;line-height:1.3}
    #documentacionCliente .visorPlan .centro{border:1px solid #008b95;background:#008b9533;padding:9px}
    #documentacionCliente .visorPlan table.her-resultados{min-width:36rem}
  `),el('h3','Plan de Autoprotección'));
  p.append(zona);
  if(!centros.length){zona.append(el('p','Todavía no hay instalaciones asignadas.'));return;}
  s.add(new Option('Selecciona una instalación',''));
  const nombre=c=>[c.codigo,c.nombre,c.direccion].filter(Boolean).join(' · ');
  for(const c of centros)s.add(new Option(nombre(c),c.id));
  s.value='';rotuloCentro.append(s);salida.setAttribute('aria-live','polite');zona.append(rotuloCentro,salida);
  s.onchange=()=>{
    salida.replaceChildren();
    const centro=centros.find(c=>c.id===s.value);
    if(!centro||!s.value)return;
    const cab=el('div',nombre(centro)+' · Última conformidad de datos del '+centro.conformidad.fecha.slice(0,10).split('-').reverse().join('/')+' · Revisión '+centro.conformidad.id.slice(0,16));cab.className='centro';salida.append(cab);
    const docs=centro.plan?.elementos;
    if(!Array.isArray(docs)||!docs.length){salida.append(el('p','Esta instalación todavía no tiene contenido asignado.'));return;}
    const vista=el('div'),estado=el('p'),acciones=el('div');
    const ordenados=ordenPlan(centro);
    function verCompleto(){
      vista.replaceChildren();
      const articulo=el('article'),lectura=lector(articulo);
      try{
        for(const doc of ordenados)lectura.mostrar(doc,null,true);
        const pdf=boton('Generar PDF del plan completo',()=>emitir(centro,ordenados.map(doc=>({doc}))));
        acciones.replaceChildren(pdf,boton('Volver al índice',inicio));
        vista.append(articulo);
      }catch{vista.append(el('p','No se ha podido mostrar el plan. Consulta con tu profesional.'));}
    }
    function inicio(){
      acciones.replaceChildren(boton('Ver Plan Completo',verCompleto));
      vista.replaceChildren();
      for(const doc of ordenados){
        const d=el('details'),art=el('article');
        d.append(el('summary',rotulo(etiqueta(posicion(doc)),tituloPublico(doc)||'Contenido sin encabezado')));
        try{lector(art).mostrar(doc,null,true);d.append(art);}
        catch{d.append(el('p','No se ha podido mostrar este contenido.'));}
        vista.append(d);
      }
    }
    salida.append(acciones,estado);firmados?.(salida,centro);salida.append(vista);inicio();
    estado.textContent='Comprobando el contenido del plan…';
    estadoPlan(centro).then(m=>{
      estado.textContent=m?m+'. El PDF se identificará como extracto parcial.':'';
      estado.style.color='#a00020';
    });
  };
}
