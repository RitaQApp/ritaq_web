import {el,boton} from './profesionales/datos.js?v=16';
import {selector,nueva} from './herramientas/interfaz.js?v=52';
import {presentar,validar} from './herramientas/motor.js';
import {importador} from './herramientas/importar.js?v=53';

function descripcionDe(f){
  return [f.descripcion,f['descripción'],f.Descripcion,f['Descripción'],f.detalle,f.description]
    .find(v=>typeof v==='string' && v.trim())?.trim() || '';
}

export function listaRiesgos(sec,filas,cambio,bloquear){
  const lista=el('div'),barra=el('div');
  lista.className='rq-listado';
  const cuenta=el('small');
  sec.append(barra,cuenta,lista);
  function pintar(){
    lista.replaceChildren();
    cuenta.textContent='Riesgos con descripción · '+filas.filter(descripcionDe).length+' de '+filas.length;
    if(!filas.length)lista.append(el('small','Todavía no hay riesgos en este vínculo.'));
    filas.forEach((f,i)=>{
      const row=el('div');row.className='rq-fila';
      const nombre=el('span'),ir=el('span'),acciones=el('div');
      nombre.className='rq-nombre';
      nombre.textContent=f.nombre+' — '+(descripcionDe(f)||'Sin descripción');
      const nivel=presentar(ir,f);
      ir.style.padding='3px 6px';
      ir.setAttribute('aria-label','Ir '+ir.textContent+' · '+nivel);
      const indices=el('span','Ig '+(f.ig||'–')+' × Ip '+(f.ip||'–')+' = ');
      const editar=boton('Editar',()=>abrir(i,'editar',row));
      acciones.append(editar,boton('Duplicar',()=>abrir(i,'duplicar',row)));
      row.append(nombre,indices,ir,acciones);lista.append(row);
    });
  }
  function abrir(i,modo,row){
    const ed=el('div');ed.className='rq-editor';
    const copia=modo==='duplicar',nuevo=modo==='nuevo';
    const f=nuevo?nueva():structuredClone(filas[i]);
    if(!String(f.descripcion??'').trim())f.descripcion=descripcionDe(f);
    if(copia)f.id=crypto.randomUUID();
    ed.append(el('strong',copia?'Modificar copia':nuevo?'Nuevo riesgo':'Editar riesgo'));
    function campo(texto,key,tipo){
      const label=el('label',texto),input=el(tipo);
      input.value=f[key]||'';input.oninput=()=>{f[key]=input.value;};
      label.append(input);ed.append(label);return input;
    }
    const nombre=campo('Riesgo','nombre','input');
    campo('Descripción','descripcion','textarea');
    const linea=el('div'),ir=el('span'),nivel=el('span'),error=el('small');
    linea.className='rq-indices';error.setAttribute('role','alert');
    function calcular(){nivel.textContent=presentar(ir,f);ir.style.padding='4px 8px';}
    for(const [k,l] of [['ig','Ig'],['ip','Ip']]){
      const label=el('label',l);
      label.append(selector('–',[1,2,3,4,5].map(x=>[x,x]),f[k],v=>{f[k]=Number(v)||null;calcular();}));
      linea.append(label);
    }
    linea.append(el('span','Ir'),ir,nivel);calcular();ed.append(linea);
    campo('Medidas','medidas','textarea');
    function cerrar(pos){
      ed.remove();bloquear(false);
      if(pos!==undefined)pintar();
      const objetivo=lista.children[pos??i]||barra;
      objetivo.querySelector('button')?.focus();
    }
    function aplicar(){
      f.nombre=f.nombre.trim();
      try{validar([f],true);}catch(e){error.textContent=e.message;return;}
      const pos=copia?i+1:i;
      if(nuevo||copia)filas.splice(pos,0,f);else filas[i]=f;
      cambio();cerrar(pos);
    }
    ed.append(error,boton(copia?'Añadir copia':nuevo?'Añadir riesgo':'Aplicar cambios',aplicar),boton('Cancelar',()=>cerrar()));
    if(!nuevo&&!copia)ed.append(boton('Quitar riesgo',()=>{
      if(confirm('¿Quitar «'+filas[i].nombre+'» del catálogo?')){filas.splice(i,1);cambio();cerrar(i);}
    }));
    bloquear(true);
    if(row)row.after(ed);else barra.after(ed);
    nombre.focus();nombre.select();
  }
  barra.append(boton('+ Riesgo genérico',()=>abrir(filas.length,'nuevo')));
  importador(barra,filas,lote=>{for(const f of lote)filas.push(f);cambio();pintar();},bloquear);
  pintar();
}
