export const nuevo=family=>({id:crypto.randomUUID(),family,codigo:'',titulo:'',revision:'0',fecha:new Date().toISOString().slice(0,10),responsable:'',observaciones:'',children:[]});
export const nodo=(tipo)=>({id:crypto.randomUUID(),tipo,numero:'',titulo:'',children:[],texto:'',filas:[],imagen:'',pie:''});
