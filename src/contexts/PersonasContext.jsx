import React, { createContext, useState, useMemo } from "react";
import { createPersona, updatePersona, getPersona } from "@/servicios/api/persona";

export const PersonasContext = createContext();

export const PersonasProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto PersonasContext" };
  const [listaPersonas, setListaPersonas] = useState(new Map());
  const [totalPersonas, settotalPersonas] = useState(0);
  const [paginaActualPersona, setPaginaActualPersona] = useState(1);
  const [currentPersona, SetCurrentPersona] = useState(state);

  // Persona Actual
  const updCurrentPersona = async (objPersonas) => {
    let tmp_personas = { ...objPersonas };
    SetCurrentPersona(tmp_personas);
  };

  // Lista de personas "Local"
  const updListaPersona = (lista) => {
    setListaPersonas(lista);
  };

  // Crear una nueva persona
  const savePersona = (token, personas) => {
    let body = {
      datos: { ...personas },
    };
    createPersona(token, body).then((resultado) => {
      updCurrentPersona(resultado);
    });
  };

  // Actualizar una persona existente
  const updPersona = (token, id_persona, persona) => {
    let body = { datos: { ...persona } };
    updatePersona(token, id_persona, body).then((resultado) => {
      setListaPersonas((prev) => new Map(prev).set(id_persona.toString(), resultado));
    });
  };

  // Obtener personas con paginación y filtros
  const getAllPersonasPaginadas = async (phone) => {
    return listaPersonas;
  };

  const value = useMemo(() => {
    return {
      currentPersona,
      listaPersonas,
      totalPersonas,
      settotalPersonas,
      paginaActualPersona,
      updCurrentPersona,
      updListaPersona,
      savePersona,
      updPersona,
      getAllPersonasPaginadas,
    };
  }, [currentPersona, listaPersonas, totalPersonas, paginaActualPersona]);

  return <PersonasContext.Provider value={value} {...props} />;
};

export const usePersonas = () => {
  const context = React.useContext(PersonasContext);
  if (!context) {
    throw new Error("usePersonas debe estar dentro del proveedor PersonasContext");
  }
  return context;
};
