import React, { createContext, useState, useMemo } from "react";
import { getMermasIdBot, updateMerma, createMerma, registraMerma } from "@/servicios/api/mermas";

export const MermaContext = createContext();

export const MermaProvider = (props) => {
  let state = { data: "Prueba del contexto MermaContext" };
  const [listaMerma, setListaMermaBot] = useState(new Map());
  const [totalMerma, setTotalMermaBot] = useState(0);
  const [paginaActualMerm, setPaginaActualMerm] = useState(1);
  const [currentMerm, SetCurrentMerm] = useState(state);
  const [mermas, setMermas] = useState(new Map());

  const updCurrentMerm = async (objMerma) => {
    let tmp_Merma = { ...objMerma };
    SetCurrentMerm(tmp_Merma);
  };

  const updListaMerm = (lista) => {
    setListaMermaBot(lista);
  };
  const ListaMerma = (lista) => {
    setMermas(lista);
  };
  const getlistaMerma = async (
    token,
    idbot = 0,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    filterType = "",
    minPrice = "",
    maxPrice = "",
  ) => {
    // try {
    //     if (!token && !Number(idbot)) return;
    //     const resultado = await getMermasIdBot({ token, idbot, page, pageSize, searchTerm, filterType, minPrice, maxPrice });
    //     if (Array.isArray(resultado?.items)) {
    //         const mermaMap = new Map();
    //         let { items, totalItems } = resultado;
    //         [...listaMerma, ...items].forEach(merma => { mermaMap.set(merma.id_merma, merma); });
    //         updListaMerm(mermaMap);
    //         setTotalMermaBot(Number(totalItems))
    //         setPaginaActualMerm(page)
    //     }
    // } catch (error) {
    //     console.error("Error fetching Merma", error);
    //     throw error;
    // }
    return listaMerma;
  };

  //desde aquí se ocupa
  const saveMerm = (token, body) => {
    createMerma(token, body).then((resultado) => {
      updCurrentMerm(resultado);
    });
  };

  const saveMerma = (token, values) => {
    let body = {
      mermabot: { ...values },
    };
    console.log("saveMerma");
    return registraMerma(token, body).then((resultado) => {
      updCurrentMerm(resultado);
      return resultado;
    });
  };

  const actMerma = (token, id_merma, merma) => {
    let body = { updmerma: { ...merma } };
    updateMerma(token, id_merma, body).then((resultado) => {
      setListaMermaBot((prev) => new Map(prev).set(id_merma, resultado));
    });
  };

  const value = useMemo(() => {
    return {
      currentMerm,
      listaMerma,
      totalMerma,
      paginaActualMerm,
      mermas,
      updCurrentMerm,
      createMerma,
      saveMerma,
      getlistaMerma,
      updListaMerm,
      saveMerm,
      actMerma,
    };
  }, [currentMerm, listaMerma, totalMerma, paginaActualMerm, mermas]);

  return <MermaContext.Provider value={value} {...props} />;
};

export const useMerma = () => {
  const context = React.useContext(MermaContext);
  if (!context) {
    throw new Error("useMerma debe estar dentro del proveedor MermaContext");
  }
  return context;
};
