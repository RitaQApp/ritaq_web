export function pedir(alta=false,anterior='',requiereAnterior=false){
 return new Promise((ok,fail)=>{
  const d=document.createElement('dialog');
  d.style.cssText='max-width:min(90vw,430px);border:1px solid #008b95;color:#002060;font:inherit;padding:18px';
  const add=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;d.append(n);return n;};
  add('strong',alta?(anterior?'Renovar certificado':'Incorporar certificado'):'Firmar datos de Autoprotección');
  add('p',alta?'AutoFirma autorizará una clave exclusiva de RitaQ. Tu clave personal se queda en el equipo. Guarda tu clave de firma para poder renovar.':'Usa un terminal de confianza. Un equipo manipulado podría capturar tu clave de firma.');
  const campo=(label,type='password')=>{
   const l=add('label',label),n=document.createElement('input');n.type=type;n.autocomplete='off';n.spellcheck=false;
   n.style.cssText='box-sizing:border-box;display:block;width:100%;margin:5px 0 12px;font:inherit';l.append(n);return n;
  };
  const nombre=alta&&!anterior?campo('Nombre y apellidos del técnico','text'):null;
  const prev=requiereAnterior?campo('Clave de firma actual'):null;
  const s=campo(alta?'Nueva clave de firma':'Clave de firma');
  const rep=alta?campo('Repite la clave de firma'):null;
  const error=add('p');error.setAttribute('role','alert');
  const aceptar=add('button',alta?'Preparar firma':'Firmar');
  const cerrar=()=>{for(const n of d.querySelectorAll('input'))n.value='';d.close();d.remove();};
  const cancelar=()=>{cerrar();fail(Error('Operación cancelada.'));};
  d.oncancel=e=>{e.preventDefault();cancelar();};add('button','Cancelar').onclick=cancelar;
  aceptar.onclick=()=>{
   if(!s.value||alta&&((nombre&&(!nombre.value.trim()||nombre.value.length>95))||(prev&&!prev.value)||s.value!==rep.value)){
    error.textContent='Completa los campos y comprueba la clave de firma.';return;
   }
   ok({nombre:anterior||nombre?.value.trim(),prev:prev?.value,secreto:s.value});cerrar();
  };
  document.body.append(d);d.showModal();
 });
}

// El lanzamiento del protocolo afirma debe comenzar dentro del propio clic.
export function abrirConClic(lanzar){
 return new Promise((ok,fail)=>{
   const d=document.createElement('dialog');
   d.style.cssText='max-width:min(90vw,440px);padding:20px;border:1px solid #008b95;color:#002060;font:inherit';
   const texto=document.createElement('p');
   texto.textContent='Todo listo. Pulsa «Abrir AutoFirma» y permite que el navegador abra la aplicación. Selecciona el certificado nuevo.';
   const abrir=document.createElement('button'),cancelar=document.createElement('button');
   for(const b of [abrir,cancelar]){
    b.type='button';b.style.cssText='font:inherit;color:#602682;background:#7030a023;border:1px solid #7030a0;padding:8px;margin:4px;cursor:pointer';
   }
   abrir.textContent='Abrir AutoFirma';cancelar.textContent='Cancelar';
   let terminado=false;
   const salir=()=>{terminado=true;clearTimeout(tiempo);d.close();d.remove();};
   const tiempo=setTimeout(()=>{salir();fail(Error('Ha pasado el tiempo para abrir AutoFirma. Vuelve a iniciar la operación.'));},180000);
   cancelar.onclick=()=>{if(terminado)return;salir();fail(Error('Operación cancelada. El certificado no ha cambiado.'));};
   d.oncancel=e=>{e.preventDefault();cancelar.onclick();};
   abrir.onclick=()=>{
    if(terminado)return;
    salir();
    try{ok(lanzar());}catch(e){fail(e);}
   };
   d.append(texto,abrir,cancelar);document.body.append(d);d.showModal();abrir.focus();
 });
}
