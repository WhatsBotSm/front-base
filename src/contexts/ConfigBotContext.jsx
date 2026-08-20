import React, { createContext, useState, useEffect, useMemo } from "react";
import { useAuthUser, useAuthHeader } from "react-auth-kit";
import {
  getConfiguraByPhone,
  getImageQrBot,
  resetBotInstance,
  changePassBotReq,
} from "@/servicios/api/configura_bot";
import { updateParam, updateParamDetail } from "@/servicios/api/params";

export const ConfiguraBotContext = createContext();

export const ConfiguraBotProvider = (props) => {
  let Configura_bot = null;
  const [photoQrBot, setphotoQrBot] = useState({});
  const authHeader = useAuthHeader();
  const auth = useAuthUser();
  const [bot, setBot] = useState(null);
  const [loadedBot, setLoadedBot] = useState(false);
  const [token, setConfig] = useState();
  const [ConfiguraBot, SetConfiguraBot] = useState(Configura_bot);
  const [ParamRequestUpd, SetUpdParamRequest] = useState(null);

  const updConfiguraBot = async (name_flow, objConfiguraBot) => {
    // console.log(objConfiguraBot);
    let tmp_ConfiguraBot = { ...ConfiguraBot };
    tmp_ConfiguraBot[name_flow] = objConfiguraBot;
    SetConfiguraBot(tmp_ConfiguraBot);
  };

  const updPreviewQr = async (preview) => {
    if (preview) {
      setphotoQrBot({ ...photoQrBot, preview });
      setLoadedBot(true);
    }
  };

  const updPhotoQrBot = async (url) => {
    setphotoQrBot({ ...photoQrBot, url });
  };

  const updRequestParam = async (objConfiguraBot) => {
    // console.log(objConfiguraBot);
    SetUpdParamRequest(objConfiguraBot);
  };

  const getHeaders = () => {
    // console.log('getHeaders');
    const tokenAuth = authHeader().replace("Bearer", "");
    const bot = auth();
    setConfig({
      headers: {
        nombre_aplicativo: bot?.namebot || 0,
        identificador_usuario: bot?.idbot || "",
        idsession: tokenAuth,
      },
    });
    setBot(bot);
  };

  const getConfigConfigura = () => {
    getConfiguraByPhone(token, bot?.info?.phoneBot).then((resultado) => {
      SetConfiguraBot(resultado);
    });
  };

  const setResetBotInstance = (phone, version, namebot, action) => {
    const body = { phone, version, namebot, action };
    return resetBotInstance(token, body).then((resultado) => {
      SetConfiguraBot(resultado);
    });
  };

  const changePassBotConfig = (password) => {
    changePassBotReq(token, password).then((resultado) => {
      SetConfiguraBot(resultado);
    });
  };

  const getImageQr = (url) => {
    if (bot) {
      updPhotoQrBot(url);
      getImageQrBot(url, token)
        .then((resultado) => {
          updPreviewQr(resultado);
        })
        .catch((err) => updPreviewQr(""));
    }
  };

  const updateItemParamBot = (req) => {
    // console.log("updateItemParamBot", req)
    if (req?.idparam) {
      updateParam(token, req).then((resultado) => {
        SetConfiguraBot(resultado);
      });
    }
    if (req?.idparamdet) {
      updateParamDetail(token, req).then((resultado) => {
        SetConfiguraBot(resultado);
      });
    }
  };

  useEffect(() => {
    getHeaders();
  }, []);

  const value = useMemo(() => {
    return {
      bot,
      loadedBot,
      photoQrBot,
      ConfiguraBot,
      ParamRequestUpd,
      updConfiguraBot,
      getConfigConfigura,
      updateItemParamBot,
      updRequestParam,
      getImageQr,
      setResetBotInstance,
      changePassBotConfig,
      token,
    };
  }, [bot, token, loadedBot, ConfiguraBot, ParamRequestUpd, photoQrBot]);

  return <ConfiguraBotContext.Provider value={value} {...props} />;
};

export const useConfiguraBot = () => {
  const context = React.useContext(ConfiguraBotContext);
  if (!context) {
    throw new Error("useConfiguraBot debe estar dentro del proveedor ConfiguraBotContext");
  }
  return context;
};
