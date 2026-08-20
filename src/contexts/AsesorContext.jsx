import React, { createContext, useMemo } from "react";
import {
  addAsesor,
  updateAsesor,
  cierraSol,
  reasignaAsesor,
  reasignaSol,
} from "@/servicios/api/asesor";

export const AsesorContext = createContext();

export const AsesorProvider = (props) => {
  const registraAsesor = async (token, asesor) => {
    try {
      const body = {
        datos: { ...asesor },
      };
      const respuestaAsesor = await addAsesor(token, body);
      // console.log('Registrando Asesor: ', asesor);
      return respuestaAsesor;
    } catch (error) {
      return {
        codigo: "500",
        mensaje: "Error al guardar el evento",
        resultado: null,
        errores: [error],
      };
    }
  };

  const cerrarSolicitud = async (token, idSolicitudAsesor, payload = {}) => {
    const body = {
      datos: {
        id_solicitud_asesor: idSolicitudAsesor,
        ...payload,
      },
    };

    const respuestaSolicitud = await cierraSol(token, body);
    return respuestaSolicitud;
  };

  const reasignarAsesor = async (token, idSolicitudAsesor, idAsesor, payload = {}) => {
    const body = {
      datos: {
        id_solicitud_asesor: idSolicitudAsesor,
        id_asesor: idAsesor,
        ...payload,
      },
    };

    const respuestaUpdAsesor = await reasignaAsesor(token, body);
    return respuestaUpdAsesor;
  };
  const reasignarSolicitud = async (token, idSolicitudAsesor, payload = {}) => {
    const body = {
      datos: {
        id_solicitud_asesor: idSolicitudAsesor,
        ...payload,
      },
    };

    const respuestaSolicitud = await reasignaSol(token, body);
    return respuestaSolicitud;
  };

  const actualizaAsesor = async (token, id_asesor, asesor) => {
    const body = {
      updAsesor: { ...asesor },
    };

    const respuestaUpdAsesor = await updateAsesor(token, id_asesor, body);
    return respuestaUpdAsesor;
  };

  const value = useMemo(() => {
    return {
      registraAsesor,
      actualizaAsesor,
      cerrarSolicitud,
      reasignarAsesor,
      reasignarSolicitud,
    };
  }, []);

  return <AsesorContext.Provider value={value} {...props} />;
};

export const useAsesor = () => {
  const context = React.useContext(AsesorContext);
  if (!context) {
    throw new Error("useAsesor debe estar dentro del proveedor AsesorContext");
  }
  return context;
};
