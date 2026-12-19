// Servicio de firma de RitaQ. Credenciales únicamente en memoria de esta pestaña.
export const servicioFirma="https://script.google.com/macros/s/AKfycbyUXDqJ6LPHl3lzoGbzae8RZNlHIeo3lCMajMtoq4Mvs47GBGWKWYzsG8j66uj6lPST/exec";
let sesion=null;
export function iniciarFirmaSesion(usuario,clave){sesion={usuario:String(usuario),clave:String(clave)}}
export function credFirma(){return sesion&&{...sesion}}
