import {el,boton} from '../profesionales/datos.js?v=16';
import {leerExcel} from './excel.js';
import {presentar} from './motor.js';
const clave=f=>JSON.stringify([f.nombre,f.descripcion,f.ig,f.ip,f.medidas]).toLocaleLowerCase('es');
export function importador(p,filas,incorporar,bloquear){
  const input=el('input'),aviso=el('small');
  input.type='file';input.accept='.xlsx';input.hidden=true;
  input.setAttribute('data-navegacion','');
  aviso.setAttribute('aria-live','polite');
  const abrir=boton('Importar Excel',()=>input.click());
  p.append(abrir,input,aviso);
  input.onchange=()=>{
    if(input.files[0])return revisar(input.files[0]);
  };
  async function revisar(file){
    if(abrir.disabled)return;
    input.value='';abrir.disabled=true;aviso.textContent='Leyendo Excel…';
    bloquear(true);
    try{
      const lote=await leerExcel(file);
      if(!p.isConnected){bloquear(false);return;}
      aviso.textContent='';
      const d=el('div');d.className='rq-previa';p.append(d);
      function cerrar(){d.remove();bloquear(false);abrir.disabled=false;}
      const vistos=new Set(filas.map(clave)),box=el('div'),t=el('table');
      box.style.cssText='max-height:52vh;overflow:auto;overflow-wrap:anywhere';
      const cab=t.createTHead().insertRow();
      for(const h of ['Fila','Riesgo','Descripción','Ig','Ip','Ir','Medidas','Revisión'])cab.append(el('th',h));
      const body=t.createTBody();let duplicados=0;
      for(const f of lote){
        const tr=body.insertRow(),key=clave(f),repetida=vistos.has(key);
        if(repetida)duplicados++;
        vistos.add(key);
        for(const v of [f.num,f.nombre,f.descripcion,f.ig,f.ip])tr.insertCell().textContent=v??'—';
        presentar(tr.insertCell(),f);
        tr.insertCell().textContent=f.medidas;
        tr.insertCell().textContent=repetida?'Repetido':'';
      }
      box.append(t);
      const n=lote.length;
      const aceptar=boton('Añadir '+n+(n===1?' riesgo':' riesgos'),()=>{
        aceptar.disabled=true;
        incorporar(lote.map(({num,...f})=>({...f,id:crypto.randomUUID()})));
        cerrar();aviso.textContent='Filas añadidas al formulario. Pulsa '+'Guardar herramienta'+' para grabarlas en Dropbox.';
      });
      d.append(el('h2','Importar riesgos genéricos'),
        el('p','Se conservarán los riesgos existentes. Cada fila añadirá un riesgo.'),
        box);
      if(duplicados)d.append(el('p','Filas repetidas que también se añadirán si confirmas — '+duplicados));
      d.append(boton('Cancelar',()=>cerrar()),aceptar);d.scrollIntoView({block:'nearest'});
    }catch(e){bloquear(false);abrir.disabled=false;aviso.textContent=e.message||'No se pudo leer el Excel.';}
  };
}
