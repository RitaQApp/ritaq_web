export const version='conformidad-65.1';
export const bin=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
export function base64(u){
 let s='';for(let i=0;i<u.length;i+=16384)s+=String.fromCharCode(...u.subarray(i,i+16384));return btoa(s);
}
export const hex=u=>Array.from(u,n=>n.toString(16).padStart(2,'0')).join('');
export const hash=async b=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',b)));
export const huella=x=>hash(new TextEncoder().encode(JSON.stringify(x)));
