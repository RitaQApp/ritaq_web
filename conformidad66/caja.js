import {base64,bin,hash} from './motor.js';
const rsa={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'};
const utf=s=>new TextEncoder().encode(s);
const decode=s=>bin(atob(s));
const azar=n=>crypto.getRandomValues(new Uint8Array(n));
const ruta='/00_RITAQ/66_CULO';
async function api(url,body,args){
 const headers={Authorization:'Bearer '+await window.obtenerDropboxAccessToken(),'Content-Type':args?'application/octet-stream':'application/json'};
 if(args)headers['Dropbox-API-Arg']=JSON.stringify(args);
 return fetch(url,{headers,method:'POST',body:JSON.stringify(body),cache:'no-store'});
}
export async function guardarCaja(id,caja){
 const r=await api('https://api.dropboxapi.com/2/files/create_folder_v2',{path:ruta,autorename:false});
 if(!r.ok&&!(r.status===409&&(await r.json()).error_summary?.startsWith('path/conflict/folder')))throw Error('No se pudo crear 66_CULO en Dropbox.');
 const u=await api('https://content.dropboxapi.com/2/files/upload',caja,{path:ruta+'/'+id+'.json',mode:'add',autorename:false,strict_conflict:true,mute:true});
 if(!u.ok)throw Error('No se pudo guardar la clave cifrada. No se ha activado el cambio.');
}
export async function leerCaja(id){
 if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Referencia incorrecta.');
 const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+await window.obtenerDropboxAccessToken(),'Dropbox-API-Arg':JSON.stringify({path:ruta+'/'+id+'.json'})}});
 if(!r.ok)throw Error('No se encuentra la clave de firma de RitaQ en Dropbox.');
 return r.json();
}
async function derivar(pass,salt,uso){
 const b=utf(pass);
 try{
  const k=await crypto.subtle.importKey('raw',b,'PBKDF2',false,['deriveKey']);
  return await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,[uso]);
 }finally{b.fill(0);}
}
const modo=(iv,id)=>({name:'AES-GCM',iv,additionalData:utf('RitaQ/ALS/Autoproteccion/'+id)});
export async function generar(id,pass){
 if(pass.length<18)throw Error('Escribe una frase de al menos 18 caracteres.');
 const par=await crypto.subtle.generateKey({...rsa,modulusLength:3072,publicExponent:new Uint8Array([1,0,1])},true,['sign','verify']);
 const salt=azar(32),iv=azar(12);
 const k=await derivar(pass,salt,'wrapKey');
 const env=await crypto.subtle.wrapKey('pkcs8',par.privateKey,k,modo(iv,id));
 return {publica:base64(new Uint8Array(await crypto.subtle.exportKey('spki',par.publicKey))),
 caja:{v:1,s:base64(salt),i:base64(iv),c:base64(new Uint8Array(env))}};
}
export async function firmarLocal(id,pass,b){
 const caja=await leerCaja(id);
 try{
  if(caja.v!==1||caja.c.length>16000)throw Error();
  const aes=await derivar(pass,decode(caja.s),'unwrapKey');
  const key=await crypto.subtle.unwrapKey('pkcs8',decode(caja.c),aes,modo(decode(caja.i),id),rsa,false,['sign']);
  return base64(new Uint8Array(await crypto.subtle.sign(rsa,key,b)));
 }catch{throw Error('Frase incorrecta o clave cifrada alterada.');}
}
export async function validarLocal(pub,firma,b){
 const key=await crypto.subtle.importKey('spki',decode(pub),rsa,false,['verify']);
 if(!await crypto.subtle.verify(rsa,key,decode(firma),b))throw Error('Firma de RitaQ incorrecta.');
}
