import axios from "./apiClient";

const baseAPI = "/proveedor"; // "{VITE_APP_API_URL}/proveedor";
//const baseAPI = "http://localhost:7008/api/proveedor/v1";
const RUTAS = {
  proveedor: "/proveedores",
  consulta: "/proveedores/consulta",
  solicita: "/soliproveedores",
};

// Registro pedido a proveedor
const registrarPedidoAProveedor = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.solicita}`;
    const { data } = await axios.post(url, body, token);
    console.log("body", body);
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

const registraProveedor = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.proveedor}`;
    const { data } = await axios.post(url, body, token);
    console.log("body", body);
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

//Actualiza proveedor  updateProveedor
const updInvall = async (token, id_proveedor, body) => {
  try {
    const url = `${baseAPI}${RUTAS.proveedor}/${id_proveedor}`;
    const { data } = await axios.put(url, body, token);
    const { resultado } = data;
    return resultado;
  } catch (err) {
    if (err.response) {
      let { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return data.resultado || data;
    }
    console.log(err);
    return null;
  }
};

// Sirvira para actualizar pedido
// const updInvall = async (token, id_proveedor, body) => {
//   try {
//     const url = `${baseAPI}${RUTAS.proveedor}/${id_proveedor}`;
//     const { data } = await axios.put(url, body, token);
//     const { resultado } = data;
//     return resultado;
//   } catch (err) {
//     if (err.response) {
//       let { response } = err;
//       const { status, data } = response;
//       console.log(status, data);
//       return data.resultado || data;
//     }
//     console.log(err);
//     return null;
//   }
// };

export { registraProveedor, updInvall, registrarPedidoAProveedor };
