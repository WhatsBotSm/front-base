import React, { createContext, useState, useMemo } from "react";
import { createOrder, getAllOrders, updateOrder } from "@/servicios/api/pedidos";

// Creación del contexto para pedidos
export const PedidoContext = createContext();
// Proveedor del contexto PedidoContext
export const PedidoProvider = (props) => {
  // Estado inicial para la prueba del contexto
  let state = { data: "Esto es una prueba del contexto PedidoContext" };
  // Estado para la lista de pedidos y el pedido actual
  const [listaPedido, setListaPedidos] = useState(new Map());
  const [listaPedidoDet, setlistaPedidoDet] = useState(new Map());
  const [currentPedi, SetCurrentPedi] = useState(state);
  const [totalPedidos, setTotalPedidos] = useState(0); //total de los pedidos
  const [paginaActual, setPaginaActual] = useState(1); //contamos la página actual desde la primera página
  // Función para actualizar el pedido actual
  const updCurrentPedi = async (objPedido) => {
    let tmp_Pedido = { ...objPedido };
    SetCurrentPedi(tmp_Pedido);
  };

  // Función para actualizar la lista de pedidos
  const updListaPedi = (lista) => {
    setListaPedidos(lista);
  };

  // Función para obtener la lista de pedidos
  const getListaPedido = (token, idBot) => {
    // getAllOrders(token, idBot).then((resultado) => {
    //     updListaPedi(resultado)
    // })
    return listaPedido;
  };

  const updListaDetPed = async (lista) => {
    setlistaPedidoDet(lista);
  };

  //probando
  const savePedido = (token, pedido) => {
    let body = {
      datos: { ...pedido },
    };
    // let tpmListaPed = [...listaPedido]
    // tpmListaPed.push(pedido);
    // updListaPedi(tpmListaPed);
    // console.log("savePedido", { token, body })
    createOrder(token, body).then((resultado) => {
      updCurrentPedi(resultado);
    });
  };

  // Función para actualizar un pedido existente
  const actPedido = (token, id_pedido, pedido) => {
    let body = {
      datos: { ...pedido },
    };
    console.log("actPedido", { token, body });
    updateOrder(token, id_pedido, body)
      .then((resultado) => {
        if (listaPedido.has(pedido.id_pedido)) {
          const pedidoPrev = listaPedido.get(pedido.id_pedido);
          const pedidoFinal = { ...pedidoPrev, ...pedido };
          // Clonar el Map y actualizar el pedido
          const nuevoMap = new Map(listaPedido);
          nuevoMap.set(pedido.id_pedido, pedidoFinal);
          updListaPedi(nuevoMap);
          updCurrentPedi(pedidoFinal);
        }
      })
      .catch((error) => {
        console.error("Error al actualizar pedido:", error);
      });
  };

  // Función para obtener todos los pedidos con paginación y filtros
  const getAllPedido = async (
    token,
    idbot = 0,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    startDate = "",
  ) => {
    // try {
    //     if (!token && !Number(idbot)) return;
    //     const resultado = await getAllOrders({ token, idbot, page, pageSize, searchTerm, startDate });
    //     if (Array.isArray(resultado?.items)) {
    //         const pedidosMap = new Map();
    //         const listaArrPed = Array.from(listaPedido.values());
    //         let { items, currentPage, totalItems } = resultado;
    //         [...listaArrPed, ...items].forEach(pedido => { pedidosMap.set(pedido.id_pedido, pedido); });
    //         updListaPedi(pedidosMap);
    //         setTotalPedidos(Number(totalItems))
    //         setPaginaActual(currentPage)
    //     }
    // } catch (error) {
    //     console.error("Error de fetching Pedido", error);
    //     throw error;
    // }
    return listaPedido;
  };

  const value = useMemo(() => {
    return {
      currentPedi,
      totalPedidos,
      paginaActual,
      listaPedido,
      updListaDetPed,
      updCurrentPedi,
      getListaPedido,
      savePedido,
      getAllPedido,
      actPedido,
      updListaPedi,
    };
  }, [currentPedi, totalPedidos, paginaActual, listaPedido, listaPedidoDet]);

  return <PedidoContext.Provider value={value} {...props} />;
};

//para usar el contexto PedidoContext
export const usePedido = () => {
  const context = React.useContext(PedidoContext);
  if (!context) {
    throw new Error("usePedido debe estar dentro del proveedor PedidoContext");
  }
  return context;
};
