export function pedir(alta=false,anterior='',requiereAnterior=false){
 return new Promise((ok,fail)=>{
  const d=document.createElement('dialog');
  d.style.cssText='max-width:min(90vw,430px);border:1px solid #008b95;color:#002060;font:inherit;padding:18px';
  const add=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;d.append(n);return n;};
  add('strong',alta?(anterior?'Renovar certificado':'Incorporar certificado'):'Firmar datos de Autoprotección');
  add('p',alta?'AutoFirma autorizará una clave exclusiva de RitaQ. Tu clave personal se queda en el equipo. Guarda tu frase para poder renovar.':'Usa un terminal de confianza. Un equipo manipulado podría capturar tu frase.');
  const campo=(label,type='password')=>{
   const l=add('label',label),n=document.createElement('input');n.type=type;n.autocomplete='off';n.spellcheck=false;
   n.style.cssText='box-sizing:border-box;display:block;width:100%;margin:5px 0 12px;font:inherit';l.append(n);return n;
  };
  const nombre=alta&&!anterior?campo('Nombre y apellidos del técnico','text'):null;
  const prev=requiereAnterior?campo('Frase de firma actual'):null;
  const s=campo(alta?'Nueva frase de firma · mínimo 18 caracteres':'Frase de firma');
  const rep=alta?campo('Repite la frase de firma'):null;
  const error=add('p');error.setAttribute('role','alert');
  const aceptar=add('button',alta?'Continuar con AutoFirma':'Firmar');
  const cerrar=()=>{for(const n of d.querySelectorAll('input'))n.value='';d.close();d.remove();};
  const cancelar=()=>{cerrar();fail(Error('Operación cancelada.'));};
  d.oncancel=e=>{e.preventDefault();cancelar();};add('button','Cancelar').onclick=cancelar;
  aceptar.onclick=()=>{
   if(!s.value||alta&&((nombre&&(!nombre.value.trim()||nombre.value.length>95))||(prev&&!prev.value)||s.value!==rep.value||s.value.length<18)){
    error.textContent='Completa los campos y comprueba la frase de firma.';return;
   }
   ok({nombre:anterior||nombre?.value.trim(),prev:prev?.value,secreto:s.value});cerrar();
  };
  document.body.append(d);d.showModal();
 });
}
