import axios from "./apiClient";
const baseAPI = "/producto"; // "{VITE_APP_API_URL}/producto";

const RUTAS = {
  categoria: "/categoria/producto",
  allcategoria: "/categoria/producto/all",
  producto: "/producto",
  listaProdBot: "/producto/all",
  inventario: "/inventario/productos",
  allinventario: "/inventario/producto",
};

const registraCategoria = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}`;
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
const registraCategoriaBatch = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}/batch`;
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

const getCategoriaByIdBot = async ({ token, idbot, page, pageSize, searchTerm, filterType }) => {
  try {
    let url = `${baseAPI}${RUTAS.allcategoria}/${idbot}?page=${page}&pageSize=${pageSize}$searchTerm=${searchTerm}$filterType=${filterType}`;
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

//consulta producto
const getProductsByIdBot = async ({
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

const createProduct = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.producto}`;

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

const createProductBatch = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.producto}/batch`;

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

const updateProduct = async (token, id_producto, body) => {
  try {
    const url = `${baseAPI}${RUTAS.listaProdBot}/${id_producto}`;

    const { data } = await axios.put(url, body, token);
    const { resultado } = data;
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

const updateCat = async (token, id_cat_prod, body) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}/${id_cat_prod}`;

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

const createInvent = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.inventario}`;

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

//consulta inventario
const getInvent = async ({
  token,
  id_inventario,
  page,
  pageSize,
  searchTerm,
  filterType,
  minPrice,
  maxPrice,
}) => {
  try {
    let url = `${baseAPI}${RUTAS.allinventario}/${id_inventario}?page=${page}&pageSize=${pageSize}$searchTerm=${searchTerm}$filterType=${filterType}$minPrice=${minPrice}$maxPrice=${maxPrice}`;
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

const updateInve = async (token, id_inventario, body) => {
  try {
    const url = `${baseAPI}${RUTAS.allinventario}/${id_inventario}`;

    const { data } = await axios.put(url, body, token);
    const { resultado } = data;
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
  registraCategoria,
  registraCategoriaBatch,
  getProductsByIdBot,
  updateProduct,
  createProduct,
  createProductBatch,
  getCategoriaByIdBot,
  updateCat,
  createInvent,
  getInvent,
  updateInve,
};
