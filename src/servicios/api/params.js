import axios from "./apiClient";
const baseAPI = "/adminbot/configbot/params"; // "{VITE_APP_API_URL}/adminbot";

const RUTAS = {
  params: "/:phone",
  updParam: "/:id",
  updParamDetail: "/detail/:id",
  updateParameterActive: "/status/:status/:nameFlow",
};

const getParamsByPhone = async (token, phone) => {
  try {
    let url = `${baseAPI}${RUTAS.params}`;
    url = url.replace(":phone", phone);
    const { data } = await axios.get(url, token);
    let { resultado } = data;
    return resultado[0];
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

const updateParam = async (token, body) => {
  try {
    // console.log("updateParam", body)
    let url = `${baseAPI}${RUTAS.updParam}`;
    url = url.replace(":id", body.idparam);
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado[0];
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

const updateParamDetail = async (token, body) => {
  try {
    // console.log("updateParamDetail", body)
    let url = `${baseAPI}${RUTAS.updParamDetail}`;
    url = url.replace(":id", body.idparamdet);
    const { data } = await axios.put(url, body, token);
    let { resultado } = data;
    return resultado[0];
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

const updateParamStatus = async (token, body) => {
  try {
    // console.log("updateParamStatus", body)
    let url = `${baseAPI}${RUTAS.updateParameterActive}`;
    url = url.replace(":status", body.status);
    url = url.replace(":nameFlow", body.name_flow);
    const { data } = await axios.put(url, {}, token);
    let { resultado } = data;
    return resultado[0];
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

export { getParamsByPhone, updateParam, updateParamDetail, updateParamStatus };
