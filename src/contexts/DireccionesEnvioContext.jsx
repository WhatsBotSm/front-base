import React, { createContext, useState, useMemo } from "react";
import {
  createDireccion,
  getDireccionesPaginadas,
  updateDireccion,
} from "@/servicios/api/direcciones_envio";

export const DireccionesContext = createContext();

export const DireccionesProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto DireccionesContext" };
  const [listaDirecciones, setListaDirecciones] = useState(new Map());
  const [totalDirecciones, settotalDirecciones] = useState(0);
  const [paginaActualDireccion, setPaginaActualDireccion] = useState(1);
  const [currentDireccion, SetCurrentDireccion] = useState(state);

  // Dirección Actual
  const updCurrentDireccion = async (objDireccion) => {
    let tmp_direcciones = { ...objDireccion };
    SetCurrentDireccion(tmp_direcciones);
  };

  // Lista de direcciones "Local"
  const updListaDirecciones = (lista) => {
    setListaDirecciones(lista);
  };

  // Crear una nueva dirección
  const saveDireccion = (token, direcciones) => {
    let body = {
      datos: { ...direcciones },
    };
    createDireccion(token, body).then((resultado) => {
      updCurrentDireccion(resultado);
    });
  };

  // Actualizar una dirección existente
  const updDireccion = (token, id_direccion, direccion) => {
    let body = { datos: { ...direccion } };
    updateDireccion(token, id_direccion, body).then((resultado) => {
      setListaDirecciones((prev) => new Map(prev).set(id_direccion.toString(), resultado));
    });
  };

  // Obtener direcciones con paginación y filtros
  const getAllDireccionesPaginadas = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    return listaDirecciones;
  };

  const value = useMemo(() => {
    return {
      currentDireccion,
      listaDirecciones,
      totalDirecciones,
      settotalDirecciones,
      paginaActualDireccion,
      updCurrentDireccion,
      updListaDirecciones,
      saveDireccion,
      updDireccion,
      getAllDireccionesPaginadas,
    };
  }, [currentDireccion, listaDirecciones, totalDirecciones, paginaActualDireccion]);

  return <DireccionesContext.Provider value={value} {...props} />;
};

export const useDirecciones = () => {
  const context = React.useContext(DireccionesContext);
  if (!context) {
    throw new Error("useDirecciones debe estar dentro del proveedor DireccionesContext");
  }
  return context;
};
