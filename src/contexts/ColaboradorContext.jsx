import React, { createContext, useMemo, useState, useContext } from "react";
import {
  createColaborador,
  deleteColaboradorId,
  registraColaboradorBatch,
  getAllColaborador as getAllColaboradorAPI,
  updateColaborador,
} from "@/servicios/api/colaboradores";

export const ColaboradorContext = createContext(null);

export const ColaboradorProvider = ({ children }) => {
  const [listaColaborador, setListaColaborador] = useState([]);
  const [currentColab, setCurrentColab] = useState(null);
  const [totalColaboradores, setTotalColaboradores] = useState(0);
  const [paginaActual, setPaginaActual] = useState(1);

  //OBTENER COLABORADORES
  const getAllColaborador = async (token, params) => {
    try {
      console.log("Context → obteniendo colaboradores", params);

      const data = await getAllColaboradorAPI({
        token,
        idbot: params.idbot,
        page: params.page,
        pageSize: params.pageSize,
        searchTerm: params.searchTerm,
      });

      setListaColaborador(data.arrcolaborador || []);
      setTotalColaboradores(data.totalPages || 0);

      return data;
    } catch (error) {
      console.error("Error Context getAllColaborador", error);
      setListaColaborador([]);
      setTotalColaboradores(0);
    }
  };

  const saveColaborador = async (token, colaborador) => {
    const body = {
      colaborador: { ...colaborador },
    };

    const resultado = await createColaborador(token, body);
    if (resultado) {
      setCurrentColab(resultado);
    }
    return resultado;
  };

  const saveColaboradorBatch = (token, values) => {
    let body = {
      colaboradores: values,
    };
    return registraColaboradorBatch(token, body);
  };

  //ACTUALIZAR
  const actColaborador = async (token, id_colaborador, colaborador) => {
    const body = {
      colaborador: { ...colaborador },
    };
    return updateColaborador(token, id_colaborador, body);
  };

  //ELIMINAR

  const deleteColaborador = async (id_colaborador, token, body) => {
    return deleteColaboradorId(id_colaborador, token, body);
  };

  const value = useMemo(
    () => ({
      listaColaborador,
      currentColab,
      totalColaboradores,
      paginaActual,
      getAllColaborador,
      saveColaborador,
      actColaborador,
      deleteColaborador,
      setPaginaActual,
      saveColaboradorBatch,
    }),
    [listaColaborador, currentColab, totalColaboradores, paginaActual],
  );

  return <ColaboradorContext.Provider value={value}>{children}</ColaboradorContext.Provider>;
};

export const useColaborador = () => {
  const context = useContext(ColaboradorContext);
  if (!context) {
    throw new Error("useColaborador debe usarse dentro de ColaboradorProvider");
  }
  return context;
};
