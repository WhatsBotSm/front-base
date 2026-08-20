import axios from "./apiClient";
const baseAPI = "/suscripcion"; // "{VITE_APP_API_URL}/suscripcion";

// URL Endpoints
const RUTAS = {
  suscripcion: "/suscripcion",
  pago: "/pago/suscripcion",
};

// Función para obtener los encabezados de autenticación
const getAuthHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

// Registrar una nueva suscripción
const createsubscription = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.suscripcion}`;

    // Mandar los datos a la URL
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

const getSuscripcionesPaginadas = async ({
  idbot,
  token,
  page,
  pageSize,
  searchTerm,
  startDate,
  endDate,
}) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.suscripcion}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}`;

    // Mandar los datos a la URL
    const { data } = await axios.get(url, getAuthHeaders(token));
    const { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { suscripcion: [], totalPages: 0 };
    }
    console.log(err);
    return { suscripcion: [], totalPages: 0 };
  }
};

const updateSuscripcion = async (token, id_suscripcion, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.suscripcion}/${id_suscripcion}`;

    // Mandar los datos al endpoint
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

const createPagoSusc = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.pago}`;

    // Mandar los datos a la URL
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

const getPagoSuscPaginados = async ({
  idbot,
  token,
  page,
  pageSize,
  searchTerm,
  startDate,
  endDate,
}) => {
  try {
    //Construcción de URL
    let url = `${baseAPI}${RUTAS.pago}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}`;

    // Mandar los datos a la URL
    const { data } = await axios.get(url, getAuthHeaders(token));
    const { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { suscripciones: [], totalPages: 0 };
    }
    console.log(err);
    return { suscripciones: [], totalPages: 0 };
  }
};

const updatePagoSusc = async (token, id_pago_suscr, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.pago}/${id_pago_suscr}`;

    // Mandar los datos al endpoint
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

export {
  createsubscription,
  getSuscripcionesPaginadas,
  updateSuscripcion,
  createPagoSusc,
  getPagoSuscPaginados,
  updatePagoSusc,
};
