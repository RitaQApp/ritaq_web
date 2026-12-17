import {el,boton,maestro} from '../profesionales/datos.js?v=16';
import {consultoras} from '../profesionales/identificacion.js?v=13';
import {lector,tituloPublico} from '../usuarios/lectura.js?v=73';
import {tecnico,rutaCliente,opcional,vigentes} from './datos.js?v=72';
import {ordenPlan} from '../usuarios/estado-plan.js?v=60';
import {conLimite,verFirmado,leerRegistro,preparar,iniciarLote,versionPDF,firmarEdicion} from './emision.js?v=73';

export function bandeja(){
 const caja=el('details'),lista=el('div'),estado=el('p'),pasos=el('div');
 const aviso=t=>{estado.textContent=t;};
 let filas=[],ocupado=false,cargado=false;
 const consulta=boton('Actualizar planes y solicitudes',buscar);
 const lote=boton('Preparar selección',prepararLote);
 const completos=boton('Marcar planes completos',()=>marcar('completo'));
 const pedidos=boton('Marcar solicitudes',()=>marcar('pedido'));
 const todos=boton('Marcar todos',()=>marcar('*'));
 const ninguno=boton('Desmarcar',()=>marcar(''));
 function marcar(k){for(const f of filas)f.check.checked=k==='*'||f[k]===true;}
 function bloquear(v){ocupado=v;lista.inert=v;for(const b of [consulta,lote,completos,pedidos,todos,ninguno])b.disabled=v;}
 caja.append(el('summary','Planes y extractos · Consulta y firma manual opcional'),el('p','La emisión automática requiere el firmante privado conectado. Aquí puedes consultar lo ya firmado y utilizar AutoFirma manualmente si lo necesitas.'),consulta,completos,pedidos,todos,ninguno,lista,lote,estado,pasos);
 caja.ontoggle=()=>{if(caja.open&&!cargado)buscar();};
 async function buscar(){
  if(ocupado||!tecnico())return;
  bloquear(true);lista.replaceChildren();pasos.replaceChildren();filas=[];aviso('Buscando versiones pendientes…');
  const errores=[];let hechas=0;
  try{
   for(const co of await conLimite(consultoras())){
    let clientes;
    try{clientes=(await conLimite(opcional(maestro(co.id),{clientes:[]}))).datos.clientes;}catch(e){errores.push(co.nombre+' · '+e.message);continue;}
    for(const c of clientes.filter(o=>o.activo!==false)){
     try{
      aviso('Buscando PDF · '+co.nombre+' · '+c.nombre);
      const ruta=rutaCliente(co,c),centros=await conLimite(vigentes(ruta));
      if(!centros.length)continue;
      const r=(await conLimite(leerRegistro(ruta))).datos;
      for(const x of centros){
       const docs=ordenPlan(x),opciones=new Map();
       async function agregar(d,dir,pedido=false,clave=null){
        const v=await versionPDF(c,x,d,dir);
        if(clave&&clave!==v.clave)return;
        opciones.set(v.clave,{v:{...v,co,ruta},pedido});
       }
       for(const dir of ['',...(x.nombreDireccion?.trim()?[x.nombreDireccion.trim()]:[])]){
        await agregar(docs,dir);
        if(docs.length>1)for(const d of docs)await agregar([d],dir);
       }
       for(const [k,s] of Object.entries(r.solicitudes)){
        if(s.centro!==x.id||s.revision!==x.conformidad.id)continue;
        const ds=docs.filter(d=>s.ids.includes(d.id));
        if(ds.length&&ds.length===s.ids.length)await agregar(ds,s.direccion?x.nombreDireccion?.trim():'',true,k);
       }
       for(const [k,reg] of Object.entries(r.firmas)){
        const s=reg.sel;
        if(!s||s.centro!==x.id||s.revision!==x.conformidad.id||opciones.has(k))continue;
        const ds=s.ids.map(id=>docs.find(d=>d.id===id));
        if(ds.length&&ds.every(Boolean))await agregar(ds,s.direccion?x.nombreDireccion?.trim():'',false,k);
       }
       const grupo=el('article');
       grupo.append(el('strong',[co.nombre,c.nombre,x.nombre,x.codigo].filter(Boolean).join(' · ')));
       function mostrar({v,pedido}){

        const completo=!x.conformidad.parcial&&v.docs.length===docs.length;
        const texto=(pedido?'Solicitud '+v.clave.slice(0,10)+' · ':'')+(completo?'Plan completo':'Extracto · '+v.docs.map(d=>tituloPublico(d)||'Contenido sin título').join(' / '))+(v.dir?' · Con recuadro de Dirección':x.nombreDireccion?' · Sin recuadro de Dirección':'');
        if(r.firmas[v.clave]){
         hechas++;
         const fila=el('div'),b=boton('Vista previa firmada',()=>{
          if(!tecnico())return;
          const w=window.open('','_blank');
          if(!w){aviso('Permite ventanas emergentes para ver el PDF.');return;}
          return verFirmado(w,v);
         });
         fila.append(b,el('span',texto));grupo.append(fila);return;
        }
        const label=el('label'),check=el('input');check.type='checkbox';label.style.cssText='display:block;padding:5px';
        label.append(check,' '+texto);grupo.append(label);
        filas.push({check,v,pedido,completo:completo&&!v.dir,texto});
       }
       for(const f of opciones.values())mostrar(f);
       if(docs.length>2){
        const crear=el('details'),inputs=[],av=el('p'),conDir=el('input');conDir.type='checkbox';
        crear.append(el('summary','Preparar otras combinaciones de apartados'));
        for(const d of docs){
         const l=el('label'),i=el('input');i.type='checkbox';inputs.push(i);l.style.display='block';
         l.append(i,' '+(tituloPublico(d)||'Contenido sin título'));crear.append(l);
        }
        if(x.nombreDireccion?.trim()){const l=el('label');l.append(conDir,' Incluir recuadro de Dirección');crear.append(l);}
        const incluir=async d=>{
         const dir=conDir.checked?x.nombreDireccion.trim():'';
         const v=await versionPDF(c,x,d,dir);
         if(opciones.has(v.clave))return 0;
         const f={v:{...v,co,ruta},pedido:false};opciones.set(v.clave,f);mostrar(f);
         if(r.firmas[v.clave])return 0;
         filas.at(-1).check.checked=true;return 1;
        };
        crear.append(boton('Añadir combinación',async()=>{
         const ds=docs.filter((d,i)=>inputs[i].checked);
         if(!ds.length){av.textContent='Marca al menos un apartado.';return;}
         try{av.textContent=await incluir(ds)?'Combinación marcada para el lote.':'Esta versión ya está en la lista o firmada.';}catch(e){av.textContent=e.message;}
        }));
        if(docs.length<=5)crear.append(boton('Añadir todas las combinaciones restantes',async()=>{
         try{
          let n=0;
          for(let m=1;m<(1<<docs.length);m++)n+=await incluir(docs.filter((d,i)=>m&(1<<i)));
          av.textContent='Nuevas combinaciones marcadas · '+n;
         }catch(e){av.textContent=e.message;}
        }));
        crear.append(av);grupo.append(crear);
       }
       if(grupo.children.length>1)lista.append(grupo);
      }
     }catch(e){errores.push(c.nombre+' · '+e.message);}
    }
   }
   cargado=true;aviso('Solicitudes pendientes · '+filas.filter(f=>f.pedido).length+' | Versiones disponibles para firmar · '+filas.length+' | Ya firmadas · '+hechas+(errores.length?' | Sin comprobar · '+errores.join(' / '):''));
  }catch(e){aviso(e.message);}finally{bloquear(false);}
 }
 async function prepararLote(){
  const seleccion=filas.filter(f=>f.check.checked);
  if(!seleccion.length){aviso('Selecciona al menos una versión.');return;}
  bloquear(true);pasos.replaceChildren();
  const pendientes=[];
  function limpiar(){pendientes.length=0;pasos.replaceChildren();bloquear(false);}
  try{
   const ident=await iniciarLote();
   for(const f of seleccion){
    aviso('Preparando '+(pendientes.length+1)+' de '+seleccion.length+'…');
    const p=await preparar(f.v);pendientes.push(p);
    const detalle=el('details'),art=el('article');
    detalle.append(el('summary','Revisar contenido · '+f.v.c.nombre+' · '+f.v.x.nombre+' · '+f.texto),art);
    art.append(el('strong',[f.v.x.codigo,f.v.x.nombre,f.v.x.direccion].filter(Boolean).join(' · ')));
    const lectura=lector(art);
    for(const doc of f.v.docs)lectura.mostrar(doc,null,true);
    pasos.append(detalle);
   }
   const lab=el('label'),ok=el('input');ok.type='checkbox';
   lab.append(ok,' Confirmo que soy el autor de estas versiones, las he revisado y autorizo su firma con mi certificado personal.');
   aviso('Revisa el contenido. Al terminar la firma aparecerá el botón «Vista previa firmada» junto a cada versión.');
   const cancelar=boton('Cancelar',()=>{limpiar();aviso('Lote cancelado.');});
   const firmar=boton('Firmar '+pendientes.length+(pendientes.length===1?' versión':' versiones')+' con AutoFirma',async()=>{
    if(!ok.checked||!tecnico()||firmar.disabled)return;
    firmar.disabled=cancelar.disabled=ok.disabled=true;
    let n=0,error='';
    try{
     window.AutoScript.setStickySignatory(true);
     for(const p of pendientes){
      aviso('Firmando '+(n+1)+' de '+pendientes.length+'…');
      await firmarEdicion(p,ident);n++;
     }
    }catch(e){error=e.message;}
    finally{
     try{window.AutoScript.setStickySignatory(false);}catch{}
     limpiar();await buscar();
     pasos.append(el('p','Firmas guardadas · '+n+' de '+seleccion.length+'. '+error));
    }
   });
   firmar.disabled=true;ok.onchange=()=>{firmar.disabled=!ok.checked;};
   pasos.append(lab,firmar,cancelar);
  }catch(e){limpiar();aviso(e.message);}
 }
 return caja;
}
