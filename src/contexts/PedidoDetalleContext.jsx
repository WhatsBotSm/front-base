import React, { createContext, useState, useMemo } from "react";
import {
  createDetallePedido,
  getAllDetallePedido,
  updDetallePedido,
  CancelarDetallePedido,
} from "@/servicios/api/pedidos";

// Creación del contexto para pedido detalles
export const PedidodetalleContext = createContext();

// Proveedor del contexto PedidodetalleContext
export const PedidoDetalleProvider = (props) => {
  // Estado inicial para la prueba del contexto
  let state = { data: "Esto es una prueba del contexto PedidoContext" };
  // Estado para la lista de pedido con detalle y el pedido detalle actual
  const [listaDetallePedido, setListaDetallePedidos] = useState([]); // arreglo vacío
  const [currentDetallePedi, SetCurrentDetallePedi] = useState(state);
  const { listaPedido } = useState(state);

  // Función para actualizar el pedido detalle actual
  const updCurrentDetallePedi = async (objDetallePedido) => {
    let tmp_DetallePedido = { ...objDetallePedido };
    SetCurrentDetallePedi(tmp_DetallePedido);
  };

  // Función para actualizar la lista de pedidos con detalles
  const updListaDetallePedi = (lista) => {
    setListaDetallePedidos(lista);
  };

  // Función para obtener la lista de pedido con detalle
  const getListadetallePedido = (token, idBot) => {
    getAllDetallePedido(token, idBot)
      .then((resultado) => {
        updListaDetallePedi(resultado);
      })
      .catch((error) => {
        console.error("Error al obtener los detalles del pedido:", error);
      });
  };
  // Función para insertar un nuevo detalle pedido
  const savedetallePedido = (token, pedido) => {
    let body = {
      datos: { ...pedido },
    };
    let tpmListaPedDet = [...listaDetallePedido];
    tpmListaPedDet.push(pedido);
    // updListaDetallePedi(tpmListaPedDet);
    // console.log("savedetallePedido", { token, body });
    createDetallePedido(token, body).then((resultado) => {
      updCurrentDetallePedi(resultado);
    });
  };
  // Función para actualizar un detalle pedido existente
  const actdetallePedido = (token, id_detalle_pedido, detalle, ruta) => {
    let body = {
      datos: { ...detalle },
    };
    console.log("actdetallePedido", { token, body });
    updDetallePedido(token, id_detalle_pedido, body, ruta).then((resultado) => {
      const indicePedidoDetalle = listaDetallePedido.findIndex(
        (peddetalle) => peddetalle.id_detalle_pedido === detalle.id_detalle_pedido,
      );
      let pedidodetaUpdtd = listaDetallePedido[indicePedidoDetalle];
      let tpmListaPedDet = [...listaDetallePedido];
      detalle = { ...pedidodetaUpdtd, ...detalle };
      tpmListaPedDet[indicePedidoDetalle] = detalle;
      updListaDetallePedi(tpmListaPedDet);
      updCurrentDetallePedi(detalle);
    });
  };

  //Cancelar pedidodetalle cambiar el status a Cancelado
  const actdetallePedidoCancelar = (token, id_pedido, detalle) => {
    let body = {
      datos: {
        id_detalle_pedido: detalle,
      },
    };
    console.log("actdetallePedidoCancelar", { token, body });
    // Realiza la solicitud para actualizar el detalle pedido
    CancelarDetallePedido(token, id_pedido, body).then((resultado) => {
      const indicePedidodet = listaDetallePedido.findIndex(
        (peddetalle) => peddetalle.id_pedido === detalle.id_pedido,
      );
      let pedidodetaUpdtd = listaDetallePedido[indicePedidodet];
      let tpmListaPedDet = [...listaDetallePedido];
      detalle = { ...pedidodetaUpdtd, ...detalle };
      tpmListaPedDet[indicePedidodet] = detalle;
      updListaDetallePedi(tpmListaPedDet);
      updCurrentDetallePedi(detalle);
    });
  };

  const value = useMemo(() => {
    return {
      currentDetallePedi,
      listaDetallePedido,
      updCurrentDetallePedi,
      getListadetallePedido,
      savedetallePedido,
      actdetallePedido,
      actdetallePedidoCancelar,
      updListaDetallePedi,
    };
  }, [currentDetallePedi, listaDetallePedido]);

  return <PedidodetalleContext.Provider value={value} {...props} />;
};
//para usar el contexto PedidodetalleContext
export const useDetallePedido = () => {
  const context = React.useContext(PedidodetalleContext);
  if (!context) {
    throw new Error("usePedido debe estar dentro del proveedor PedidoDetalleContext");
  }
  return context;
};
