// import moment from 'moment-timezone';
import axios from "./apiClient";
const baseAPI = "/agenda"; // "{VITE_APP_API_URL}/paquete";

const STATUS = { Pendiente: 1, Confirmado: 2, EnProceso: 3, Completado: 4, Cancelado: 5 };
const RUTAS = {
  numero_citas_mes: "/reporte/:estatus",
};

const getNumCitasPorMes = async (token) => {
  try {
    let url = `${baseAPI}${RUTAS.numero_citas_mes}`;
    url = url.replace(":estatus", STATUS.Confirmado);
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return { resultado };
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

export { getNumCitasPorMes };
