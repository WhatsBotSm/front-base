import React, { createContext, useState, useEffect, useMemo } from "react";
import { useAuthUser, useAuthHeader } from "react-auth-kit";
import { obtenerContactos } from "@/servicios/api/contactos";
import { updateParam } from "@/servicios/api/params";

export const ContactosContext = createContext();

export const ContactosProvider = (props) => {
  const authHeader = useAuthHeader();
  const auth = useAuthUser();
  const [bot, setBot] = useState(null);
  const [token, setConfig] = useState();
  const [Contactos, SetContactos] = useState([]);

  const updContactos = async (objContactos) => {
    SetContactos(objContactos);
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

  const getContactos = async () => {
    return await obtenerContactos(token).then(({ resultado }) => {
      updContactos(resultado);
      return resultado;
    });
  };

  const updateContacto = (body) => {
    updateParam(token, body).then((resultado) => {
      // SetContactos(resultado)
    });
  };

  useEffect(() => {
    getHeaders();
  }, []);

  const value = useMemo(() => {
    return {
      bot,
      Contactos,
      updContactos,
      getContactos,
      updateContacto,
      token,
    };
  }, [bot, token, Contactos]);

  return <ContactosContext.Provider value={value} {...props} />;
};

export const useContactos = () => {
  const context = React.useContext(ContactosContext);
  if (!context) {
    throw new Error("useContactos debe estar dentro del proveedor ContactosContext");
  }
  return context;
};
