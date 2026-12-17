export function pedir(){
 return new Promise((ok,fail)=>{
  const d=document.createElement('dialog');d.style.cssText='max-width:min(90vw,430px);border:1px solid #008b95;color:#002060;font:inherit;padding:18px';
  const add=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;d.append(n);return n;};
  add('strong','Aprobar datos de Autoprotección');
  const label=add('label','Clave de aprobación de RitaQ'),s=document.createElement('input');s.type='password';s.autocomplete='off';s.style.cssText='display:block;width:100%;margin:12px 0';label.append(s);
  const cerrar=()=>{s.value='';d.close();d.remove();};
  const cancelar=()=>{cerrar();fail(Error('Operación cancelada.'));};
  d.oncancel=e=>{e.preventDefault();cancelar();};
  add('button','Aprobar').onclick=()=>{if(s.value){ok({secreto:s.value});cerrar();}};
  add('button','Cancelar').onclick=cancelar;document.body.append(d);d.showModal();s.focus();
 });
}
