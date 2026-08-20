import axios from "./apiClient";
const baseAPI = "/auth"; // "{VITE_APP_API_URL}/auth";
// const baseAPI = "http://localhost:7009/api/service/v1/auth";

const RUTAS = {
  login: "/login",
  verify: "/verify",
  changeP: "/configbot/change-pass",
};

const buildAuthError = (err, fallbackMessage) => {
  const status = err?.response?.status;
  const apiMessage =
    err?.response?.data?.message || err?.response?.data?.mensaje || err?.response?.data?.error;

  if (status === 401 || status === 403) {
    return new Error("El usuario ó contraseña no es válido.");
  }

  if (err?.code === "ECONNABORTED" || !err?.response) {
    return new Error("No fue posible conectar con el servidor. Intenta nuevamente.");
  }

  return new Error(apiMessage || fallbackMessage);
};

// perfil_access_id viaja en el resultado de /auth/login y /auth/verify, ya
// sea como campo plano o dentro de configbot (según la versión del backend).
// Centralizamos la extracción acá para no depender de decodificar el JWT.
const getPerfilAccessId = (resultado) =>
  resultado?.perfil_access_id ?? resultado?.configbot?.perfil_access_id ?? resultado?.configbot?.perfil_acess_id;

const login = async (body) => {
  try {
    const config = {
      headers: {
        "Content-Type": "application/json",
        nombre_aplicativo: "Dashboard-WhatsBotSm",
        identificador_usuario: 0,
      },
    };
    const url = `${baseAPI}${RUTAS.login}`;
    const { data } = await axios.post(url, body, config);
    const { firma, resultado } = data;
    if (!firma) throw "El usuario ó contraseña no es válido.";
    return {
      authState: resultado,
      perfil_access_id: getPerfilAccessId(resultado),
      firma: firma,
    };
  } catch (err) {
    throw buildAuthError(err, "No fue posible iniciar sesión.");
    // if (err.response) {
    //   let { response } = err;
    //   const { status, data } = response;
    //   console.log(status, data);
    //   return [];
    // }
    // console.log(err);
    // return [];
  }
};
const verify = async (body, idbot) => {
  try {
    const config = {
      headers: {
        "Content-Type": "application/json",
        nombre_aplicativo: "Dashboard-WhatsBotSm",
        identificador_usuario: idbot || 0,
      },
    };
    const url = `${baseAPI}${RUTAS.verify}`;
    const { data } = await axios.post(url, body, config);
    const { firma, resultado } = data;
    // if (!firma) throw 'El usuario ó contraseña no es válido.';
    resultado.expiresIn = 60;
    return {
      tokenFbSession: resultado.tokenFbSession,
      token: resultado.token,
      expiresIn: resultado.expiresIn,
      tokenType: "Bearer",
      authState: resultado.configbot,
      perfil_access_id: getPerfilAccessId(resultado),
      firma,
    };
  } catch (err) {
    throw buildAuthError(err, "No fue posible verificar el código.");
    // if (err.response) {
    //   let { response } = err;
    //   const { status, data } = response;
    //   console.log(status, data);
    //   return [];
    // }
    // console.log(err);
    // return [];
  }
};

const changePass = async (body, token) => {
  try {
    let url = `${baseAPI}${RUTAS.changeP}`;
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export { login, changePass, verify };
