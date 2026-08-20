import React, { createContext, useState, useMemo } from "react";
import { createEvento, updateEvento, updateEventoEstatus } from "@/servicios/api/eventos";

export const EventosContext = createContext();

export const EventosProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto EventosContext" };
  const [listaEventos, setListaEventos] = useState(new Map());
  const [totalEventos, settotalEventos] = useState(0);
  const [paginaActualEvento, setPaginaActualEvento] = useState(1);
  const [currentEvento, SetCurrentEvento] = useState(state);

  // Evento Actual
  const updCurrentEvento = async (objEventos) => {
    let tmp_eventos = { ...objEventos };
    SetCurrentEvento(tmp_eventos);
  };

  // Lista de eventos "Local"
  const updListaEventos = (lista) => {
    setListaEventos(lista);
  };

  // Crear una nueva persona
  const saveEvento = async (token, eventos) => {
    let body = {
      datos: { ...eventos },
    };
    try {
      const resultado = await createEvento(token, body);
      // Solo actualizamos el evento actual si la operación fue exitosa
      if (resultado.codigo !== "400") {
        updCurrentEvento(resultado.resultado);
      }
      return resultado; // Devolvemos la respuesta completa
    } catch (error) {
      return {
        codigo: "500",
        mensaje: "Error al guardar el evento",
        resultado: null,
        errores: [error],
      };
    }
  };

  // Actualizar una persona existente
  const updEvento = async (token, id_evento, eventos) => {
    let body = { datos: { ...eventos } };
    try {
      const resultado = await updateEvento(token, id_evento, body);
      // Solo actualizamos el estado si la operación fue exitosa
      if (resultado.codigo !== "400") {
        let eventosMap = new Map(listaEventos);
        eventosMap.set(id_evento.toString(), resultado.resultado);
        setListaEventos(eventosMap);
      }
      return resultado; // Devolvemos la respuesta completa
    } catch (error) {
      return {
        codigo: "500",
        mensaje: "Error al actualizar el evento",
        resultado: null,
        errores: [error],
      };
    }
  };

  const updEventoEstatus = (token, id_evento, estatus) => {
    updateEventoEstatus(token, id_evento, estatus).then((resultado) => {
      setListaEventos((prev) => new Map(prev).set(id_evento.toString(), resultado));
    });
  };

  const getAllEventosPaginados = async () => {
    return listaEventos;
  };

  const value = useMemo(() => {
    return {
      currentEvento,
      listaEventos,
      totalEventos,
      settotalEventos,
      paginaActualEvento,
      updCurrentEvento,
      updListaEventos,
      saveEvento,
      updEvento,
      updEventoEstatus,
      getAllEventosPaginados,
    };
  }, [currentEvento, listaEventos, totalEventos, paginaActualEvento]);

  return <EventosContext.Provider value={value} {...props} />;
};

export const useEventos = () => {
  const context = React.useContext(EventosContext);
  if (!context) {
    throw new Error("usePersonas debe estar dentro del proveedor EventosContext");
  }
  return context;
};
