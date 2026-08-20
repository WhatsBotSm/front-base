import axios from "./apiClient";
const baseAPI = "/agenda/invitado"; // "{VITE_APP_API_URL}/agenda/invitado";

// URL Endpoints
const RUTAS = {
  insertar: "/nuevo",
  insertarBatch: "/nuevo/batch",
  obtener: "/:id_evento",
  editar: "/editar",
  delete: "",
};

// Función para obtener los encabezados de autenticación
const getAuthHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const deleteInvitadoId = async (id_persona, token) => {
  try {
    let url = `${baseAPI}${RUTAS.delete}`;
    const { data } = await axios.delete(url, token);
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

// Registrar un nuevo invitado
const createInvitado = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.insertar}`;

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

const createInvitadoBatch = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.insertarBatch}`;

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

const getInvitadosPaginados = async ({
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
    let url = `${baseAPI}${RUTAS.obtener}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}`;

    // Mandar los datos a la URL
    const { data } = await axios.get(url, token);
    const { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { obtener: [], totalPages: 0 };
    }
    console.log(err);
    return { obtener: [], totalPages: 0 };
  }
};

const updateInvitado = async (token, id_persona, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.editar}`;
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
export { createInvitado, createInvitadoBatch, deleteInvitadoId, getInvitadosPaginados, updateInvitado };
