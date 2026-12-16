import {resultados,informe,introduccion,validar} from './motor.js';
import {el} from '../profesionales/datos.js?v=16';
export function elegir(lista,o){
  o.anexos=[];
  if(!o.doc)return;
  for(const e of resultados(o.doc)){
    const l=el('label'),check=el('input');check.type='checkbox';
    l.style.paddingLeft='1.5em';
    l.append(check,'HER-001 · Evaluación de riesgos · '+e.sistema);
    lista.append(l);o.anexos.push({e,check});
    check.onchange=()=>{if(check.checked)o.check.checked=true;};
  }
  o.check.onchange=()=>{if(!o.check.checked)for(const a of o.anexos)a.check.checked=false;};
}
export function seleccion(opciones){
  return opciones.filter(o=>{
    for(const {check,e} of o.anexos){
      if(!check.checked)continue;
      if(!introduccion(o.doc))throw Error('Falta la introducción de '+o.titulo+'.');
      validar(e.filas);o.check.checked=true;
    }
    return o.check.checked;
  });
}
export function anexar(p,doc,anexos){
  for(const e of resultados(doc))if(!anexos||anexos.some(a=>a.e===e&&a.check.checked))informe(p,doc,e);
}
