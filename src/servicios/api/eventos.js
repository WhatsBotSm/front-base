import axios from "./apiClient";
const baseAPI = "/agenda/evento"; // "{VITE_APP_API_URL}/agenda/evento";

// URL Endpoints
const RUTAS = {
  insertar: "/nuevo",
  obtener: "/:idbot",
  editar: "/editar",
  editarEstatus: "/cambiar",
};

// Registrar un nuevo evento
const createEvento = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.insertar}`;
    // Mandar los datos a la URL
    const { data } = await axios.post(url, body, token);
    let { resultado, codigo } = data;
    return { ...resultado, codigo };
  } catch (err) {
    if (err.response) {
      return err.response.data;
    }
    console.log(err);
  }
};

const getEventosPaginados = async ({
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

const updateEventoEstatus = async (token, id_evento, estatus) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.editarEstatus}/${estatus}/${id_evento}`;
    // Mandar los datos al endpoint
    const { data } = await axios.put(url, estatus, token);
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

const updateEvento = async (token, id_evento, body) => {
  try {
    let url = `${baseAPI}${RUTAS.editar}`;
    const { data } = await axios.put(url, body, token);
    return data;
  } catch (err) {
    if (err.response) {
      return err.response.data;
    }
    return {
      codigo: "500",
      mensaje: "Error de conexión",
      resultado: null,
      errores: [err],
    };
  }
};

export { createEvento, getEventosPaginados, updateEvento, updateEventoEstatus };
