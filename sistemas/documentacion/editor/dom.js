export function el(tag,text,parent){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;}
export function boton(parent,text,fn){const b=el('button',text,parent);b.type='button';b.onclick=fn;return b;}
export function campo(parent,label,obj,key){const l=el('label',label,parent),i=el('input',undefined,l);i.value=obj[key];i.oninput=()=>obj[key]=i.value;return i;}
