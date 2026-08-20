import React, { createContext, useState, useMemo } from "react";
import {
  createInvitado,
  createInvitadoBatch,
  deleteInvitadoId,
  getInvitadosPaginados,
  updateInvitado,
} from "@/servicios/api/invitados_eventos";

export const InvitadosContext = createContext();

export const InvitadosProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto InvitadosContext" };
  const [listaInvitados, setListaInvitados] = useState(new Map());
  const [totalInvitados, settotalInvitados] = useState(0);
  const [paginaActualInvitado, setPaginaActualInvitado] = useState(1);
  const [currentInvitado, SetCurrentInvitado] = useState(state);

  // Evento Actual
  const updCurrentInvitado = async (objInvitados) => {
    let tmp_invitados = { ...objInvitados };
    SetCurrentInvitado(tmp_invitados);
  };

  // Lista de invitados "Local"
  const updListaInivitados = (lista) => {
    setListaInvitados(lista);
  };

  // Crear una nuevo invitado
  const saveInvitado = (token, invitados) => {
    let body = {
      datos: { ...invitados },
    };
    createInvitado(token, body).then((resultado) => {
      updCurrentInvitado(resultado);
    });
  };

  const saveInvitadoBatch = (token, cadenaInvitados) => {
    let body = {
      datos: { cadenaInvitados },
    };
    createInvitado(token, body).then((resultado) => {
      updCurrentInvitado(resultado);
    });
  };

  // Actualizar un invitado existente
  const updInvitado = (token, id_persona, invitado) => {
    let body = { datos: { ...invitado } };
    updateInvitado(token, id_persona, body).then((resultado) => {
      setListaInvitados((prev) => new Map(prev).set(id_persona.toString(), resultado));
    });
  };

  const getAllInvitadosPaginados = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    return listaInvitados;
  };

  const deleteInvitado = (id_persona, token, invitado) => {
    return deleteInvitadoId(id_persona, token);
  };

  const value = useMemo(() => {
    return {
      currentInvitado,
      listaInvitados,
      totalInvitados,
      settotalInvitados,
      paginaActualInvitado,
      updCurrentInvitado,
      updListaInivitados,
      saveInvitado,
      updInvitado,
      getAllInvitadosPaginados,
    };
  }, [currentInvitado, listaInvitados, totalInvitados, paginaActualInvitado]);

  return <InvitadosContext.Provider value={value} {...props} />;
};

export const useInvitados = () => {
  const context = React.useContext(InvitadosContext);
  if (!context) {
    throw new Error("usePersonas debe estar dentro del proveedor InvitadosContext");
  }
  return context;
};
