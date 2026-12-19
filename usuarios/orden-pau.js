// Posición documental independiente del código de inventario.
const anteriores={'AUT-001':'INTRO','AUT-002':'0','AUT-003':'3','AUT-004':'6','AUT-005':'7'};
export function posicionValida(p){
 return /^(INTRO|(?:0|[1-9]\d*|[AP][1-9]\d*)(?:\.[1-9]\d*)*)$/.test(p);
}
export function posicion(d){
 const p=String(d.posicionPlan||'').trim().toUpperCase();
 if(posicionValida(p))return p;
 const fijo=anteriores[String(d.codigo||'').trim().toUpperCase()];
 if(fijo)return fijo;
 const t=String(d.titulo||'').normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/^PLAN DE AUTOPROTECCION[\s.:\-–—]*/,'').trim();
 if(/^(?:ANEXO\s+(?:III|3)\b[\s.:–—-]*)?PLANOS?\b/.test(t))return 'P1';
 if(/^ANEXO\b/.test(t))return 'A'+(t.match(/^ANEXO\s+([1-9]\d*)/)?.[1]||(/FICHAS DE ACTUACION/.test(t)?2:1));
 const cap=t.match(/^CAPITULO\s+(\d+(?:\.\d+)*)/);
 if(cap)return cap[1];
 return '';
}
const natural=new Intl.Collator('es',{numeric:true,sensitivity:'base'}).compare;
function grupo(p){
 return p==='INTRO'?0:!p?2:p.startsWith('A')?3:p.startsWith('P')?4:1;
}
export function ordenar(docs){
 return [...docs].sort((a,b)=>{
  const x=posicion(a),y=posicion(b);
  return grupo(x)-grupo(y)||natural(x,y)||natural(a.codigo||'',b.codigo||'');
 });
}
export function etiqueta(p){
 if(!p||p==='INTRO')return '';
 return p.replace(/^A/,'Anexo ').replace(/^P/,'Plano ');
}
export function rotulo(n,t){
 return n?n+'. '+t.replace(/^(?:anexo|plano)\s+(?:\d+|[IVXLCDM]+)\b[\s.:–—-]*/i,m=>/^(Anexo|Plano) /.test(n)?'':m):t;
}
// Cada elemento conserva la misma numeración incluso en extractos.
export function numerador(doc){
 const base=etiqueta(posicion(doc));
 let primero=true,sub=0;
 return function siguiente(){
  if(primero){primero=false;return base;}
  return base?base+'.'+(++sub):'';
 };
}
