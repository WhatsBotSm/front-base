import axios from "./apiClient";
const baseAPI = "/agenda/direccion"; // "{VITE_APP_API_URL}/agenda/direccion";

// URL Endpoints
const RUTAS = {
  insertar: "/nueva",
  obtener: "/:phone",
  editar: "/editar",
};

// Función para obtener los encabezados de autenticación
const getAuthHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

// Registrar una nueva direcciones
const createDireccion = async (token, body) => {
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

const getDireccionesPaginadas = async ({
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

const updateDireccion = async (token, id_direccion, body) => {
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

export { createDireccion, getDireccionesPaginadas, updateDireccion };
