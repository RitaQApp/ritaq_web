import {importador} from './importar.js';
import {el,boton} from '../profesionales/datos.js?v=16';
import {presentar,regla} from './motor.js';
export function selector(texto,pares,valor,fn){
  const s=el('select');s.setAttribute('aria-label',texto);
  s.add(new Option(texto,''));
  for(const [k,v] of pares)s.add(new Option(v,k));
  s.value=valor||'';s.onchange=()=>fn(s.value);return s;
}
export function ventana(nombre,trabajo){
  const d=el('dialog');d.className='her001';document.body.append(d);
  const css=el('style',`
    dialog.her001{box-sizing:border-box;width:min(1140px,96vw);max-height:92vh;padding:14px;color:#002060;background:white;border:1px solid #008b95;font:17px Tecnico,sans-serif;text-align:left}
    .her001::backdrop{background:#00206047}
    .her001 :is(button,select,textarea){box-sizing:border-box;font:inherit;color:#002060;border:1px solid #008b95;min-height:34px;height:auto;width:auto;max-width:100%;padding:4px 7px;background:white;margin:3px;cursor:pointer}
    .her001 button:hover,.her001 button.primario{background:#008b954d}
    .her001 h2,.her001 h3{margin:6px 0;font-size:1.15em;color:#002060}
    .her001 section{display:block;margin:10px 0;padding:6px;border-top:1px solid #008b95}
    .her001 table{width:100%;margin:auto;border-collapse:separate;border-spacing:0;font:inherit}
    .her001 td,.her001 th{padding:2px;border:0;border-bottom:1px solid #d5e0e5;text-align:left}
    .her001 textarea{width:100%;margin:0;cursor:text;min-width:110px;resize:vertical}
    .her001 [role=status]{color:#9e1b21;margin:5px}
    .her001 footer{position:sticky;bottom:0;background:white;display:flex;align-items:center;flex-wrap:wrap;padding:4px}
    .her001 small{display:block;color:#344d69}
  `);
  const body=el('div'),estado=el('span','Cargando…'),pie=el('footer');
  estado.setAttribute('role','status');
  let dirty=false,busy=false;
  const cambio=()=>{dirty=true;estado.textContent='Cambios sin guardar';};
  d.oninput=e=>{if(!e.target.hasAttribute('data-navegacion'))cambio();};
  function salir(){if(!busy&&(!dirty||confirm('¿Descartar cambios sin guardar?')))d.close();}
  d.oncancel=e=>{e.preventDefault();salir();};
  d.onclose=()=>d.remove();
  pie.append(boton('Cerrar',salir),estado);
  d.append(css,el('h2',nombre),el('small',regla),body,pie);d.showModal();
  async function tarea(fn){
    if(busy)return;
    d.inert=busy=true;estado.textContent='Procesando…';
    try{await fn();estado.textContent='';}catch(e){estado.textContent=e.message;}
    finally{d.inert=busy=false;}
  }
  function guardar(text,fn){
    const b=boton(text,()=>tarea(async()=>{await fn();dirty=false;d.close();}));
    b.className='primario';pie.prepend(b);
  }
  return tarea(()=>trabajo({body,cambio,guardar}));
}
export const nueva=()=>({id:crypto.randomUUID(),nombre:'',descripcion:'',medidas:'',ig:null,ip:null});
export function tabla(p,filas,cambio,generico=false){
  const box=el('div');box.style.overflowX='auto';p.append(box);
  function pintar(){
    box.replaceChildren();
    if(!filas.length){box.append(el('p','Sin riesgos añadidos.'));return;}
    const t=el('table'),h=t.createTHead().insertRow();box.append(t);
    for(const k of ['Riesgo','Descripción','Ig','Ip','Ir','Clasificación','Medidas',''])h.append(el('th',k));
    const b=t.createTBody();
    filas.forEach((f,i)=>{
      const tr=b.insertRow();
      function campo(k,l){
        const td=tr.insertCell(),a=el('textarea');a.rows=2;a.value=f[k]||'';
        a.setAttribute('aria-label',l+' '+(i+1));a.oninput=()=>{f[k]=a.value;};td.append(a);
        if(k==='nombre'&&!generico)td.append(el('small',f.origen?'Del catálogo':'Específico'));
      }
      campo('nombre','Riesgo');campo('descripcion','Descripción');
      for(const k of ['ig','ip']){
        const s=selector('–',[1,2,3,4,5].map(n=>[n,n]),f[k],v=>{f[k]=Number(v)||null;actualiza();});
        s.setAttribute('aria-label',k+' '+(i+1));tr.insertCell().append(s);
      }
      const ir=tr.insertCell(),nivel=tr.insertCell();
      function actualiza(){nivel.textContent=presentar(ir,f);ir.style.padding='3px 6px';}
      actualiza();campo('medidas','Medidas');
      tr.insertCell().append(boton('Quitar',()=>{if(confirm('¿Quitar este riesgo?')){filas.splice(i,1);cambio();pintar();}}));
    });
  }
  pintar();
  function agregar(f){filas.push(f);cambio();pintar();box.querySelector('tbody tr:last-child textarea')?.focus();}
  p.append(boton(generico?'+ Riesgo genérico':'+ Riesgo específico',()=>agregar(nueva())));
  if(generico)importador(p,filas,lote=>{for(const f of lote)filas.push(f);cambio();pintar();});
  return agregar;
}
