import axios from "./apiClient";
const baseAPI = "/agenda/persona"; // "{VITE_APP_API_URL}/agenda/direccion";

// URL Endpoints
const RUTAS = {
  insertar: "/nueva",
  obtener: "/:phone",
  editar: "/editar",
};

// Registrar una nueva persona
const createPersona = async (token, body) => {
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

//consultar una persona por telefono
const getPersona = async ({ token, phone }) => {
  try {
    let url = `${baseAPI}${RUTAS.obtener}`.replace(":phone", phone);
    const { data } = await axios.get(url, token);
    return data.resultado;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.log(status, data);
      return [false];
    }
    console.log(err);
    return [false];
  }
};

const updatePersona = async ({ token, persona }) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.editar}`;
    const { data } = await axios.put(url, persona, token);
    // console.log("Respuesta de la API para actualizar:", data); // Log de la respuesta
    return data.resultado;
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

export { createPersona, getPersona, updatePersona };
