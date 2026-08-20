import React, { createContext, useState, useEffect, useMemo } from "react";
import { useAuthUser, useAuthHeader } from "react-auth-kit";
import {
  getParamsByPhone,
  updateParam,
  updateParamDetail,
  updateParamStatus,
} from "@/servicios/api/params";
import {
  splitMessage,
  replaceString,
  reorder,
  getKWFlowByCadena,
  getStrKWFlowByObj,
} from "@/utils/paramBot";

export const ParamsBotContext = createContext();

export const ParamsBotProvider = (props) => {
  const authHeader = useAuthHeader();
  const auth = useAuthUser();

  const [bot, setBot] = useState(null);
  const [token, setToken] = useState(null);
  const [ParamsBot, SetParamsBot] = useState(null);

  const [listaParams, setListaParams] = useState([]);
  const [currentParamMessage, setCurrentParamMessage] = useState([]);
  const [ParamRequestUpd, SetUpdParamRequest] = useState(null);

  const [KeyWFlow, setKeyWFlow] = useState("");
  const [OBJ_KW_FLOW_PARAM, setOBJ_KW_FLOW_PARAM] = useState({});
  const [state, setState] = useState({ partParam: [] });
  const [arrPartsStr, setArrPartsStr] = useState([]);
  const [CnfParamRequest, setCnfParamRequest] = useState({
    idparamdet: 0,
    data_param: "",
    order_param: 0,
    idparam: 0,
    cnf_kw_flow: "",
  });

  const getHeaders = () => {
    const tokenAuth = authHeader().replace("Bearer", "");
    const botInfo = auth();

    setToken({
      headers: {
        nombre_aplicativo: botInfo?.namebot || 0,
        identificador_usuario: botInfo?.idbot || "",
        idsession: tokenAuth,
      },
    });

    setBot(botInfo);
  };

  const getConfigParams = () => {
    let listParams = [];
    getParamsByPhone(token, bot?.phone).then((data) => {
      for (let p in data) {
        const flow = data[p];
        // Verificar si el flujo tiene status_param activo
        // if (flow.status_param === "activo") {
        listParams.push({
          item: flow,
          name: flow.descr_param, // Nombre del flujo
          description: flow.descr_name_flow, // Descripción del flujo
          status: flow.status_param,
        });
        // }
      }
      SetParamsBot(data);
      setListaParams(listParams);
    });
  };

  const updateItemParamBot = (req) => {
    if (req?.idparam) updateParam(token, req);
    if (req?.idparamdet) updateParamDetail(token, req);
  };

  const updateParamBotStatus = (req) => {
    if (req?.name_flow) updateParamStatus(token, req);
  };

  const updParamsBot = (name_flow, newObj) => {
    const tmp = { ...ParamsBot };
    tmp[name_flow] = newObj;
    SetParamsBot(tmp);
  };

  const updRequestParam = (obj) => SetUpdParamRequest(obj);
  const updListaParams = (lst) => setListaParams(lst);
  const updCurrentParamMessage = (msg) => setCurrentParamMessage(msg);
  const updKeyWFlow = (obj) => setKeyWFlow(obj);
  const updState = (lst) => setState(lst);
  const updArrPartsStr = (msg) => setArrPartsStr(msg);

  const processMessageForEditor = (messageParam, dt_cnf_kw_flow) => {
    if (!ParamsBot) return [];

    const arrParts = splitMessage(messageParam);
    const dt = dt_cnf_kw_flow.split(".");
    const NameFlow = dt[0];
    const NameActionFlow = dt[1];

    const param = ParamsBot[NameFlow]?.opt?.[0] || ParamsBot[NameFlow]?.msg?.[0];

    let obj_kw_flow_param = "";
    let arr_kw_flow_param_bot = "";

    let items = arrParts.map((part, i) => {
      const isKW = part.includes("%s");
      const isPlaceholder = part === "" && !isKW;
      if (isKW) {
        obj_kw_flow_param = getKWFlowByCadena(param.cnf_kw_flow);
        arr_kw_flow_param_bot = obj_kw_flow_param[NameActionFlow];
      }
      return {
        obj: isKW ? obj_kw_flow_param : null,
        title: isKW ? "Palabra clave" : "Texto del mensaje",
        content: isKW ? replaceString(part, arr_kw_flow_param_bot).replace(/\*/g, "") : part,
        kw: isKW,
        isPlaceholder,
        i,
        NameFlow,
        NameActionFlow,
        dt_cnf_kw_flow: isKW ? arr_kw_flow_param_bot : [],
      };
    });
    setState({
      partParam: items,
    });
    setOBJ_KW_FLOW_PARAM({ ...param, obj_kw_flow_param, NameActionFlow });
    setKeyWFlow(arr_kw_flow_param_bot);
    // console.log("MsgCnf", MsgCnf, MsgCnf.NameActionFlow);
    let arrPartsStrTmp = items.map((e) => e.content);
    setArrPartsStr(arrPartsStrTmp);
    return {
      items,
      param,
      obj_kw_flow_param,
      arr_kw_flow_param_bot,
      NameActionFlow,
    };
  };

  const updateMessagePart = ({
    parts,
    index,
    value,
    itemMessage,
    OBJ_KW_FLOW_PARAM,
    setKeyWFlow,
    updMessage,
    updRequestParam,
    setCnfParamRequest,
  }) => {
    let tmp_partParam = [...parts];
    let tmpReq = {};
    let isKW = tmp_partParam[index].kw;

    if (isKW) {
      let arrValue = value.split(",").map((item) => item); // Sin modificación, preservar exacto

      setKeyWFlow(arrValue);

      let obj_kw_flow = { ...OBJ_KW_FLOW_PARAM.obj_kw_flow_param };
      obj_kw_flow[OBJ_KW_FLOW_PARAM.NameActionFlow] = arrValue;

      const strKWFlow = getStrKWFlowByObj(obj_kw_flow);

      tmpReq = {
        idparam: OBJ_KW_FLOW_PARAM.idparam,
        cnf_kw_flow: strKWFlow,
      };

      // actualizar ParamsBot
      let param = { ...ParamsBot[OBJ_KW_FLOW_PARAM.name_flow] };
      let base = param.opt ? param.opt[0] : param.msg[0];
      base.cnf_kw_flow = strKWFlow;

      let tmpParam = { ...ParamsBot[OBJ_KW_FLOW_PARAM.name_flow] };
      if (tmpParam.opt) tmpParam.opt = [base];
      if (tmpParam.msg) tmpParam.msg = [base];

      updParamsBot(OBJ_KW_FLOW_PARAM.name_flow, tmpParam);

      tmp_partParam[index].content = arrValue.join(",");
    } else {
      tmp_partParam[index].content = value;

      const arrStrTemp = tmp_partParam.map((e) => (e.kw ? "*%s*" : e.content)).join(" ");

      updMessage(arrStrTemp);

      tmpReq = {
        idparamdet: itemMessage.idparamdet,
        data_param: arrStrTemp,
        order_param: itemMessage.order_param,
      };
    }

    updRequestParam(tmpReq);
    setCnfParamRequest(tmpReq);

    return tmp_partParam;
  };

  useEffect(() => {
    getHeaders();
  }, []);

  const value = useMemo(
    () => ({
      bot,
      token,
      ParamsBot,
      updParamsBot,
      listaParams,
      updListaParams,
      currentParamMessage,
      updCurrentParamMessage,
      ParamRequestUpd,
      updRequestParam,
      reorder,
      processMessageForEditor,
      updateMessagePart,
      getConfigParams,
      updateItemParamBot,
      updateParamBotStatus,
      KeyWFlow,
      OBJ_KW_FLOW_PARAM,
      state,
      arrPartsStr,
      CnfParamRequest,
      updKeyWFlow,
      updState,
      updArrPartsStr,
    }),
    [
      ParamsBot,
      token,
      listaParams,
      ParamRequestUpd,
      bot,
      currentParamMessage,
      KeyWFlow,
      OBJ_KW_FLOW_PARAM,
      state,
      arrPartsStr,
      CnfParamRequest,
    ],
  );

  return <ParamsBotContext.Provider value={value} {...props} />;
};

export const useParamsBot = () => {
  const ctx = React.useContext(ParamsBotContext);
  if (!ctx) throw new Error("useParamsBot debe estar dentro del provider");
  return ctx;
};
