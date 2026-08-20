import axios from "./apiClient";
const baseAPI = "/adminbot"; // "{VITE_APP_API_URL}/adminbot";

const RUTAS = {
  params: "/configbot/params/:phone",
  updParam: "/configbot/params/:id",
  updParamDetail: "/configbot/params/detail/:id",
  resetBot: "/configbot/update",
  changePass: "/configbot/change-pass",
  actualizar: "/configbot/params/datos/:idbot",
};

const getConfiguraByPhone = async (token, phone) => {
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

const resetBotInstance = async (token, body) => {
  try {
    let url = `${baseAPI}${RUTAS.resetBot}`;
    // url = url.replace(':phone', phone);
    const { data } = await axios.put(url, { config: body }, token);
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

const changePassBotReq = async (token, password) => {
  try {
    let url = `${baseAPI}${RUTAS.changePass}`;
    // url = url.replace(':phone', phone);
    const { data } = await axios.put(url, { password }, token);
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

const getImageQrBot = async (url, token) => {
  try {
    return await axios
      .get(url, {
        ...token,
        responseType: "blob",
      })
      .then((response) => URL.createObjectURL(response.data));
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
const sendAlert = async (url) => {
  try {
    const { status, data } = await axios.request(url);
    return { status, data };
  } catch (err) {
    console.log("Error Response: " + err);
    return null;
  }
};

// actualizar configura_bot
const update = async ({ token, idbot, configbot }) => {
  try {
    let url = `${baseAPI}${RUTAS.actualizar}`;
    url = url.replace(":idbot", idbot);
    const { data } = await axios.put(url, configbot, token);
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
export {
  getConfiguraByPhone,
  getImageQrBot,
  resetBotInstance,
  update,
  changePassBotReq,
  sendAlert,
};
