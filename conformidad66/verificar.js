import {hash,hex} from './motor.js';
// Validación limitada a CAdES separado, SHA-256 y RSA PKCS#1. No comprueba confianza ni revocación.
export async function verificar(cms,contenido,alta=false,info={}){
 const exigir=(ok,msg='Formato CAdES no compatible con esta prueba.')=>{if(!ok)throw Error(msg);};
 exigir(cms.length>100&&cms.length<=32768);
 function leer(i,limite){
   const ini=i,tag=cms[i++];let len=cms[i++];
   if(len>=128){const n=len&127;exigir(n>0&&n<=4);len=0;for(let j=0;j<n;j++)len=len*256+cms[i++];}
   const fin=i+len;exigir(fin<=limite);
   return {tag,fin,der:cms.subarray(ini,fin),valor:cms.subarray(i,fin),hijos(){
    const a=[];for(let p=i;p<fin;){const h=leer(p,fin);a.push(h);p=h.fin;}return a;
   }};
 }
 const raiz=leer(0,cms.length);exigir(raiz.fin===cms.length&&raiz.tag===48);
 const [oid,env]=raiz.hijos();exigir(hex(oid.valor)==='2a864886f70d010702');
 const sd=env.hijos()[0].hijos();
 exigir(sd[2].hijos().length===1,'AutoFirma ha devuelto contenido adjunto. Por seguridad no se guardará.');
 const infos=sd.at(-1).hijos();exigir(infos.length===1&&sd[3].tag===160);
 const si=infos[0].hijos(),attrs=si[3];
 exigir(attrs.tag===160&&si[5].tag===4&&hex(si[2].hijos()[0].valor)==='608648016503040201');
 const a=attrs.hijos().map(x=>x.hijos());
 const dig=a.filter(x=>hex(x[0].valor)==='2a864886f70d010904');
 exigir(dig.length===1&&hex(dig[0][1].hijos()[0].valor)===await hash(contenido),'La firma no corresponde a esta revisión.');
 const firmado=new Uint8Array(attrs.der);firmado[0]=49;
 for(const cert of sd[3].hijos()){
   if(cert.tag!==48)continue;
   const t=cert.hijos()[0].hijos(),offset=t[0].tag===160?1:0;
   if(si[1].tag!==48||hex(t[offset].valor)!==hex(si[1].hijos()[1].valor))continue;
   {
     const fechas=t[offset+3].hijos().map(z=>{
       const v=new TextDecoder().decode(z.valor);
       const iso=z.tag===23?(Number(v.slice(0,2))<50?'20':'19')+v:v;
       exigir(/^\d{14}Z$/.test(iso),'Fecha del certificado no reconocida.');
       return Date.UTC(+iso.slice(0,4),+iso.slice(4,6)-1,+iso.slice(6,8),+iso.slice(8,10),+iso.slice(10,12),+iso.slice(12,14));
     });
     info.inicio=fechas[0];info.fin=fechas[1];const sujeto=t[offset+4];const serie=sujeto.hijos().flatMap(z=>z.hijos()).find(z=>hex(z.hijos()[0].valor)==='550405');info.sujeto=await hash(serie?.hijos()[1].valor||sujeto.der);
     if(alta)exigir(Date.now()>=fechas[0]&&Date.now()<=fechas[1],'El certificado no está vigente. No se ha publicado.');
   }
   const pub=t[offset+5];
   if(hex(pub.hijos()[0].hijos()[0].valor)!=='2a864886f70d010101')continue;
   const key=await crypto.subtle.importKey('spki',pub.der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
   if(await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,si[5].valor,firmado))return hash(cert.der);
 }
 throw Error('Firma no válida o certificado no admitido. Esta prueba admite certificados RSA.');
}
