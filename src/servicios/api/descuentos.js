import axios from "./apiClient";
const baseAPI = "/descuento"; // "{VITE_APP_API_URL}/descuento";

// URL Endpoints
const RUTAS = {
  descuento: "/descuento",
  descuentos: "/descuentos",
};

// REgistrar un nuevo descuento
const createDiscount = async (token, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.descuento}`;

    // Mandar los datos a la url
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

const getDescuentosPaginados = async ({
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
    let url = `${baseAPI}${RUTAS.descuentos}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}`;

    // Mandar los datos a la url
    const { data } = await axios.get(url, token);
    const { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { descuentos: [], totalPages: 0 };
    }
    console.log(err);
    return { descuentos: [], totalPages: 0 };
  }
};

const updateDiscount = async (token, id_descuento, body) => {
  try {
    // Construcción de URL
    let url = `${baseAPI}${RUTAS.descuento}/${id_descuento}`;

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

export { createDiscount, updateDiscount, getDescuentosPaginados };
