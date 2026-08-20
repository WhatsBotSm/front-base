import React, { createContext, useState, useMemo } from "react";
import {
  createsubscription,
  updateSuscripcion,
  getSuscripcionesPaginadas,
  createPagoSusc,
  getPagoSuscPaginados,
  updatePagoSusc,
} from "@/servicios/api/suscripciones";

export const SuscripcionesContext = createContext();

export const SuscripcionesProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto SuscripcionesContext" };
  const [listaSuscripciones, setListaSuscripciones] = useState(new Map());
  const [listaPagoSusc, setListaPagoSusc] = useState(new Map());
  const [totalSuscripciones, setTotalSuscripciones] = useState(0);
  const [totalPagosSusc, setTotalPagosSusc] = useState(0);
  const [paginaActualSusc, setPaginaActualSusc] = useState(1);
  const [paginaActualPagoSusc, setPaginaActualPagosSusc] = useState(1);
  const [currentSusc, SetCurrentSusc] = useState(state);
  const [currentPagoSusc, setCurrentPagoSusc] = useState(state);

  // Suscripción Actual
  const updCurrentSusc = async (objSuscripciones) => {
    let tmp_Suscripciones = { ...objSuscripciones };
    SetCurrentSusc(tmp_Suscripciones);
  };

  //Pago actual
  const updCurrentPagoSusc = async (objPagoSusc) => {
    let tmp_PagoSusc = { ...objPagoSusc };
    setCurrentPagoSusc(tmp_PagoSusc);
  };

  // Lista de suscripciones "Local"
  const updListaSusc = (lista) => {
    setListaSuscripciones(lista);
  };

  //Lista de pagos "Local"
  const updListaPagosSusc = (lista) => {
    setListaPagoSusc(lista);
  };

  // Crear una nueva suscripción
  const saveSuscripcion = (token, suscripciones) => {
    let body = {
      suscripcion: { ...suscripciones },
    };
    createsubscription(token, body).then((resultado) => {
      updCurrentSusc(resultado);
    });
  };

  //Crear un nuevo pago
  const savePagoSusc = (token, pagos) => {
    let body = {
      pag_suscr: { ...pagos },
    };
    createPagoSusc(token, body).then((resultado) => {
      updCurrentPagoSusc(resultado);
    });
  };

  // Actualizar una suscripción existente
  const updSuscripcion = (token, id_suscripcion, suscripcion) => {
    let body = { updSuscripcionall: { ...suscripcion } };
    updateSuscripcion(token, id_suscripcion, body).then((resultado) => {
      setListaSuscripciones((prev) => new Map(prev).set(id_suscripcion.toString(), resultado));
    });
  };

  //Actualizar un pago existente
  const updPagoSusc = (token, id_pago_suscr, pago) => {
    let body = { pag_suscr: { ...pago } };
    updatePagoSusc(token, id_pago_suscr, body).then((resultado) => {
      setListaPagoSusc((prev) => new Map(prev).set(id_pago_suscr.toString(), resultado));
    });
  };

  // Obtener suscripciones con paginación y filtros
  const getAllSuscripcionesPaginadas = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    return listaSuscripciones;
  };

  //Obtener pagos con paginacion y filtros
  const getAllPagosPaginados = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    return listaPagoSusc;
  };

  const value = useMemo(() => {
    return {
      currentSusc,
      currentPagoSusc,
      listaSuscripciones,
      listaPagoSusc,
      totalSuscripciones,
      totalPagosSusc,
      setTotalSuscripciones,
      setTotalPagosSusc,
      paginaActualSusc,
      paginaActualPagoSusc,
      updCurrentSusc,
      updCurrentPagoSusc,
      updListaSusc,
      updListaPagosSusc,
      saveSuscripcion,
      savePagoSusc,
      updSuscripcion,
      updPagoSusc,
      getAllSuscripcionesPaginadas,
      getAllPagosPaginados,
    };
  }, [
    currentSusc,
    currentPagoSusc,
    listaSuscripciones,
    listaPagoSusc,
    totalSuscripciones,
    totalPagosSusc,
    paginaActualSusc,
    paginaActualPagoSusc,
  ]);

  return <SuscripcionesContext.Provider value={value} {...props} />;
};

export const useSuscripciones = () => {
  const context = React.useContext(SuscripcionesContext);
  if (!context) {
    throw new Error("useSuscripciones debe estar dentro del proveedor SuscripcionesContext");
  }

  return context;
};

export const usePagoSusc = () => {
  const context = React.useContext(SuscripcionesContext);
  if (!context) {
    throw new Error("useSuscripciones debe estar dentro del proveedor SuscripcionesContext");
  }

  return context;
};
