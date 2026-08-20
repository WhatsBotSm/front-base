import axios from "./apiClient";
const baseAPI = "/admindash";

// URL Endpoints
const RUTAS = {
  insertarAsesor: "/asesor/nuevo",
  actualizar: "/asesor/:id_asesor",
  reasignaAsesor: "/asesor/reasigna_asesor/:id_solicitud_asesor/:id_asesor",
  cierraSolicitud: "/asesor/cierra_sol/:id_solicitud_asesor",
  reasignaSolicitud: "/asesor/reasigna_solicitud/:id_solicitud_asesor",
};

const addAsesor = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.insertarAsesor}`;
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};

const updateAsesor = async (token, id_asesor, body) => {
  try {
    let url = `${baseAPI}${RUTAS.actualizar}`.replace(":id_asesor", id_asesor);
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;

      console.log(status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};

const reasignaAsesor = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.reasignaAsesor}`
      .replace(":id_solicitud_asesor", body?.datos?.id_solicitud_asesor)
      .replace(":id_asesor", body?.datos?.id_asesor);
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};

const cierraSol = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.cierraSolicitud}`.replace(
      ":id_solicitud_asesor",
      body?.datos?.id_solicitud_asesor,
    );
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};

const reasignaSol = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.reasignaSolicitud}`.replace(
      ":id_solicitud_asesor",
      body?.datos?.id_solicitud_asesor,
    );
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};

export { addAsesor, updateAsesor, reasignaAsesor, cierraSol, reasignaSol };
