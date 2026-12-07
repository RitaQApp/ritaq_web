const RITA={base:"/00_RITAQ/00_MAESTROS/",archivos:{usuarios:"02_ADMINISTRADORES.json"},usuarios:[]};
function normalizar(txt){
return(txt||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
}

function rutaMaestro(nombre){
return RITA.base+RITA.archivos[nombre];
}

async function leerDropbox(path){
const token=await obtenerDropboxAccessToken();

const r=await fetch("https://content.dropboxapi.com/2/files/download",{
method:"POST",
headers:{
Authorization:"Bearer "+token,
"Dropbox-API-Arg":JSON.stringify({path})
}
});

if(!r.ok){
let detalle="";
try{detalle=await r.text()}catch(e){}
throw new Error("Dropbox "+r.status+(detalle?": "+detalle:""));
}

const texto=await r.text();

try{
return JSON.parse(texto);
}catch(e){
throw new Error("El archivo "+path+" no contiene JSON válido.");
}
}

async function buscarUsuario(usuario,password){
 const datos=await leerDropbox(rutaMaestro("usuarios"));
 if(!Array.isArray(datos)) throw new Error("Maestro de administradores no valido");
 return datos.find(u=>u.activo!==false && u.administrador===true && ["als","jgj"].includes(normalizar(u.usuario)) && normalizar(u.usuario)===normalizar(usuario) && u.password===password)||null;
}
function iniciarSesion(u){sessionStorage.setItem("ritaq_gatera",JSON.stringify({usuario:u.usuario,administrador:true,inicio:new Date().toISOString()}));}
function usuarioActivo(){try{return JSON.parse(sessionStorage.getItem("ritaq_gatera"));}catch(e){return null;}}
