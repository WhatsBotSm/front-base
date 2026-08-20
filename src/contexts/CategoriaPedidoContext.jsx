import React, { createContext, useState, useMemo } from "react";
import { createProductcategory, getAllCategoria, updateCategoria } from "@/servicios/api/pedidos";
//Context para categorias pedidos
// Creación del contexto para categoria pedidos
export const CatPedidoContext = createContext();

// Proveedor del contexto CatPedidoContext
export const CatPedidoProvider = (props) => {
  // Estado inicial para la prueba del contexto
  let state = { data: "Esto es una prueba del contexto PedidoContext" };
  // Estado para la lista de categoria actual
  const [listaCatPedido, setListaCatPedidos] = useState(new Map());
  const [listaCatFilPedido, setListaCatFilPedidos] = useState([]);
  const [currentCatPedi, SetCurrentCatPedi] = useState(state);
  const [totalCategorias, setTotalCategorias] = useState(0);
  const [paginaActual, setPaginaActual] = useState(1);
  // Función para actualizar la categoria actual
  const updCurrentCatPedi = async (objCatPedido) => {
    let tmp_CatPedido = { ...objCatPedido };
    SetCurrentCatPedi(tmp_CatPedido);
  };
  // Función para actualizar la lista de categoria de pedidos

  const updListaCatPedi = (lista) => {
    setListaCatPedidos(lista);
  };

  const updlistaCatArray = async (lista) => {
    setListaCatFilPedidos([...lista]);
  };

  //PEDIDO CREAR CATEGORIA
  // Función para obtener la lista de pedido categoria
  const getListaCatPedido = async (token, idBot) => {
    // getAllCategoria(token, idBot).then((resultado) => {
    //     updListaCatPedi(resultado)
    // })
    return listaCatPedido;
  };
  //categoria insert pedido

  // Función para insertar un nueva categoria pedido
  // const saveCatPedido = async (token, categoria) => {
  //     try {
  //         let body = {
  //             datos: { ...categoria }
  //         };
  //         console.log("saveCatPedido", { token, body });
  //         createProductcategory(token, body).then((resultado) => {
  //             setListaCatPedidos([...listaCatPedido, resultado]);
  //             updCurrentCatPedi(resultado);
  //         })
  //     } catch (error) {
  //         console.error("Error en el context SaveCatPedido", error);
  //     }
  // };

  //funciona para insertar y sin errores
  const saveCatPedido = (token, categoria) => {
    let body = {
      datos: { ...categoria },
    };
    //console.log("saveCatPedido", { token, body });
    createProductcategory(token, body).then((resultado) => {
      updCurrentCatPedi(resultado);
    });
  };

  //funcion para actualizar categoria pedido
  const actCatPedido = (token, id_cat_ped, categoria, tpmListaCat) => {
    let body = {
      datos: { ...categoria },
    };
    console.log("actCategoria", { token, body });

    updateCategoria(token, id_cat_ped, body).then((resultado) => {
      const result = tpmListaCat.findIndex((cat) => cat.id_cat_ped === categoria.id_cat_ped);
      tpmListaCat[result] = categoria;
      updListaCatPedi(tpmListaCat);
      updCurrentCatPedi(resultado);
    });
  };

  //Consulta de Categoria donde existe paginado y filtros
  const getAllCatPedido = async (
    token,
    idbot = 0,
    page = 1,
    pageSize = 5,
    searchTerm = "",
    prioridad = "",
  ) => {
    // try {
    //     if (!token && !Number(idbot)) return;
    //     const resultado = await getAllCategoria({ token, idbot, page, pageSize, searchTerm, prioridad });
    //     if (Array.isArray(resultado?.items)) {
    //         const categoriasMap = new Map();
    //         const listaArrCatPedcontext = Array.from(listaCatPedido.values());
    //         let { items, totalItems, currentPage } = resultado;
    //         [...listaArrCatPedcontext, ...items].forEach(categoria => { categoriasMap.set(categoria.id_cat_ped, categoria); });
    //         if (pageSize === 1000) {
    //             updlistaCatArray(items);
    //             setTotalCategorias(Number(totalItems))
    //             setPaginaActual(currentPage)
    //         } else {
    //             updListaCatPedi(categoriasMap);
    //             setTotalCategorias(Number(totalItems))
    //             setPaginaActual(currentPage)
    //         }
    //     }
    // } catch (error) {
    //     console.error("Error fetching Categoria Pedido", error);
    //     throw error;
    // }
    return listaCatPedido;
  };

  const value = useMemo(() => {
    return {
      currentCatPedi,
      totalCategorias,
      listaCatFilPedido,
      updlistaCatArray,
      paginaActual,
      listaCatPedido,
      updListaCatPedi,
      updCurrentCatPedi,
      getListaCatPedido,
      saveCatPedido,
      getAllCatPedido,
      actCatPedido,
    };
  }, [currentCatPedi, totalCategorias, listaCatFilPedido, paginaActual, listaCatPedido]);

  return <CatPedidoContext.Provider value={value} {...props} />;
};

//para usar el contexto CatPedidoContext
export const useCatPedido = () => {
  const context = React.useContext(CatPedidoContext);
  if (!context) {
    throw new Error("useCatPedido debe estar dentro del proveedor CategoriaPedidoContext");
  }
  return context;
};
