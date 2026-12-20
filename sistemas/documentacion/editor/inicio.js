import {posicion,posicionValida} from '../../../usuarios/orden-pau.js';
const compararCodigo = new Intl.Collator('es', {numeric:true, sensitivity:'base'}).compare;
function porCodigo(a,b){
 const x=String(a.codigo??'').trim(), y=String(b.codigo??'').trim();
 return Number(!x)-Number(!y)||compararCodigo(x,y);
}
import {desplegable} from '../../../herramientas/gatera.js?v=73';
import {proteger} from '../../../herramientas/datos.js';
import {clasificar} from './clasificacion.js?v=20261208-08';
import {el,btn,field} from './dom.js?v=20261207-1919';import {nuevo} from './datos.js?v=20261207-1919';import {estructura} from './estructura.js?v=20261207-1919';import {vista} from './vista_previa.js?v=35';import {listar,leer,grabar,catalogos,borrarDefinitivo,grabarBorrador,listarBorradores,borrarBorrador} from './almacenamiento.js?v=49';
export function montar(root=document.getElementById('menuDocumentacion')){
 if(!root)return;
 const css=el('link',document.head);css.rel='stylesheet';css.href=new URL('./editor.css?v=49',import.meta.url);
 if(!document.getElementById('rq-her-css')){
   const link=el('link',document.head);link.id='rq-her-css';link.rel='stylesheet';
   link.href=new URL('../../../herramientas/gatera.css?v=53',import.meta.url);
 }
 const her=desplegable();
 const volver=root.querySelector('#volverPAU')||root.querySelector('#volverDocumentacion');
 if(volver)root.insertBefore(her.local,volver);else root.append(her.local);
 root.querySelectorAll('.contenidoDoc').forEach((host,i)=>{
 const family=host.dataset.familia||String(i+1).padStart(2,'0');host.classList.add('rd-editor');
 let doc=nuevo(family),tab=0,busy=false,dirty=false,mode=family==='09'?'home':'editor',original=null,message='';
 const discard=()=>!dirty||confirm('¿Descartar cambios sin grabar?');
 function open(item,source){doc=item;original=source;dirty=false;tab=0;mode='editor';message='';paint();}
 async function task(fn){if(busy)return;busy=true;host.inert=true;try{await fn();}catch(e){message=e.message;const status=host.querySelector('[role=status]');if(status)status.textContent=message;}finally{busy=false;host.inert=false;}}
 function navigate(next){if(busy||!discard())return;dirty=false;mode=next;message='';paint();}
 function paint(){host.replaceChildren();const bar=el('div',host);bar.className='rd-bar';
 btn(bar,'NUEVO ELEMENTO',()=>{
   if(family!=='09')return navigate('new');
   if(busy||!discard())return;
   open(nuevo(family),null);
   host.querySelector('.rd-panel input')?.focus();
 });
 btn(bar,'BORRADORES EN CURSO',()=>navigate('drafts'));btn(bar,'ELEMENTOS DEFINITIVOS',()=>navigate('finals'));
 const status=el('p',host,message);
 status.setAttribute('role','status');
 if(family==='09' && mode!=='home')btn(bar,'VOLVER AL GRUPO',()=>navigate('home'));
 if(family==='09' && (mode==='home'||mode==='editor')){
   btn(host,'CREAR A PARTIR DE UN ELEMENTO EXISTENTE',()=>navigate('copy'));
   if(mode==='home'){
     const list=el('div',host);
     list.className='pau-list';
     el('h3',list,'Elementos comunes de autoprotección');
     status.textContent='Consultando elementos…';
     listar(family).then(items=>{
       if(mode!=='home')return;
       status.textContent='';
       if(!items.length)el('p',list,'Todavía no hay elementos definitivos en este grupo.');
       for(const entry of items.slice().sort(porCodigo)){
         btn(list,entry.titulo||'Sin título',()=>task(async()=>{
           const item=await leer(entry.path_lower);
           if(item.family!==family)throw Error('El elemento pertenece a otro grupo.');
           open(item,item.id);
         }));
       }
     }).catch(e=>{status.textContent='No se pudo cargar el grupo. '+e.message;});
     return;
   }
   el('h3',host,original?'Editar elemento de autoprotección':'Nuevo elemento de autoprotección');
 }
 if(mode==='new'){btn(host,'CREAR DESDE CERO',()=>open(nuevo(family),null));btn(host,'CREAR A PARTIR DE UN ELEMENTO EXISTENTE',()=>navigate('copy'));return;}
 if(mode==='show'){btn(host,'VOLVER A ELEMENTOS DEFINITIVOS',()=>navigate('finals'));vista(el('div',host),doc);return;}
 if(mode!=='editor'){
 const list=el('div',host);el('h3',list,mode==='copy'?'SELECCIONAR ELEMENTO DE ORIGEN':mode==='finals'?'ELEMENTOS DEFINITIVOS':'BORRADORES EN CURSO');
 const current=mode, definitive=current!=='drafts';task(async()=>{const files=await (definitive?listar(family):listarBorradores(family));
 if(!files.length){el('p',list,'No hay elementos guardados.');return;}
 const c=definitive?await catalogos():null;const table=el('table',list);table.style.width='100%';const head=el('tr',table);for(const t of ['Código','Título',definitive?'Sector':'Última grabación','Acciones'])el('th',head,t);
 for(const f of (definitive ? files.slice().sort(porCodigo) : files)){const item=definitive?f:await leer(f.path_lower);const row=el('tr',table);el('td',row,item.codigo||'');el('td',row,item.titulo||'Sin título');el('td',row,definitive?((item.clasificacion?.sectores||[]).map(id=>c.sectores.find(x=>x.id===id)?.nombre||id).join(', ')||'Sin clasificar'):new Date(item.ultimaGrabacion||f.server_modified).toLocaleString('es-ES'));const actions=el('td',row);
 if(current==='copy'){btn(actions,'SELECCIONAR',()=>task(async()=>{const d=await leer(f.path_lower);const fresh=nuevo(family);const children=structuredClone(d.children||[]);function rekey(nodes){for(const n of nodes){n.id=crypto.randomUUID();rekey(n.children||[]);}}rekey(children);open({...fresh,titulo:d.titulo,responsable:d.responsable||'',observaciones:d.observaciones||'',clasificacion:structuredClone(d.clasificacion||{}),children},null);dirty=true;}));continue;}
 if(current==='finals')btn(actions,'MOSTRAR',()=>task(async()=>{doc=await leer(f.path_lower);original=null;dirty=false;mode='show';paint();}));
 btn(actions,current==='finals'?'EDITAR':'CONTINUAR',()=>task(async()=>{const d=current==='finals'?await leer(f.path_lower):item;open(d,current==='finals'?d.id:(d.originalDefinitivo||null));}));
 const del=btn(actions,'BORRAR',()=>{if(!confirm('¿Eliminar '+(item.titulo||'este elemento')+'?'))return;task(async()=>{if(current==='finals')await proteger(item.id);await (current==='finals'?borrarDefinitivo(f):borrarBorrador(item));row.remove();});});del.style.color='#b00020';}
 });return;}
 const tabs=el('div',host);tabs.className='rd-tabs';['DATOS GENERALES','CAPÍTULOS Y APARTADOS','VISTA PREVIA'].forEach((t,j)=>{const b=btn(tabs,t,()=>{tab=j;paint();});b.classList.toggle('active',tab===j);});const panel=el('div',host);panel.className='rd-panel';if(tab===0){for(const [k,l] of [['codigo','Código'],['titulo','Título del elemento'],['revision','Revisión'],['fecha','Fecha'],['responsable','Responsable'],['observaciones','Observaciones internas']])field(panel,l,doc,k,k==='observaciones');if(family==='09'){
 const input=field(panel,'Posición en el plan',doc,'posicionPlan');
 input.placeholder=posicion(doc)||'Ej. 4, 4.1, 10, A1 o P1';
 el('small',panel,'INTRO = Introducción · 0 = Generalidades · 1 a 9 = capítulos reglamentarios · 10 en adelante = adicionales · A1, A2… = anexos · P1, P2… = planos al final. Para apartados usa 3.1, 3.2…');
 }
 if(original)btn(panel,'HERRAMIENTAS VINCULADAS · HER-001',()=>{her.local.scrollIntoView({block:'nearest'});her.abrir(doc);});
 }else if(tab===1)estructura(panel,doc,()=>{dirty=true;paint();});else vista(panel,doc);panel.oninput=()=>dirty=true;
 btn(host,'GRABAR BORRADOR',()=>task(async()=>{await grabarBorrador({...doc,originalDefinitivo:original});dirty=false;status.textContent='Borrador grabado en Dropbox.';}));
 function save(copy){return task(async()=>{if(!doc.titulo.trim())throw Error('Introduce el título del elemento.');if(family==='09'){
 const valor=String(doc.posicionPlan||'').trim().toUpperCase();
 if(valor&&!posicionValida(valor))throw Error('Posición inválida. Usa INTRO, un número de capítulo o apartado, A1 para anexos o P1 para planos.');
 if(valor)doc.posicionPlan=valor;else delete doc.posicionPlan;
 if(!posicion(doc))throw Error('Indica la posición de este elemento en el plan.');
 }
 const classification=await clasificar(doc);if(!classification)return;const target={...doc,id:copy?crypto.randomUUID():doc.id,clasificacion:classification,estado:'definitivo'};delete target.originalDefinitivo;delete target.ultimaGrabacion;status.textContent='Guardando '+target.codigo+' en Dropbox…';
 await grabar(target);dirty=false;try{await borrarBorrador(doc);message='Elemento definitivo guardado.';}catch(e){message='Definitivo guardado; borrador pendiente de retirar: '+e.message;}if(target.family==='09'&&window.usuarioActivo?.()?.usuario?.toUpperCase()==='ALS'){
 const protegerSalida=e=>{e.preventDefault();e.returnValue='';};
 window.addEventListener('beforeunload',protegerSalida);
 status.textContent=target.codigo+' guardado. Falta confirmar la firma en Dropbox. Mantén abierta esta página.';
 status.scrollIntoView({block:'center'});
 try{
  const m=await import('../../../conformidad66/datos.js?v=100');
  const resultado=await m.firmarOrigen(target,false);
  message=target.codigo+' · '+resultado;
  if(!resultado.startsWith('Guardado y firmado.')&&!resultado.startsWith('Guardado. No hay cambios técnicos pendientes'))message+=' Revisa los avisos de Gatera antes de asignarlo.';
 }catch(e){message=target.codigo+' guardado. Firma sin confirmar. '+e.message+' Comprueba los avisos de Gatera antes de salir.';}
 finally{window.removeEventListener('beforeunload',protegerSalida);}
 }mode='finals';});}
 function finish(copy){save(copy).then(()=>{if(mode==='finals'){paint();host.querySelector('[role=status]')?.scrollIntoView({block:'center'});}});}
 btn(host,original?'GUARDAR MODIFICACIONES':'GUARDAR ELEMENTO DEFINITIVO',()=>finish(false));if(original)btn(host,'GUARDAR COMO NUEVO ELEMENTO',()=>finish(true));
 }paint();});}
