import React, { createContext, useState, useMemo } from "react";
import { createTipoEvento, getTiposPaginados, updateTipoEvento } from "@/servicios/api/tipo_evento";

export const TipoEventoContext = createContext();

export const TipoEventoProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto TipoEventoContext" };
  const [listaTipos, setListaTipos] = useState(new Map());
  const [totalTipos, settotalTipos] = useState(0);
  const [paginaActualTipo, setPaginaActualTipo] = useState(1);
  const [currentTipo, SetCurrentTipo] = useState(state);

  // Tipo Actual
  const updCurrentTipo = async (objTipo) => {
    let tmp_tipos = { ...objTipo };
    SetCurrentTipo(tmp_tipos);
  };

  // Lista de tipos "Local"
  const updListaTipo = (lista) => {
    setListaTipos(lista);
  };

  // Crear una nuevo tipo
  const saveTipoEvento = (token, tipos) => {
    let body = {
      datos: { ...tipos },
    };
    createTipoEvento(token, body).then((resultado) => {
      updCurrentTipo(resultado);
    });
  };

  // Actualizar un tipo existente
  const updTipoEvento = (token, id_tipo_evento, tipo_evento) => {
    let body = { datos: { ...tipo_evento } };
    updateTipoEvento(token, id_tipo_evento, body).then((resultado) => {
      setListaTipos((prev) => new Map(prev).set(id_tipo_evento.toString(), resultado));
    });
  };

  // Obtener suscripciones con paginación y filtros
  const getAllTiposPaginados = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    return listaTipos;
  };
  const value = useMemo(() => {
    return {
      currentTipo,
      listaTipos,
      totalTipos,
      settotalTipos,
      paginaActualTipo,
      updCurrentTipo,
      updListaTipo,
      saveTipoEvento,
      updTipoEvento,
      getAllTiposPaginados,
    };
  }, [currentTipo, listaTipos, totalTipos, paginaActualTipo]);

  return <TipoEventoContext.Provider value={value} {...props} />;
};

export const useTipoEvento = () => {
  const context = React.useContext(TipoEventoContext);
  if (!context) {
    throw new Error("useTipoEvento debe estar dentro del proveedor TipoEventoContext");
  }
  return context;
};
