import React, { createContext, useState, useMemo } from "react";
import { createDiscount, updateDiscount, getDescuentosPaginados } from "@/servicios/api/descuentos";

export const DescuentoContext = createContext();

export const DescuentoProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto DescuentoContext" };
  const [listaDescuento, setListaDescuentos] = useState(new Map());
  const [totalDescuentos, setTotalDescuentos] = useState(0);
  const [paginaActualDesc, setPaginaActualDesc] = useState(1);
  const [currentDesc, SetCurrentDesc] = useState(state);

  // Descuento actual
  const updCurrentDesc = async (objDescuento) => {
    let tmp_Descuento = { ...objDescuento };
    SetCurrentDesc(tmp_Descuento);
  };

  // Lista de descuentos "Local"
  const updListaDesc = (lista) => {
    setListaDescuentos(lista);
  };

  // Crear un nuevo descuento
  const saveDescuento = (token, descuento) => {
    // Set de datos
    let body = {
      descount: { ...descuento },
    };
    // Se mandan los datos al servicio
    createDiscount(token, body).then((resultado) => {
      updCurrentDesc(resultado);
    });
  };

  // Actualizar un descuento
  const updtDescuento = (token, id_descuento, body, listaDescuento) => {
    // Se manda al servicio
    updateDiscount(token, id_descuento, body).then((resultado) => {
      // Crear una nueva copia del Map
      const newListaDescuento = new Map(listaDescuento);
      // Actualizar el descuento en el Map
      if (newListaDescuento.has(id_descuento)) {
        const updatedDescuento = {
          ...newListaDescuento.get(id_descuento),
          ...body.descount,
        };
        newListaDescuento.set(id_descuento, updatedDescuento);
        // Actualizar el estado
        updListaDesc(newListaDescuento);
        updCurrentDesc(updatedDescuento);
      }
    });
  };

  // Select de todos los descuentos con paginacion y filtros
  const getAllDescuentosPaginados = async (
    idbot = 0,
    token,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
    endDate = "",
  ) => {
    // try {
    //     if (!token && !Number(idbot)) return;
    //     const resultado = await getDescuentosPaginados({ idbot, token, page, pageSize, searchTerm, startDate, endDate });
    //     if (Array.isArray(resultado?.descuentos)) {
    //         const descuentosMap = new Map();
    //         const listaArrDesc = Array.from(listaDescuento.values());
    //         let { descuentos, totalItems, page } = resultado;
    //         [...listaArrDesc, ...descuentos].forEach(descuento => { descuentosMap.set(descuento.id_descuento, descuento); });
    //         updListaDesc(descuentosMap);
    //         setTotalDescuentos(Number(totalItems))
    //         setPaginaActualDesc(page)
    //     }
    // } catch (error) {
    //     console.error("Error fetching Producto", error);
    //     throw error;
    // }
    return listaDescuento;
  };

  const value = useMemo(() => {
    return {
      currentDesc,
      listaDescuento,
      totalDescuentos,
      setTotalDescuentos,
      paginaActualDesc,
      updCurrentDesc,
      updListaDesc,
      saveDescuento,
      updtDescuento,
      getAllDescuentosPaginados,
    };
  }, [currentDesc, listaDescuento, totalDescuentos, paginaActualDesc]);

  return <DescuentoContext.Provider value={value} {...props} />;
};

export const useDescuento = () => {
  const context = React.useContext(DescuentoContext);
  if (!context) {
    throw new Error("useDescuento debe estar dentro del proveedor DescuentoContext");
  }
  return context;
};
