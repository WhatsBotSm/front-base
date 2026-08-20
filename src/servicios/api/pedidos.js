import axios from "./apiClient";
const baseAPI = "/pedido"; // "{VITE_APP_API_URL}/pedido";
// const baseAPI = "http://localhost:7004/api/pedido/v1";

// Definición de rutas de la API
const RUTAS = {
  // Rutas para operaciones CRUD sobre pedidos
  pedido: "/pedido",
  pedidosdetalles: "/pedido/detalles",
  categoria: "/categoria/pedido",
  detalle: "/detalle/pedido",

  // Ruta no utilizada
  detalleall: "/pedido/all/detalles",
};

// Función para crear un nuevo pedido
const createOrder = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.pedido}`;
    // Realiza una solicitud POST para crear un nuevo pedido
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Función para crear una nueva categoría de pedido
const createProductcategory = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}`;
    // Realiza una solicitud POST para crear una categoría de pedido
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
  }
};

// Función para crear un detalle de pedido
const createDetallePedido = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/${body.datos.id_pedido}`;
    // Realiza una solicitud POST para crear un detalle de pedido
    const { data } = await axios.post(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
  }
};

// Función para consultar todos los pedidos con detalles
const getAllOrders = async ({ token, idbot, page, pageSize, searchTerm, startDate }) => {
  try {
    let url = `${baseAPI}${RUTAS.pedidosdetalles}/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&createdDate=${startDate}`;
    // Realiza una solicitud GET para obtener todos los pedidos con detalles
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { pedidosdetalles: [], totalPages: 0 };
    }
    console.log(err);
    return { pedidosdetalles: [], totalPages: 0 };
  }
};

// Función para consultar todas las categorías de Pedidos
const getAllCategoria = async ({ token, idbot, page, pageSize, searchTerm, prioridad }) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}/all/${idbot}?page=${page}&pageSize=${pageSize}&searchTerm=${searchTerm}&prioridad=${prioridad}`;
    // Realiza una solicitud GET para obtener todas las categorías
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return { categoria: [], totalPages: 0 };
    }
    console.log(err);
    return { categoria: [], totaPages: 0 };
  }
};

// Consulta de detalle de pedido (no utilizada)
const getAllDetallePedido = async (token, idbot) => {
  try {
    let url = `${baseAPI}${RUTAS.detalleall}/${idbot}`;
    // Realiza una solicitud GET para obtener todos los detalles de pedidos
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (error) {
    // Manejo de errores
    if (error.response) {
      let { response } = error;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(error);
    return [];
  }
};

// Función para consultar un pedido por su ID
const getOrderById = async (id_pedido, token) => {
  try {
    let url = `${baseAPI}${RUTAS.pedido}/${id_pedido}`;
    // Realiza una solicitud GET para obtener un pedido específico por ID
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Función para actualizar un pedido
const updateOrder = async (token, id_pedido, body) => {
  try {
    let url = `${baseAPI}${RUTAS.pedido}/${id_pedido}`;
    // Realiza una solicitud PUT para actualizar un pedido existente
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Función para actualizar una categoría de pedido
const updateCategoria = async (token, id_cat_ped, body) => {
  try {
    let url = `${baseAPI}${RUTAS.categoria}/${id_cat_ped}`;
    // Realiza una solicitud PUT para actualizar una categoría de pedido existente
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Función para actualizar un detalle de pedido
const updDetallePedido = async (token, id_pedido, body, ruta) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/${ruta}/${id_pedido}`;
    // Realiza una solicitud PUT para actualizar un detalle de pedido
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Función para cancelar un detalle de pedido
const CancelarDetallePedido = async (token, id_pedido, body) => {
  try {
    let url = `${baseAPI}${RUTAS.detalle}/borrar/${id_pedido}`;
    // Realiza una solicitud PUT para cancelar un detalle de pedido
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado;
  } catch (err) {
    // Manejo de errores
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

// Exportación de las funciones para ser utilizadas en otras partes de la vista
export {
  CancelarDetallePedido,
  createOrder,
  createDetallePedido,
  updateCategoria,
  getAllOrders,
  getAllDetallePedido,
  updDetallePedido,
  getAllCategoria,
  getOrderById,
  updateOrder,
  createProductcategory,
};
