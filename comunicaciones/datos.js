import {leer,guardar,claveConsultora} from '../profesionales/datos.js?v=16';
export const plazos={sistema:30,agenda:30,manual:90,solicitud:90};
export const ruta=(co,c)=>'08_COMUNICACIONES_'+claveConsultora(co.id)+'_'+claveConsultora(String(c.codigo))+'.json';
export async function cargar(co,c){try{const r=await leer(ruta(co,c));if(!Array.isArray(r.datos.mensajes)||!r.rev)throw Error('Registro de comunicaciones inválido');return r;}catch(e){if(!e.ausente)throw e;return {datos:{mensajes:[],plazos:{...plazos}}};}}
export async function cambiar(co,c,fn){const {datos,rev}=await cargar(co,c);fn(datos);await guardar(ruta(co,c),datos,rev);return datos;}
export async function emitir(co,c,m){return cambiar(co,c,d=>{d.mensajes.push({...m,id:crypto.randomUUID(),fecha:new Date().toISOString(),lecturas:{}});});}
