import {el,boton} from '../profesionales/datos.js?v=16';
import {maestro,indice,grabar,sistemas} from './datos.js';
import {selector,nueva} from './interfaz.js?v=52';
import {listaRiesgos} from './lista.js?v=53';
import {regla} from './motor.js';

export function desplegable(){
  const local=el('details'),resumen=el('summary'),body=el('div'),estado=el('small');
  local.className='rq-her rd-editor';
  estado.setAttribute('role','status');
  local.append(resumen,body,estado);
  let leyendo=false,carga,pendiente=false,ocupado=false,controles=[],sesion;
  function rotulo(){
    resumen.textContent='HER-001 · Evaluación de riesgos'+(pendiente?' · Cambios sin guardar':'');
  }
  rotulo();
  function cambio(){pendiente=true;rotulo();estado.textContent='Pulsa Guardar herramienta para grabar los cambios en Dropbox.';}
  function bloquear(valor){
    ocupado=valor;
    if(valor){
      controles=Array.from(body.querySelectorAll('button,select,input')).filter(n=>!n.disabled);
      controles.forEach(n=>n.disabled=true);
    }else{
      controles.forEach(n=>n.disabled=false);controles=[];
    }
  }
  window.addEventListener('beforeunload',e=>{if(pendiente||ocupado){e.preventDefault();e.returnValue='';}});
  async function iniciar(){
    estado.textContent='Cargando riesgos…';body.replaceChildren();
    const [r,items]=await Promise.all([maestro(),indice()]);
    estado.textContent='';
    const vs=r.datos.vinculos;
    const opciones=items.map(x=>[x.id,[x.codigo,x.titulo].filter(Boolean).join(' — ')]).sort((a,b)=>a[1].localeCompare(b[1],'es'));
    const plantilla=el('a','Descargar plantilla en blanco');
    plantilla.href=new URL('./HER-001_Riesgos.xlsx',import.meta.url).href;
    plantilla.download='HER-001_Riesgos.xlsx';
    plantilla.className='rq-malva';
    const lista=el('div');
    body.append(plantilla,el('small',regla),lista);
    function agregar(x){
      vs.push({sistema:x?.family==='09'?'Autoprotección':'',elemento:x?.id||'',filas:[]});
      cambio();pintar();lista.lastElementChild.scrollIntoView({block:'nearest'});
    }
    function pintar(){
      lista.replaceChildren();
      vs.forEach((v,i)=>{
        const sec=el('section');lista.append(sec);
        const sistema=selector('Sistema',sistemas.map(s=>[s,s]),v.sistema,x=>{v.sistema=x;cambio();});
        const elemento=selector('Elemento documental',opciones,v.elemento,x=>{v.elemento=x;cambio();});
        sec.append(sistema,elemento,boton('Desvincular',()=>{
          if(confirm('¿Retirar este vínculo y su catálogo genérico? Las evaluaciones ya guardadas se conservan.')){
            vs.splice(i,1);cambio();pintar();
          }
        }));
        listaRiesgos(sec,v.filas,()=>{cambio();if(v.filas.length)sec.querySelector('.rq-ejemplos')?.remove();},bloquear);
        if(!v.filas.length){const ejemplos=boton('Cargar ejemplos editables',()=>{
          const nombres=v.sistema==='Autoprotección'?['Incendio','Inundación','Interrupción del suministro eléctrico']:
            v.sistema==='Calidad'?['Incumplimiento de plazos','Error de identificación','Fallo de proveedor']:['Interrupción del servicio'];
          v.filas.push(...nombres.map(nombre=>({...nueva(),nombre})));cambio();pintar();
        });ejemplos.className='rq-ejemplos';sec.append(ejemplos);}
      });
    }
    const guardar=boton('Guardar herramienta',async()=>{
      if(ocupado)return;
      bloquear(true);estado.textContent='Guardando…';
      try{
        await grabar(r);pendiente=false;rotulo();estado.textContent='HER-001 guardada en Dropbox.';
        if(window.usuarioActivo?.()?.usuario?.toUpperCase()==='ALS'&&r.datos.vinculos.some(v=>v.sistema==='Autoprotección')){
         try{const m=await import('../conformidad66/datos.js?v=73');estado.textContent=await m.firmarOrigen(r.datos,true);}
         catch(e){estado.textContent='Guardada. No se ha confirmado la firma de riesgos. '+e.message;}
        }
      }catch(e){estado.textContent=e.message;}
      finally{bloquear(false);}
    });
    guardar.className='rq-guardar';
    body.append(boton('+ Vincular otro elemento',()=>agregar(null)),guardar);
    pintar();
    sesion=doc=>{
      if(ocupado)return;
      const actual=items.find(x=>x.id===doc?.id);
      const aut=items.filter(x=>x.family==='09'&&x.codigo?.trim().toUpperCase()==='AUT-003');
      if(actual){
        const i=vs.findIndex(v=>v.elemento===actual.id);
        if(i<0)agregar(actual);else lista.children[i].scrollIntoView({block:'nearest'});
      }else if(!vs.length)agregar(aut.length===1?aut[0]:null);
    };
  }
  async function abrir(doc){
    local.open=true;
    if(!carga){leyendo=true;carga=iniciar().finally(()=>{leyendo=false;}).catch(e=>{estado.textContent=e.message;carga=null;sesion=null;});}
    await carga;sesion?.(doc);
  }
  local.ontoggle=()=>{
    if(local.open&&!carga)abrir();
    if(!local.open&&!leyendo&&!pendiente&&!ocupado){carga=null;sesion=null;}
  };
  return {local,abrir};
}
