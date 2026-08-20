import axios from "./apiClient";
const baseAPI = "/producto"; // "{VITE_APP_API_URL}/producto";

const RUTAS = {
  merma: "/merma/productos/",
  allmerma: "/merma/producto/",
  listaProdBot: "/producto/all",
};

const registraMerma = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.merma}`;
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

//consulta merma
const getMermasIdBot = async ({
  token,
  idbot,
  page,
  pageSize,
  searchTerm,
  filterType,
  minPrice,
  maxPrice,
}) => {
  try {
    let url = `${baseAPI}${RUTAS.listaProdBot}/${idbot}?page=${page}&pageSize=${pageSize}$searchTerm=${searchTerm}$filterType=${filterType}$minPrice=${minPrice}$maxPrice=${maxPrice}`;
    const { data } = await axios.get(url, token);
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

const createMerma = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.merma}`;
    const { data } = await axios.post(url, body, token);
    // console.log("body", body);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log("err", err);
    return null;
  }
};

const updateMerma = async (token, id_merma, body) => {
  try {
    let url = `${baseAPI}${RUTAS.allmerma}${id_merma}`;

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

export { registraMerma, getMermasIdBot, updateMerma, createMerma };
