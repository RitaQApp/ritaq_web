export const codigo='HER-001';
export const titulo='Evaluación de riesgos';
export const regla='Ir = Ig × Ip · 1–5 No significativo · 6–11 Controlable · 12–25 Intolerable. Con Ig = 5 siempre es intolerable.';
export function evaluar(ig,ip){
  if(![ig,ip].every(n=>Number.isInteger(n)&&n>=1&&n<=5)) throw Error('Selecciona Ig e Ip entre 1 y 5.');
  const ir=ig*ip;
  const [nivel,rgb]=ig===5||ir>=12?['Intolerable','255,0,0']:
    ir>=6?['Controlable','230,194,0']:['No significativo','0,176,80'];
  return {ir,nivel,rgb};
}
export function introduccion(doc){
  return (doc.children||[]).some(b=>b.tipo==='texto'&&String(b.texto||'').trim()||
    (['capitulo','apartado'].includes(b.tipo)&&introduccion(b)));
}
export function validar(filas,generico=false){
  if(!generico&&!filas.length)throw Error('Añade al menos un riesgo.');
  for(const [i,f] of filas.entries()){
    if(!f.nombre?.trim())throw Error('Falta el riesgo de la fila '+(i+1)+'.');
    if(!generico||f.ig||f.ip)evaluar(f.ig,f.ip);
  }
}
export function resultados(doc){
  return (doc.evaluaciones||[]).filter(e=>e.herramienta===codigo&&e.elemento===doc.origen?.id&&e.elemento&&e.sistema);
}
export function presentar(td,f){
  td.removeAttribute('style');
  td.textContent='—';
  td.removeAttribute('title');
  if(!f.ig||!f.ip)return 'Pendiente';
  const {ir,nivel,rgb}=evaluar(f.ig,f.ip);
  td.textContent=ir;
  td.title=nivel;
  td.style.cssText='text-align:center;color:black;background:rgba('+rgb+',0.3);border:1px solid rgb('+rgb+');print-color-adjust:exact;-webkit-print-color-adjust:exact';
  return nivel;
}
export function informe(p,doc,e){
  if(!introduccion(doc)||!resultados(doc).includes(e))throw Error('Falta el elemento introductorio de la evaluación.');
  validar(e.filas);
  function add(parent,tag,text=''){
    const n=parent.ownerDocument.createElement(tag);n.textContent=text;parent.append(n);return n;
  }
  const h=add(p,'h3',titulo+' · '+e.sistema);
  h.style.breakAfter='avoid';
  const box=add(p,'div');
  box.style.cssText='max-width:100%;overflow-x:auto';
  const t=add(box,'table');
  t.className='her-resultados';
  t.style.cssText='width:auto;max-width:100%;margin:4px auto;border-collapse:separate;border-spacing:0;font:inherit;color:#000';
  const head=add(add(t,'thead'),'tr'),body=add(t,'tbody');
  function celda(tr,tag,v){
    const c=add(tr,tag,v);
    c.style.cssText='padding:3px 5px;text-align:left;border:0;border-bottom:1px solid #bdcbd3;white-space:pre-wrap;overflow-wrap:anywhere';
    return c;
  }
  for(const s of ['Riesgo y descripción','Ig','Ip','Ir','Clasificación','Medidas'])celda(head,'th',s);
  for(const f of e.filas){
    const tr=add(body,'tr');tr.style.breakInside='avoid';
    celda(tr,'td',[f.nombre,f.descripcion].filter(Boolean).join('\n'));
    for(const n of [f.ig,f.ip])celda(tr,'td',n);
    const ir=add(tr,'td');
    celda(tr,'td',presentar(ir,f));ir.style.padding='3px 6px';
    celda(tr,'td',f.medidas||'—');
  }
  add(p,'small',regla);
}
