export const nuevo=()=>({id:crypto.randomUUID(),titulo:'',capitulos:[],bloques:[]});
export const seccion=()=>({numero:'',titulo:'',bloques:[],apartados:[]});
export async function grabar(doc){
 const token=await window.obtenerDropboxAccessToken();
 const path='/00_RITAQ/00_MAESTROS/ID_'+doc.id+'.json';
 const r=await fetch('https://content.dropboxapi.com/2/files/upload',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/octet-stream','Dropbox-API-Arg':JSON.stringify({path,mode:'add',autorename:false,strict_conflict:true})},body:JSON.stringify(doc)});
 if(!r.ok)throw Error('Dropbox: '+r.status+' '+await r.text());
 const meta=await r.json();if(!meta.id)throw Error('Dropbox no confirmó el guardado');return meta;
}
