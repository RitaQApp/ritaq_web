"use strict";

/* ============================================================
   la_puta_pagina_de_los_putos_tokens_ritaq.js
   RitaQ · Soporte común de autenticación Dropbox

   ESTE ARCHIVO NO CONTIENE LÓGICA DE NEGOCIO.
   Su única función es obtener y mantener en caché el access token
   de Dropbox para que cualquier módulo RitaQ pueda utilizarlo.
   ============================================================ */

(function () {

const DROPBOX_APP_KEY = "ebh9hfdkjyl2cds";
const DROPBOX_APP_SECRET = "INTRODUCIR_SECRETO";
const DROPBOX_REFRESH_TOKEN = "INTRODUCIR_REFRESH_TOKEN";

let DROPBOX_ACCESS_TOKEN = "";
let DROPBOX_ACCESS_TOKEN_EXPIRA = 0;

async function obtenerDropboxAccessToken() {
  if (DROPBOX_APP_SECRET.startsWith("INTRODUCIR_") || DROPBOX_REFRESH_TOKEN.startsWith("INTRODUCIR_")) throw new Error("Credenciales pendientes de configurar");
  const ahora = Date.now();

  if (
    DROPBOX_ACCESS_TOKEN &&
    ahora < DROPBOX_ACCESS_TOKEN_EXPIRA - 60000
  ) {
    return DROPBOX_ACCESS_TOKEN;
  }

  const cuerpo = new URLSearchParams();
  cuerpo.append("grant_type", "refresh_token");
  cuerpo.append("refresh_token", DROPBOX_REFRESH_TOKEN);
  cuerpo.append("client_id", DROPBOX_APP_KEY);
  cuerpo.append("client_secret", DROPBOX_APP_SECRET);

  const respuesta = await fetch(
    "https://api.dropboxapi.com/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: cuerpo.toString()
    }
  );

  if (!respuesta.ok) {
    let detalle = "";
    try {
      detalle = await respuesta.text();
    } catch (e) {}

    throw new Error(
      "No se ha podido obtener autorización de Dropbox" +
      (detalle ? ": " + detalle : "")
    );
  }

  const datos = await respuesta.json();

  DROPBOX_ACCESS_TOKEN = datos.access_token;
  DROPBOX_ACCESS_TOKEN_EXPIRA =
    Date.now() + ((datos.expires_in || 14400) * 1000);

  return DROPBOX_ACCESS_TOKEN;
}

/* API COMÚN RitaQ */
window.RitaDropboxTokens = {
  obtenerAccessToken: obtenerDropboxAccessToken
};

/* Compatibilidad directa para módulos que llamen a esta función global. */
window.obtenerDropboxAccessToken = obtenerDropboxAccessToken;

})();
