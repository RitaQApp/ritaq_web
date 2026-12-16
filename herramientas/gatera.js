import {el,boton} from '../profesionales/datos.js?v=16';
import {maestro,indice,grabar,sistemas} from './datos.js';
import {ventana,tabla,selector,nueva} from './interfaz.js?v=52';
export function configurar(doc,notificar){
  return ventana('HER-001 · Evaluación de riesgos · Gatera',async({body,cambio,guardar})=>{
    const plantilla=el('a','Descargar plantilla en blanco');
    plantilla.href=new URL('./HER-001_Riesgos.xlsx',import.meta.url).href;
    plantilla.download='HER-001_Riesgos.xlsx';
    plantilla.style.cssText='display:inline-block;background:rgba(164,112,191,.30);border:1px solid #9255ad;color:#602581;font:inherit;padding:8px 14px;margin:10px 0 0;text-decoration:none;cursor:pointer';
    body.append(plantilla);
    const [r,items]=await Promise.all([maestro(),indice()]);
    const vs=r.datos.vinculos;
    const opciones=items.map(x=>[x.id,[x.codigo,x.titulo].filter(Boolean).join(' — ')]).sort((a,b)=>a[1].localeCompare(b[1],'es'));
    body.append(el('p','Cada vínculo tiene su catálogo. Las puntuaciones genéricas son orientativas. Deja ambos índices vacíos si dependen del cliente.'));
    const lista=el('div');body.append(lista);
    function agregar(x){
      const v={sistema:x?.family==='09'?'Autoprotección':'',elemento:x?.id||'',filas:[]};
      vs.push(v);cambio();pintar();lista.lastElementChild.scrollIntoView({block:'nearest'});
    }
    function pintar(){
      lista.replaceChildren();
      vs.forEach((v,i)=>{
        const sec=el('section');lista.append(sec);
        sec.append(el('h3','Vínculo '+(i+1)),
          selector('Sistema',sistemas.map(s=>[s,s]),v.sistema,x=>v.sistema=x),
          selector('Elemento documental',opciones,v.elemento,x=>v.elemento=x),
          boton('Desvincular',()=>{
            if(confirm('¿Retirar este vínculo y su catálogo genérico? Las evaluaciones ya guardadas se conservan.')){
              vs.splice(i,1);cambio();pintar();
            }
          }));
        tabla(sec,v.filas,cambio,true);
        if(!v.filas.length)sec.append(boton('Cargar ejemplos editables',()=>{
          const nombres=v.sistema==='Autoprotección'?['Incendio','Inundación','Interrupción del suministro eléctrico']:
            v.sistema==='Calidad'?['Incumplimiento de plazos','Error de identificación','Fallo de proveedor']:['Interrupción del servicio'];
          v.filas.push(...nombres.map(nombre=>({...nueva(),nombre})));cambio();pintar();
        }));
      });
    }
    pintar();
    const actual=items.find(x=>x.id===doc?.id);
    const aut=items.filter(x=>x.family==='09'&&x.codigo?.trim().toUpperCase()==='AUT-003');
    if(actual&&vs.some(v=>v.elemento===actual.id)){
      lista.children[vs.findIndex(v=>v.elemento===actual.id)].scrollIntoView({block:'nearest'});
    }else if(actual)agregar(actual);
    else if(!vs.length)agregar(aut.length===1?aut[0]:null);
    body.append(boton('+ Vincular otro elemento',()=>agregar(null)));
    guardar('Guardar herramienta',async()=>{await grabar(r);notificar('HER-001 guardada en Dropbox.');});
  });
}
