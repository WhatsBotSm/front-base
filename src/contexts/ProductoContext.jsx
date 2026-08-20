import React, { createContext, useState, useMemo, useCallback } from "react";
import {
  updateProduct,
  registraCategoria,
  registraCategoriaBatch,
  createProduct,
  createProductBatch,
  updateCat,
  createInvent,
  updateInve,
} from "@/servicios/api/productos";
import { useApiClient } from "@/hooks/services.jsx";
import { getCollection } from "@/servicios/firebase/firestore.js";

export const ProductoContext = createContext();

export const ProductoProvider = (props) => {
  const { useRequest } = useApiClient();
  const [listaProducto, setListaProductoBot] = useState(new Map());
  const [categorias, setCategorias] = useState(new Map());
  const [currentProd, SetCurrentProd] = useState(0);
  const [listainventario, setInventario] = useState(new Map());

  const updCurrentProd = async (objProducto) => {
    let tmp_Producto = { ...objProducto };
    SetCurrentProd(tmp_Producto);
  };

  const updCurrentInvent = async (objInventario) => {
    let tmp_Inventario = { ...objInventario };
    SetCurrentProd(tmp_Inventario);
  };

  const updListaProd = useCallback((lista) => {
    setListaProductoBot(lista);
  }, []);
  const updListaCat = useCallback((data) => {
    setCategorias(data);
  }, []);
  const getlistaProducto = async (collectionName, condition) => {
    try {
      if (!collectionName) return;
      const resultado = await getCollection(collectionName, condition);
      if (Array.isArray(resultado)) {
        const productsMap = new Map();
        // let items = Array.from(listaProducto.values());
        [...resultado].forEach((producto) => {
          productsMap.set(producto.id_producto, producto);
        });
        setListaProductoBot(productsMap);
        // setTotalProductos(Number(totalItems))
        // setPaginaActualProd(page)
      }
    } catch (error) {
      console.error("Error fetching Producto", error);
      throw error;
    }
    return listaProducto;
  };

  //INVENTARIO
  const updListaInv = useCallback((data) => {
    setInventario(data);
  }, []);

  const getListaCategoria = async (collectionName, condition) => {
    try {
      if (!collectionName) return;
      const resultado = await getCollection(collectionName, condition);
      if (Array.isArray(resultado)) {
        const categoriasMap = new Map();
        let items = Array.from(categorias.values());
        [...items, ...resultado].forEach((categoria) => {
          categoriasMap.set(categoria.id_cat_prod, categoria);
        });
        setCategorias(categoriasMap);
      }
    } catch (error) {
      console.error("Error fetching Producto categoria", error);
      throw error;
    }
  };

  const saveProd = useRequest(
    ({ token, producto, inventario }) => {
      const body = {
        produbot: { ...producto },
        inventario: inventario,
      };
      return createProduct(token, body);
    },
    { successMessage: "Producto creado exitosamente" },
  );

  const saveProdBatch = (token, productos) => {
    let body = {
      produbot: productos,
    };

    createProductBatch(token, body).then((resultado) => {
      return resultado;
    });
  };
  const saveCategoria = (token, values) => {
    let body = {
      catprod: { ...values },
    };

    registraCategoria(token, body).then((resultado) => {});
  };

  const saveCategoriaBatch = (token, values) => {
    let body = {
      catprod: values,
    };

    registraCategoriaBatch(token, body).then((resultado) => {
      return resultado;
    });
  };

  const actProducto = (token, id_producto, producto, inventario) => {
    const body = {
      updProductoall: { ...producto },
      inventario: { ...inventario },
    };
    const productosMap = listaProducto;
    updateProduct(token, id_producto, body)
      .then((resultado) => {
        productosMap.set(id_producto.toString(), resultado);
      })
      .catch((error) => {
        console.error("Error al actualizar el producto e inventario:", error);
      });
  };

  const saveInventario = (token, values) => {
    console.log("Valores enviados:", values);
    let body = {
      invprod: { ...values },
    };
    createInvent(token, body).then((resultado) => {
      updCurrentInvent(resultado);
    });
  };

  const actInventario = (token, id_inventario, values) => {
    let body = {
      updInvall: { ...values },
    };
    const inventMap = listainventario;
    return updateInve(token, id_inventario, body)
      .then((resultado) => {
        inventMap.set(id_inventario.toString(), resultado);
        SetCurrentProd(inventMap);
        return resultado;
      })
      .catch((error) => {
        console.error("Error al actualizar el inventario:", error);
        throw error;
      });
  };

  const actCategoria = (token, id_cat_prod, producto) => {
    let body = { updcat: { ...producto } };
    let categoriasMap = categorias;
    updateCat(token, id_cat_prod, body).then((resultado) => {
      categoriasMap.set(id_cat_prod, resultado);
    });
    setCategorias(categoriasMap);
  };

  const value = useMemo(() => {
    return {
      currentProd,
      listaProducto,
      categorias,
      listainventario,
      createProduct,
      actProducto,
      getlistaProducto,
      updListaProd,
      updListaCat,
      updListaInv,
      saveProd,
      saveProdBatch,
      saveCategoria,
      saveCategoriaBatch,
      getListaCategoria,
      actCategoria,
      saveInventario,
      actInventario,
    };
  }, [currentProd, listaProducto, categorias, listainventario]);

  return <ProductoContext.Provider value={value} {...props} />;
};

export const useProducto = () => {
  const context = React.useContext(ProductoContext);
  if (!context) {
    throw new Error("useProducto debe estar dentro del proveedor ProductoContext");
  }
  return context;
};
