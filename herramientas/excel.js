// Lector local para la plantilla HER-001. Solo se leen los XML de datos.
const max=12*1024*1024;
function comprobar(ok,m='El archivo no es un Excel válido. Utiliza la plantilla .xlsx de HER-001.'){
  if(!ok)throw Error(m);
}
async function abrir(file){
  comprobar(file.size<=max,'El archivo supera 12 MB. Divide los riesgos en varios archivos.');
  const raw=new Uint8Array(await file.arrayBuffer()),d=new DataView(raw.buffer);
  const u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true);
  let end=raw.length-22;
  while(end>=0&&end>=raw.length-65557&&u32(end)!==0x06054b50)end--;
  comprobar(end>=0&&u32(end)===0x06054b50);
  const n=u16(end+10),entries=new Map(),decode=new TextDecoder('utf-8',{fatal:true});
  let pos=u32(end+16);
  comprobar(n<=2048);
  for(let i=0;i<n;i++){
    comprobar(pos+46<=end&&u32(pos)===0x02014b50);
    const len=u16(pos+28),key=decode.decode(raw.subarray(pos+46,pos+46+len));
    comprobar(!entries.has(key));
    entries.set(key,pos);pos+=46+len+u16(pos+30)+u16(pos+32);
  }
  comprobar([...entries.keys()].filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).length===1,
    'Conserva una sola hoja de riesgos por archivo.');
  return async key=>{
    const i=entries.get(key);
    if(i===undefined&&key==='xl/sharedStrings.xml')return null;
    comprobar(i!==undefined && !(u16(i+8)&1));
    const off=u32(i+42),size=u32(i+24),method=u16(i+10);
    comprobar(off+30<=end&&u32(off)===0x04034b50&&size<=max&&[0,8].includes(method));
    const start=off+30+u16(off+26)+u16(off+28),fin=start+u32(i+20);
    comprobar(fin<=end);
    let bytes=raw.subarray(start,fin);
    if(method===8){
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const out=new Uint8Array(size);let offset=0;
      try{
        for(;;){
          const {value,done}=await reader.read();if(done)break;
          comprobar(offset+value.length<=size);out.set(value,offset);offset+=value.length;
        }
      }finally{await reader.cancel();}
      comprobar(offset===size);bytes=out;
    }
    comprobar(bytes.length===size);
    let crc=-1;
    for(const byte of bytes){
      crc^=byte;
      for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    comprobar((~crc>>>0)===u32(i+16),'El archivo está dañado. Vuelve a guardarlo en Excel.');
    const xml=decode.decode(bytes);
    comprobar(!/<!DOCTYPE|<!ENTITY/i.test(xml));
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    comprobar(!nodos(doc,'parsererror').length);
    return doc;
  };
}
const nodos=(el,name)=>Array.from(el.getElementsByTagNameNS('*',name));
const texto=el=>nodos(el,'t').map(t=>t.textContent).join('');
export async function leerExcel(file){
  const read=await abrir(file);
  const shared=await read('xl/sharedStrings.xml');
  const strings=shared?nodos(shared,'si').map(texto):[];
  const hoja=await read('xl/worksheets/sheet1.xml'),datos=[];
  let cabecera=false;
  for(const row of nodos(hoja,'row')){
    const num=Number(row.getAttribute('r'));if(num<7)continue;
    const campos=['','','','',''];
    for(const c of nodos(row,'c')){
      const ref=c.getAttribute('r'),tipo=c.getAttribute('t');
      comprobar(!nodos(c,'f').length,'Celda '+ref+'. Pega el valor en lugar de la fórmula.');
      let v=nodos(c,'v')[0]?.textContent??'';
      if(tipo==='s'&&v!=='')v=strings[Number(v)];
      if(tipo==='inlineStr')v=texto(c);
      comprobar(typeof v==='string'&&!['e','b','d'].includes(tipo),'Revisa la celda '+ref+'.');
      if(!v.trim())continue;
      comprobar(/^[B-F]\d+$/.test(ref),'Celda '+ref+' fuera de la tabla. Usa las columnas B a F.');
      campos[ref.charCodeAt(0)-66]=v.trim();
    }
    if(num===7){
      comprobar(campos.join('|')==='Riesgo|Descripción|Ig|Ip|Medidas','Conserva los cinco encabezados originales en la fila 7.');
      cabecera=true;continue;
    }
    if(!campos.some(Boolean))continue;
    const [nombre,descripcion,g,p,medidas]=campos;
    comprobar(nombre,'Fila '+num+'. Falta el nombre del riesgo.');
    comprobar((!g&&!p)||(/^[1-5]$/.test(g)&&/^[1-5]$/.test(p)),'Fila '+num+'. Rellena Ig e Ip con enteros del 1 al 5 o deja ambos vacíos.');
    datos.push({num,nombre,descripcion,ig:Number(g)||null,ip:Number(p)||null,medidas});
  }
  comprobar(cabecera&&datos.length,'No hay riesgos para importar. Empieza en la celda B8.');
  return datos;
}
