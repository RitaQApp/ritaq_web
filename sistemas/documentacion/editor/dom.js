export function el(tag,parent,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent?.append(n);return n;}
export function btn(p,t,fn){const b=el('button',p,t);b.type='button';b.onclick=fn;return b;}
export function field(p,label,obj,key,area=false){const l=el('label',p,label);const n=el(area?'textarea':'input',l);n.value=obj[key]||'';n.oninput=()=>obj[key]=n.value;return n;}
