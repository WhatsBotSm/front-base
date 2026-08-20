import jwtDecode from "jwt-decode";

// Último recurso: si ni el login/verify (src/servicios/api/login.js) ni
// configbot traen perfil_access_id, intentamos leerlo del payload del JWT de
// acceso. No es la fuente confiable (su forma puede cambiar), por eso va al
// final de la cadena de precedencia.
const getPerfilAccessIdFromToken = (token) => {
  if (!token) return undefined;

  try {
    const decoded = jwtDecode(token);
    return decoded?.perfil_access_id;
  } catch {
    return undefined;
  }
};

export const normalizeAppState = (objApp) => {
  if (!objApp) return undefined;

  const { password, firma, configbot, ...restApp } = objApp;

  // Fuente principal: perfil_access_id ya viene resuelto desde login/verify
  // (ver src/servicios/api/login.js) y se propaga en restApp. configbot y el
  // JWT son fallbacks para sesiones restauradas o respuestas más viejas.
  const perfilAccessId =
    restApp.perfil_access_id ??
    configbot?.perfil_access_id ??
    configbot?.perfil_acess_id ??
    getPerfilAccessIdFromToken(restApp.token);

  if (configbot) {
    return { ...restApp, ...configbot, configbot, perfil_access_id: perfilAccessId };
  }

  return { ...restApp, perfil_access_id: perfilAccessId };
};
