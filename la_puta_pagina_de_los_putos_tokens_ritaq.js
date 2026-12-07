"use strict";
(function () {
const DROPBOX_APP_KEY = "ebh9hfdkjyl2cds";
const DROPBOX_APP_SECRET = "843l5cyx8wmt0uf";
const DROPBOX_REFRESH_TOKEN = ""use strict";
(function () {
const DROPBOX_APP_KEY = "ebh9hfdkjyl2cds";
const DROPBOX_APP_SECRET = "843l5cyx8wmt0uf";
const DROPBOX_REFRESH_TOKEN = "PDtp4-IRAdgAAAAAAAAAARTNh6s4FIrfHIBUoXkwvcxqBNEN9CAA5gb3bafmLfmr";
let DROPBOX_ACCESS_TOKEN = "";
let DROPBOX_ACCESS_TOKEN_EXPIRA = 0;
async function obtenerDropboxAccessToken() {
  if (DROPBOX_APP_SECRET.startsWith("INTRODUCIR_") || DROPBOX_REFRESH_TOKEN.startsWith("INTRODUCIR_")) {
    throw new Error("Credenciales pendientes de configurar");
  }
  const ahora = Date.now();
  if (DROPBOX_ACCESS_TOKEN && ahora < DROPBOX_ACCESS_TOKEN_EXPIRA - 60000) {
    return DROPBOX_ACCESS_TOKEN;
  }
  const cuerpo = new URLSearchParams();
  cuerpo.append("grant_type", "refresh_token");
  cuerpo.append("refresh_token", DROPBOX_REFRESH_TOKEN);
  cuerpo.append("client_id", DROPBOX_APP_KEY);
  cuerpo.append("client_secret", DROPBOX_APP_SECRET);
  const respuesta = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: cuerpo.toString()
  });
  if (!respuesta.ok) {
    let detalle = "";
    try { detalle = await respuesta.text(); } catch (e) {}
    throw new Error("No se ha podido obtener autorización de Dropbox" + (detalle ? ": " + detalle : ""));
  }
  const datos = await respuesta.json();
  DROPBOX_ACCESS_TOKEN = datos.access_token;
  DROPBOX_ACCESS_TOKEN_EXPIRA = Date.now() + ((datos.expires_in || 14400) * 1000);
  return DROPBOX_ACCESS_TOKEN;
}
window.RitaDropboxTokens = { obtenerAccessToken: obtenerDropboxAccessToken };
window.obtenerDropboxAccessToken = obtenerDropboxAccessToken;
})();";
let DROPBOX_ACCESS_TOKEN = "";
let DROPBOX_ACCESS_TOKEN_EXPIRA = 0;
async function obtenerDropboxAccessToken() {
  if (DROPBOX_APP_SECRET.startsWith("INTRODUCIR_") || DROPBOX_REFRESH_TOKEN.startsWith("INTRODUCIR_")) {
    throw new Error("Credenciales pendientes de configurar");
  }
  const ahora = Date.now();
  if (DROPBOX_ACCESS_TOKEN && ahora < DROPBOX_ACCESS_TOKEN_EXPIRA - 60000) {
    return DROPBOX_ACCESS_TOKEN;
  }
  const cuerpo = new URLSearchParams();
  cuerpo.append("grant_type", "refresh_token");
  cuerpo.append("refresh_token", DROPBOX_REFRESH_TOKEN);
  cuerpo.append("client_id", DROPBOX_APP_KEY);
  cuerpo.append("client_secret", DROPBOX_APP_SECRET);
  const respuesta = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: cuerpo.toString()
  });
  if (!respuesta.ok) {
    let detalle = "";
    try { detalle = await respuesta.text(); } catch (e) {}
    throw new Error("No se ha podido obtener autorización de Dropbox" + (detalle ? ": " + detalle : ""));
  }
  const datos = await respuesta.json();
  DROPBOX_ACCESS_TOKEN = datos.access_token;
  DROPBOX_ACCESS_TOKEN_EXPIRA = Date.now() + ((datos.expires_in || 14400) * 1000);
  return DROPBOX_ACCESS_TOKEN;
}
window.RitaDropboxTokens = { obtenerAccessToken: obtenerDropboxAccessToken };
window.obtenerDropboxAccessToken = obtenerDropboxAccessToken;
})();
