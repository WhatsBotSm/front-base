import axios from "./apiClient";
const baseAPI = "/paquete"; // "{VITE_APP_API_URL}/paquete" "http://localhost:7003/api/paquete/v1";

const RUTAS = {
  paquete: "/paquete/productos",
  detalle: "/detalle/paquete",
  paqueteBot: "/paquete/alldet",
  delete: "/detalle/producto",
};

const deleteDetPackageId = async (id_paquete, token, detalle) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/status/${id_paquete}`;
    //url = url.replace(':id_paquete', id_paquete);
    const { data } = await axios.put(url, detalle, token);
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
const createPackage = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.paquete}`;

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
const createDetPackage = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}`;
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

const getAllPackage = async ({
  token,
  idbot,
  page,
  pageSize,
  searchTerm,
  filterType,
  startDate,
  endDate,
}) => {
  try {
    let url = `${baseAPI}${RUTAS.paqueteBot}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&filterType=${filterType}&startDate=${startDate}&endDate=${endDate}`;
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { arrpaquete: [], totalPages: 0 };
    }
    console.log(err);
    return { arrpaquete: [], totalPages: 0 };
  }
};
const getAllDetPackage = async (token) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}`;
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};

const getPackageId = async (id_paquete, token) => {
  try {
    let url = `${baseAPI}${RUTAS.paquete}/${id_paquete}`;
    //url = url.replace(':id_paquete', id_paquete);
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
const getDetPackageId = async (id_paquete, token) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/${id_paquete}`;
    //url = url.replace(':id_paquete', id_paquete);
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

const updatePackage = async (token, id_paquete, body) => {
  try {
    let url = `${baseAPI}${RUTAS.paquete}/${id_paquete}`;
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
const updateDetPackage = async (token, id_paquete, body) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/${id_paquete}`;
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
  createPackage,
  getAllPackage,
  getPackageId,
  getAllDetPackage,
  updatePackage,
  createDetPackage,
  getDetPackageId,
  updateDetPackage,
  deleteDetPackageId,
};
