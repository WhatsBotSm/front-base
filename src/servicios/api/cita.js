import moment from "moment-timezone";
import axios from "./apiClient";
const baseAPI = "/agenda"; // "{VITE_APP_API_URL}/paquete";
import { daysEng, mssEng } from "./constantes";
const STATUS = { Pendiente: 1, Confirmado: 2, EnProceso: 3, Completado: 4, Cancelado: 5 };
const RUTAS = {
  range_week: "/evento/semana",
  range_weekStatus: "/evento/semana/:estatus",
  update_status: "/cita/:estatus/:id",
};

const getCitas = async (token) => {
  try {
    let url = `${baseAPI}${RUTAS.range_weekStatus}`;
    url = url.replace(":estatus", STATUS.Confirmado);
    const { data } = await axios.get(url, token);
    let { resultado, rangeQuery } = data;
    rangeQuery = rangeQuery.map((f) => moment(new Date(f)).format("YYYY-MM-DD HH:mm"));
    return { resultado, rangeQuery };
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

const getCitasEnEspera = async (token) => {
  try {
    let url = `${baseAPI}${RUTAS.range_weekStatus}`;
    url = url.replace(":estatus", STATUS.Pendiente);
    const { data } = await axios.get(url, token);
    let { resultado, rangeQuery } = data;
    if (resultado) {
      resultado = resultado
        .map((e) => ({
          ...e,
          starttime: moment(e.starttime).format("dddd,DD-MMMM,HH:mm"),
        }))
        .map((e) => {
          let fecha = e.starttime.split(",");
          fecha[0] = daysEng[fecha[0]];
          fecha[1] = fecha[1].split("-");
          fecha[1][1] = mssEng[fecha[1][1]].slice(0, 3);
          return { ...e, starttime: fecha.flat().join(" ") };
        });
    }

    return { resultado, rangeQuery };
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

const updateStatusCita = async (token, id, status) => {
  try {
    let url = `${baseAPI}${RUTAS.update_status}`;
    url = url.replace(":estatus", status).replace(":id", id);
    const { data } = await axios.put(url, {}, token);
    let { resultado, rangeQuery } = data;
    return { resultado, rangeQuery };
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

export { STATUS, getCitas, getCitasEnEspera, updateStatusCita };
