import React, { createContext, useState, useMemo, useCallback } from "react";
import {
  registraProveedor,
  updInvall,
  registrarPedidoAProveedor,
} from "../servicios/api/proveedores";
import { getCollection } from "@/servicios/firebase/firestore.js";

export const ProveedorContext = createContext();
export const ProveedorProvider = (props) => {
  // Estado con el proveedor seleccionado o actual
  const [proveedor, SetCurrentProv] = useState(0);

  // Mapa de nombres para autocomplete (nombre => proveedor)
  const [nombres, setNombres] = useState(new Map());

  // Mapa general de proveedores (id_proveedor => proveedor)
  const [listaProveedor, setListaProveedorBot] = useState(new Map());

  // Actualiza el proveedor actual
  const updProvider = async (objProveedor) => {
    SetCurrentProv({ ...objProveedor });
  };

  // Actualiza un proveedor existente
  const actProveedor = (token, id_proveedor, proveedor) => {
    const body = {
      updInvall: { ...proveedor },
    };
    updInvall(token, id_proveedor, body)
      .then((resultado) => {
        // Crear un nuevo Map para listaProveedor y actualizar el estado
        setListaProveedorBot((prev) => {
          const newMap = new Map(prev);
          newMap.set(id_proveedor.toString(), resultado);
          return newMap;
        });
        // Actualizar nombres también para que autocomplete refleje cambios en nombre
        setNombres((prev) => {
          const newMap = new Map(prev);
          newMap.set(resultado.nombre, resultado);
          return newMap;
        });
      })
      .catch((error) => {
        console.error("Error al actualizar el proveedor:", error);
      });
  };

  // Inserta un nuevo proveedor
  const insertProvider = (token, values) => {
    registraProveedor(token, { prov: { ...values } }).then((resultado) => {
      updProvider(resultado);
      // Actualizar nombres para autocomplete con nuevo proveedor
      setNombres((prev) => new Map(prev).set(resultado.nombre, resultado));
      // Actualizar listaProveedor para reflejar en otras partes que usan esta lista
      setListaProveedorBot((prev) =>
        new Map(prev).set(resultado.id_proveedor.toString(), resultado),
      );
    });
  };

  //Inserta un nuevo pedido a proveedor
  const insertSolicitudProv = (token, values) => {
    registrarPedidoAProveedor(token, { solprov: { ...values } })
      .then((resultado) => {
        if (!resultado) {
          console.error("Error: resultado nulo al insertar solicitud");
          return;
        }
        console.log("Pedido registrado correctamente:", resultado);
      })
      .catch((error) => {
        console.error("Error al insertar solicitud de proveedor:", error);
      });
  };

  // Actualiza la lista de nombres (autocomplete)
  const updListaProv = useCallback((data) => {
    setNombres(data);
  }, []);

  // Obtiene lista de nombres desde Firestore, y actualiza estado
  const getListaNombre = async (collectionName, condition) => {
    try {
      if (!collectionName) return;
      const resultado = await getCollection(collectionName, condition);
      if (Array.isArray(resultado)) {
        const nombresMap = new Map();
        resultado.forEach((item) => {
          nombresMap.set(item.nombre, item);
        });
        // Pasar nueva instancia para que React detecte cambios
        setNombres(new Map(nombresMap));
      }
    } catch (error) {
      console.error("Error fetching Proveedor nombre", error);
      throw error;
    }
  };

  // Memorizar el contexto para evitar renders innecesarios
  const value = useMemo(() => {
    return {
      proveedor,
      nombres,
      listaProveedor,
      insertProvider,
      getListaNombre,
      updListaProv,
      actProveedor,
      insertSolicitudProv,
    };
  }, [proveedor, nombres, listaProveedor]);

  return <ProveedorContext.Provider value={value} {...props} />;
};

export const useProveedor = () => {
  const context = React.useContext(ProveedorContext);
  if (!context) {
    throw new Error("useProveedor debe estar dentro del proveedor ProveedorContext");
  }
  return context;
};
