import axios from "./apiClient";
const baseAPI = import.meta.env.VITE_APP_API_COLABORADORES || "/colaboradores/v1";
const RUTAS = {
  colaborador: "/colaboradores", // POST y GET  → /colaboradores
  id: "", // GET, PUT, DELETE → /colaboradores/:id
};
// INSERTAR COLABORADOR
const createColaborador = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.colaborador}`;
    const { data } = await axios.post(url, body, token);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.log("createColaborador", status, data);
    } else {
      console.log(err);
    }
    return null;
  }
};

const registraColaboradorBatch = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.colaborador}/batch`;
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.log("Error batch:", status, data);
      return null;
    }
    console.log(err);
    return null;
  }
};
//OBTENER COLABORADORES
const getAllColaborador = async ({ idbot, page = 1, pageSize = 20, searchTerm = "" }) => {
  try {
    let url = `${baseAPI}${RUTAS.colaborador}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}`;

    console.log(" API Colaboradores → GET", url);

    const { data } = await axios.get(url);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      console.log(" Error API Colaboradores", err.response.status, err.response.data);
      return { arrcolaborador: [], totalPages: 0 };
    }
    console.log(err);
    return { arrcolaborador: [], totalPages: 0 };
  }
};
// OBTENER COLABORADOR POR ID
const getColaboradorId = async (id_colaborador, token) => {
  try {
    let url = `${baseAPI}/${id_colaborador}`;
    const { data } = await axios.get(url, token);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.log("getColaboradorId", status, data);
    }
    return null;
  }
};
// ACTUALIZAR COLABORADOR
const updateColaborador = async (token, id_colaborador, body) => {
  try {
    let url = `${baseAPI}${RUTAS.colaborador}/${id_colaborador}`;
    const { data } = await axios.put(url, body, token);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      console.log(err.response.status, err.response.data);
      return null;
    }
    console.log(err);
    return null;
  }
};
// ELIMINAR / DESACTIVAR COLABORADOR
const deleteColaboradorId = async (id_colaborador, token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.delete}/${id_colaborador}`;
    const { data } = await axios.put(url, body, token);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.log("deleteColaboradorId", status, data);
    }
    return null;
  }
};
export {
  createColaborador,
  getAllColaborador,
  getColaboradorId,
  updateColaborador,
  deleteColaboradorId,
  registraColaboradorBatch,
};
