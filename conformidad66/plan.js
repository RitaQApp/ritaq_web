import {numerador,rotulo,ordenar} from '../usuarios/orden-pau.js';
import {ttf,tipos} from './fuente.js';
import {bin} from './motor.js';
import {evaluar,resultados} from '../herramientas/motor.js';
const enc=s=>new TextEncoder().encode(s);
function unir(...xs){
 const a=xs.map(x=>typeof x==='string'?enc(x):x),b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));
 let i=0;for(const x of a){b.set(x,i);i+=x.length;}return b;
}
const num=n=>String(Math.round(n*100)/100);
const ref=i=>i+' 0 R',h4=n=>n.toString(16).padStart(4,'0');
const corregir=s=>String(s??'').normalize('NFC').replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-0x2080)).replace(/[\u200b\ufeff]/g,'').replace(/[▪●]/g,'•').replace(/[–—−‑‐]/g,'-').replace(/\s/g,' ').replace(/\u00ad/g,'').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl');
function glifo(c){if(!tipos[c])throw Error('Carácter no disponible en tecnico.ttf · '+c+' (U+'+h4(c.codePointAt(0))+')');return tipos[c];}
const ancho=(s,z)=>[...corregir(s)].reduce((a,c)=>a+glifo(c)[1],0)*z/1000;
const cod=s=>[...corregir(s)].map(c=>h4(glifo(c)[0])).join('');
function lineas(s,w,z){
 const a=[];
 for(const p of String(s??'').split(/\r?\n/)){
  let l='';
  for(const t of corregir(p).trim().split(/ +/)){
   if(l&&ancho(l+' '+t,z)>w){a.push(l);l='';}
   if(l)l+=' ';
   for(const c of t){if(ancho(l+c,z)>w){a.push(l);l='';}l+=c;}
  }
  a.push(l);
 }
 return a;
}
const ini='0 .125 .376',teal='0 .42 .45',red='.71 .035 .11';
function txt(s,x,y,z=12,color=ini,vertical=false){
 return 'BT /F '+z+' Tf '+color+' rg '+(vertical?'0 1 -1 0':'1 0 0 1')+' '+num(x)+' '+num(y)+' Tm <'+cod(s)+'> Tj ET\n';
}
function justificado(s,x,y,z,w,ultimo,color=ini){
 const partes=s.split(' '),n=partes.length-1;
 if(ultimo||!n)return txt(s,x,y,z,color);
 const ajuste=num((ancho(s,z)-w)*1000/z/n);
 const trozos=partes.map((t,i)=>'<'+cod(t+(i<n?' ':''))+'>').join(' '+ajuste+' ');
 return 'BT /F '+z+' Tf '+color+' rg 1 0 0 1 '+num(x)+' '+num(y)+' Tm ['+trozos+'] TJ ET\n';
}
const rect=(x,y,w,h,stroke,fill='1 1 1')=>'q '+fill+' rg '+stroke+' RG .65 w '+[x,y,w,h].map(num).join(' ')+' re B Q\n';
const flujo=(b,k='')=>unir('<< '+k+' /Length '+b.length+' >>\nstream\n',b,'\nendstream');
function fuente(add){
 const raw=bin(atob(ttf));
 const file=add(flujo(raw,'/Length1 '+raw.length));
 const desc=add('<< /Type /FontDescriptor /FontName /Tecnico /Flags 32 /FontBBox [-500 -500 1800 1600] /ItalicAngle 0 /Ascent 1020 /Descent -240 /CapHeight 710 /StemV 70 /FontFile2 '+ref(file)+' >>');
 const map=new Map();for(const [c,[id,w]] of Object.entries(tipos))map.set(id,[c,w]);
 const widths=[...map].map(([id,[,w]])=>id+' ['+w+']').join(' ');
 const sub=add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Tecnico /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+ref(desc)+' /CIDToGIDMap /Identity /W ['+widths+'] >>');
 let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin begincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /TecnicoUnicode def /CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
 const pares=[...map].map(([id,[c]])=>'<'+h4(id)+'> <'+h4(c.charCodeAt(0))+'>');
 while(pares.length){const a=pares.splice(0,90);cmap+=a.length+' beginbfchar\n'+a.join('\n')+'\nendbfchar\n';}
 const unicode=add(flujo(enc(cmap+'endcmap CMapName currentdict /CMap defineresource pop end end')));
 return add('<< /Type /Font /Subtype /Type0 /BaseFont /Tecnico /Encoding /Identity-H /DescendantFonts ['+ref(sub)+'] /ToUnicode '+ref(unicode)+' >>');
}
const W=490,X=70;
const limpiar=s=>String(s||'').trim().replace(/^AUT-\d+\s*[.·:\-–—]*\s*/i,'').replace(/^(?:cap[ií]tulo\s+|apartado\s+)?\d+(?:\.\d+)*(?:\.\s*[-–—]?|[):–—-])\s+(?=\S)/i,'').replace(/^\d+(?:\.\d+)+\s+(?=\S)/,'');
export async function plan(c,x,docs,dir,fecha,imagen,estado='pendiente',arte=null){
 if(!['firmado','pendiente','error'].includes(estado))throw Error('Estado de firma incorrecto.');
 const obj=[null,null,null],add=b=>obj.push(b)-1,font=fuente(add);
 const imgs=new Map();
 async function foto(src){
  if(imgs.has(src))return imgs.get(src);
  const {w,h,jpeg,b}=await imagen(src);
  if(!w||!h||!b.length)throw Error('Imagen vacía.');
  const id=add(flujo(b,'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /'+(jpeg?'DCTDecode':'FlateDecode')));
  const im={id,w,h};imgs.set(src,im);return im;
 }
 const draw=(im,x,y,w,h)=>'q '+num(w)+' 0 0 '+num(h)+' '+num(x)+' '+num(y)+' cm /I'+im.id+' Do Q\n';
 const drawIzquierda=(im,x,y,w,h)=>'q 0 '+num(h)+' '+num(-w)+' 0 '+num(x+w)+' '+num(y)+' cm /I'+im.id+' Do Q\n';
 let logo='';
 if(c.logo_azul){const im=await foto(c.logo_azul),k=Math.min(62/im.w,40/im.h);logo=draw(im,498,775,im.w*k,im.h*k);}
 const sede=[x.codigo,x.nombre,x.direccion].filter(Boolean).join(' · ');
 const nombre=lineas(c.nombre,410,11),direccion=lineas(sede,410,11);
 const top=774-13*(nombre.length+direccion.length);
 if(top<650)throw Error('Identificación demasiado larga para el encabezado.');
 const historial122=x.conformidad.cambiosPAU||[],rev122=String(historial122.length).padStart(2,'0');
 const cab=txt('Rev. '+rev122,410,804,10,teal)+logo+txt('PLAN DE AUTOPROTECCIÓN',X,804,16,teal)+[...nombre,...direccion].map((s,i)=>txt(s,X,787-i*13,11)).join('')+rect(X,top+8,W,.4,teal);
 const parcial=x.conformidad.parcial||docs.length!==x.plan.elementos.length;
 const cuerpo=[''],indice=[];let y=top;
 const poner=s=>{cuerpo[cuerpo.length-1]+=s;};
 function espacio(h){if(y-h<55){cuerpo.push('');y=top;}}
 function parrafo(t){for(const p of String(t??'').split(/\r?\n/)){
   const ls=lineas(p,W,12);ls.forEach((l,i)=>{espacio(15);y-=15;poner(justificado(l,X,y,12,W,i===ls.length-1));});
  }y-=5;}
 function titulo(t,n){
  const num=n.siguiente?n.siguiente():n.subnivel?n.subnivel():n.pref+(++n.i),s=rotulo(num,t),z=n.pref?13:15;
  const ls=lineas(s,W,z);espacio(ls.length*18+34);y-=6;if((n.nivel||0)<2)indice.push({s,p:cuerpo.length,sub:!!n.nivel});
  ls.forEach((l,i)=>{espacio(18);y-=18;poner(justificado(l,X,y,z,W,i===ls.length-1,teal));});
  y-=5;return {nivel:(n.nivel||0)+1,i:0,pref:num?num+'.':'',subnivel:n.siguiente};
 }
 function tabla(filas,riesgos=false){
  if(!filas?.length)return;
  const cols=Math.max(...filas.map(f=>f.length));if(!cols)return;
  const ws=riesgos?[176,24,24,24,85,157]:Array(cols).fill(W/cols);
  if(cols>24)throw Error('La tabla tiene demasiadas columnas.');
  function fila(row,header=false,color=null){
   const ls=ws.map((w,i)=>lineas(row[i],w-7,10));
   let resto=Math.max(...ls.map(l=>l.length)),i=0;
   while(resto){
    if(y<55+(header?40:19)){cuerpo.push('');y=top;if(riesgos&&!header)fila(filas[0],true);}
    const n=Math.min(resto,Math.floor((y-61)/12)),h=n*12+6;
    let left=X;
    ws.forEach((w,j)=>{
     const bg=header?'.84 .93 .94':j===3&&color?color.bg:'1 1 1';
     poner(rect(left,y-h,w,h,j===3&&color?color.fg:'.66 .78 .8',bg));
     ls[j].slice(i,i+n).forEach((l,k)=>poner(justificado(l,left+3,y-12-12*k,10,w-7,i+k===ls[j].length-1)));
     left+=w;
    });
    y-=h;resto-=n;i+=n;
   }
  }
  filas.forEach((r,i)=>{
   let color;
   if(riesgos&&i)color=r[4]==='Intolerable'?{fg:'.9 0 0',bg:'1 .84 .84'}:r[4]==='Controlable'?{fg:'.9 .7 0',bg:'1 .96 .79'}:{fg:'0 .65 .3',bg:'.85 .97 .89'};
   fila(r,i===0,color);
  });y-=8;
 }
 async function bloques(d,n){
  for(const b of d.children||[]){
   if(['capitulo','apartado'].includes(b.tipo)){const t=limpiar(b.titulo);await bloques(b,t?titulo(t,n):n);}
   else if(b.tipo==='texto')parrafo(b.texto);
   else if(b.tipo==='tabla')tabla(b.filas);
   else if(b.tipo==='imagen'){
    const im=await foto(b.imagen),k=Math.min((b.esProceso||b.tipoImagen==='proceso'?W:W/2)/im.w,(top-90)/im.h);
    const w=im.w*k,h=im.h*k;espacio(h+24);y-=h;poner(draw(im,X+(W-w)/2,y,w,h));y-=5;
   }else throw Error('Bloque no compatible. Revisa el contenido.');
   if(b.pie&&['tabla','imagen'].includes(b.tipo))parrafo(b.pie);
  }
 }
 
 for(const d of ordenar(docs)){
  const raiz={pref:'',i:0,siguiente:numerador(d)};
  if(d.formularioPAU==='2-planos'){
   const cap=(d.children||[]).find(b=>b.tipo==='capitulo'),img=(cap?.children||[]).find(b=>b.tipo==='imagen'&&b.tipoImagen==='plano-anexo');
   if(img){
    if(cuerpo[cuerpo.length-1])cuerpo.push('');
    y=top;titulo(limpiar(cap.titulo||d.titulo),raiz);
    const im=await foto(img.imagen),alto=y-60,anchoDisponible=W;
    const k=Math.min(anchoDisponible/im.h,alto/im.w),w=im.h*k,h=im.w*k;
    y-=h;poner(drawIzquierda(im,X+(W-w)/2,y,w,h));y=55;
    continue;
   }
  }
  await bloques(d,raiz);
  for(const e of resultados(d).filter(e=>e.sistema==='Autoprotección')){
   titulo('Evaluación de riesgos',raiz);
   tabla([['Riesgo y descripción','Ig','Ip','Ir','Clasificación','Medidas'],...e.filas.map(f=>{
    const v=evaluar(f.ig,f.ip);return [[f.nombre,f.descripcion].filter(Boolean).join(' - '),f.ig,f.ip,v.ir,v.nivel,f.medidas||'-'];
   })],true);
   parrafo('Ir = Ig × Ip. 1-5 No significativo · 6-11 Controlable · 12-25 Intolerable. Con Ig = 5 siempre es intolerable.');
  }
 }
 if(!cuerpo.some(Boolean))throw Error('No hay contenido que firmar.');
 let portada='',pos=top;
 function aviso(s,color,bg){
  const ls=lineas(s,W-18,10),h=ls.length*12+14;
  portada+=rect(X,pos-h,W,h,color,bg)+ls.map((l,i)=>justificado(l,X+9,pos-16-12*i,10,W-18,i===ls.length-1,color)).join('');pos-=h+8;
 }
 if(parcial)aviso('EXTRACTO PARCIAL DEL PLAN DE AUTOPROTECCIÓN. Recoge solo parte del contenido de esta instalación y no sustituye al plan completo.',red,'1 .95 .95');
 aviso('COPIA NO CONTROLADA. Este documento corresponde a la revisión indicada. Una copia descargada no se actualiza al cambiar los datos. Esta indicación no implica que sea un borrador ni que carezca de validez. Consulta en RitaQ la versión vigente.',ini,'.95 .98 1');
 aviso('Versión preparada el '+fecha.slice(0,10).split('-').reverse().join('/')+' · Revisión '+rev122+' · '+(estado==='firmado'?'La firma se comprueba en el lector de PDF.':estado==='pendiente'?'Documento pendiente de firma electrónica.':'No se ha podido completar la firma electrónica.'),teal,'.94 .98 .98');
 function lateral(cargo,persona,y){
  portada+=rect(21,y,34,302,red)+txt(cargo,34,y+8,9,red,true)+txt(persona,47,y+8,Math.min(10,Math.floor(2840/Math.max(1,ancho(persona,10)))),red,true);
 }
 const esALS=x.conformidad.certificado==='1a71cf1e129ea94b425ef47c0e4e92c9dfb736d9a7248c060c820bf604848a9b' && String(x.conformidad.tecnico).trim().toUpperCase()==='ALS';
 const tecnico=esALS?'Ángel Miguel de Llaguno Sahuquillo':x.conformidad.tecnico;
 {
  const textoLicencia='Este documento es propiedad de '+c.nombre+'.\nElaborado por '+tecnico+'.\nSe permite y recomienda su reproducción y difusión, siempre que se cite la fuente, se respeten los contenidos originales y no se utilice con fines comerciales.\nLicencia Creative Commons Atribución / Reconocimiento - No Comercial - Sin Derivados 4.0 Internacional (CC BY-NC-ND 4.0).\nhttps://creativecommons.org/licenses/by-nc-nd/4.0/';
  const filasLicencia=textoLicencia.split('\n').flatMap(p=>{const ls=lineas(p,W-18,10);return ls.map((l,i)=>({l,ultimo:i===ls.length-1}));});
  const altoLicencia=filasLicencia.length*12+22;
  portada+=rect(X,pos-altoLicencia,W,altoLicencia,teal,'.92 .9536 .956')+filasLicencia.map(({l,ultimo},i)=>justificado(l,X+9,pos-16-12*i,10,W-18,ultimo,teal)).join('');
  const iconoLicencia=await foto('data:image/jpeg;base64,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'),anchoIcono=48,altoIcono=anchoIcono*iconoLicencia.h/iconoLicencia.w;
  portada+=draw(iconoLicencia,X+W-anchoIcono-9,pos-altoLicencia+5,anchoIcono,altoIcono);
  pos-=altoLicencia+8;
 }
 if(estado==='firmado'&&esALS){
  const momento=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(fecha));
  const parte=k=>momento.find(p=>p.type===k).value;
  const hora=parte('day')+'/'+parte('month')+'/'+parte('year')+' · '+parte('hour')+':'+parte('minute')+' h';
  const alto=arte?250:410,base=816-alto;
  const sello=(s,x,z)=>{z=Math.min(z,(alto-20)*10/ancho(s,10));return txt(s,x,base+(alto-ancho(s,z))/2,z,red,true)};
  portada+=rect(21,base,34,alto,red)
   +sello('FIRMADO ELECTRÓNICAMENTE · '+tecnico,34,10.5)
   +sello('Técnico de Prevención · '+hora+' · Certificado emitido por la FNMT',47,10);
  if(arte){
   const codigo=await foto(arte.codigo),firma=await foto(arte.firma);
   const cw=43,ch=307,cy=base-80-ch;
   const fw=Math.min(58,72*firma.w/firma.h),fh=fw*firma.h/firma.w;
   portada+=draw(codigo,38-cw/2,cy,cw,ch)+draw(firma,38-fw/2,base-73,fw,fh);
  }
 }else{
  lateral(({firmado:'FIRMADO ELECTRÓNICAMENTE',pendiente:'PENDIENTE DE FIRMA',error:'ERROR DE FIRMA'})[estado]+' · TÉCNICO DE PREVENCIÓN',tecnico,514);
 }
 
 const portadas=[portada],negro122='0 0 0',oscuro122='0 .33 .35';
 const add122=v=>{portadas[portadas.length-1]+=v;};
 const salto122=()=>{portadas.push('');pos=top;};
 const negrita122=(s,left,y,z)=>'q '+oscuro122+' RG .31 w '+txt(s,left,y,z,oscuro122).replace('BT ','BT 2 Tr ').replace(' ET',' 0 Tr ET')+' Q\n';
 function caja122(h){
  add122(rect(X,pos-h,W,h,negro122));
  for(const a of [X+62,X+W-85])add122('q 0 0 0 RG .6 w '+a+' '+num(pos)+' m '+a+' '+num(pos-h)+' l S Q\n');
 }
 function cierre122(){
  caja122(17);add122(negrita122('VERSIÓN',X+8,pos-12,9)+negrita122('MODIFICACIÓN',X+70,pos-12,9)+negrita122('FECHA',X+W-77,pos-12,9));pos-=17;
  const t='CONTROL DE CAMBIOS';add122(rect(X,pos-20,W,20,negro122)+negrita122(t,X+(W-ancho(t,10.5))/2,pos-14,10.5));pos-=20;
 }
 const filas122=[{fecha:x.conformidad.inicioPAU||x.conformidad.fecha,motivo:'Actualización al Acuerdo del Consejo de Ministros de 6 de octubre de 2026, por el que se aprueba la Directriz Básica de Planificación de Protección Civil de autoprotección, publicado mediante la Orden INT/1068/2026, de 7 de octubre.'},...historial122];
 for(let k=filas122.length-1;k>=0;k--){
  const f=filas122[k],ls=lineas(f.motivo,W-163,9),h=ls.length*10.5+4;
  if(pos-h<94){if(k<filas122.length-1)cierre122();salto122();}
  caja122(h);add122(txt(String(k).padStart(2,'0'),X+8,pos-10,9,negro122)+txt(String(f.fecha||'').slice(0,10).split('-').reverse().join('/'),X+W-77,pos-10,9,negro122));
  ls.forEach((v,i)=>add122(txt(v,X+70,pos-10-10.5*i,9,negro122)));pos-=h;
 }
 cierre122();if(pos<113)salto122();add122(txt('Índice',X,pos-22,16,teal));pos-=34;
 if(!indice.length)indice.push({s:'Contenido seleccionado',p:1});
 const filas=[];
 for(const {s,p,sub} of indice){
  const margen122=sub?12:0;
  const ls=lineas(s,W-32-margen122,10);
  ls.forEach((l,i)=>{
   if(pos<69){portadas.push(txt('Índice',X,top-16,15,teal));pos=top-29;}
   pos-=11;filas.push({hoja:portadas.length-1,l,pos,margen122,p:i===ls.length-1?p:0});
  });
 }
 for(const r of filas){
  const {hoja,l,pos,p,margen122}=r;
  if(!p&&l.includes(' ')){
   const a=l.split(' '),extra=(W-32-margen122-ancho(l,10))/(a.length-1);let left=X+margen122;
   for(const w of a){portadas[hoja]+=txt(w,left,pos,10);left+=ancho(w+' ',10)+extra;}
  }else{
   portadas[hoja]+=txt(l,X+margen122,pos,10,margen122?ini:teal);
   if(p){const label=String(p+portadas.length);portadas[hoja]+=txt(label,X+W-ancho(label,10),pos,10);
    portadas[hoja]+='q .55 .7 .73 RG .3 w [1 2] 0 d '+num(X+margen122+ancho(l,10)+4)+' '+pos+' m 533 '+pos+' l S Q\n';}
  }
 }
 const paginas=[...portadas,...cuerpo],ids=[];
 const recursos='<< /Font << /F '+ref(font)+' >> /XObject << '+[...imgs.values()].map(im=>'/I'+im.id+' '+ref(im.id)).join(' ')+' >> >>';
 paginas.forEach((s,i)=>{
  const pag='Página '+(i+1)+' de '+paginas.length,marca='powered by RitaQ.es';
  const pie=txt(pag,X+W-ancho(pag,10),33,10)+txt(marca,X+W-ancho(marca,9),20,9,teal);
  const contenido=add(flujo(enc(cab+s+pie)));
  ids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources '+recursos+' /Contents '+ref(contenido)+' >>'));
 });
 obj[1]='<< /Type /Catalog /Pages 2 0 R >>';
 obj[2]='<< /Type /Pages /Count '+ids.length+' /Kids ['+ids.map(ref).join(' ')+'] >>';
 const partes=[enc('%PDF-1.7\n%âãÏÓ\n')],offsets=[];let total=partes[0].length;
 for(let i=1;i<obj.length;i++){
  offsets.push(total);const b=unir(i+' 0 obj\n',obj[i],'\nendobj\n');partes.push(b);total+=b.length;
 }
 partes.push(enc('xref\n0 '+obj.length+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+obj.length+' /Root 1 0 R >>\nstartxref\n'+total+'\n%%EOF\n'));
 return unir(...partes);
}
