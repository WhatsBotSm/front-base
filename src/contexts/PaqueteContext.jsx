import React, { createContext, useState, useMemo } from "react";
import {
  createPackage,
  updatePackage,
  createDetPackage,
  updateDetPackage,
  deleteDetPackageId,
} from "@/servicios/api/paquetes";

import { getCollectionMap } from "@/servicios/firebase/firestore";

export const PaqueteContext = createContext();

export const PaqueteProvider = (props) => {
  let state = { data: "Esto es una prueba del contexto PaqueteContext" };
  const [listaPaquete, setListaPaquetes] = useState(new Map());
  const [listaDetPaquete, setListaDetPaquetes] = useState(new Map());
  const [currentPaqu, SetCurrentPaqu] = useState(state);
  const [totalPaquetes, setTotalPaquetes] = useState(0);
  const [paginaActual, setPaginaActual] = useState(1);

  const updCurrentPaqu = async (objPaquete) => {
    let tmp_Paquete = { ...objPaquete };
    SetCurrentPaqu(tmp_Paquete);
  };

  const updListaPaqu = async (lista) => {
    setListaPaquetes(lista);
  };

  const updListaDetPaqu = async (lista) => {
    setListaDetPaquetes(lista);
  };

  const deleteDetPaquete = (id_paquete, token, detalle) => {
    // const listaArrPaq = Array.from(listaPaquete.values());
    // let tmpListaPaquete = [...listaArrPaq];
    // const lisDet = tmpListaPaquete.findIndex((paq) => paq.id_paquete === detalle.paquete_id);
    // const result = tmpListaPaquete[lisDet].detalle.findIndex(
    //   (paq) => paq.id_detalle_paquete === detalle.id_detalle_paquete,
    // );
    // tmpListaPaquete[lisDet].detalle.splice(result, 1);
    // updListaPaqu(tmpListaPaquete);
    return deleteDetPackageId(id_paquete, token, detalle);
  };

  const savePaquete = (token, paquete) => {
    let body = {
      paqueteprod: { ...paquete },
    };
    createPackage(token, body).then((resultado) => {
      updCurrentPaqu(resultado);
    });
  };
  //insertar detalle paquete
  const saveDetPaquete = (token, paquete, tmpListaProd) => {
    let body = {
      insertpaquete: { ...paquete },
    };

    createDetPackage(token, body).then((resultado) => {
      // const listaArrPaq = Array.from(listaPaquete.values());
      // let tmpListaPaq = [...listaArrPaq];
      // const resul = tmpListaPaq.findIndex((paq) => paq.id_paquete === paquete.id_paquete);

      // console.log("resultado", resul);
      // const paqueDet = tmpListaPaq[resul];
      // const prod = tmpListaProd.findIndex((prod) => prod.id_producto === paquete.id_producto);
      // const nameprod = tmpListaProd[prod].name_prod;
      // const descProd = tmpListaProd[prod].descrip;
      // const precioProd = tmpListaProd[prod].price;
      // const id_detalle = resultado.id_detalle_paquete;
      // const newDet = {
      //   id_detalle_paquete: id_detalle,
      //   name_prod: nameprod,
      //   descrip: descProd,
      //   price: precioProd,
      //   paquete_id: paquete.id_paquete,
      //   id_producto: paquete.id_producto,
      //   cant_prod_paq: paquete.cantid_prod,
      //   descuento: paquete.descuento_id,
      // };
      // if (tmpListaPaq[resul].detalle[0].paquete_id === "NA") {
      //   tmpListaPaq[resul].detalle.splice(0, 1);
      // }
      // tmpListaPaq[resul].detalle.push(newDet);
      // if (tmpListaPaq[resul].detalle[0].paquete_id === null) {
      //   tmpListaPaq[resul].detalle.splice(0, 1);
      // }
      // updListaPaqu(tmpListaPaq);
      updCurrentPaqu(resultado);
    });
  };

  //actualizar paquete
  const actPaquete = (token, id_paquete, paquete) => {
    let body = {
      updateprod: { ...paquete },
    };
    console.log("actPaquete");

    updatePackage(token, id_paquete, body).then((resultado) => {
      // const listaArrPaq = Array.from(listaPaquete.values());
      // let tmpListaPaq = [...listaArrPaq];
      // const result = tmpListaPaq.findIndex((paq) => paq.id_paquete === paquete.id_paquete);
      // let detalle = tmpListaPaq[result].detalle;
      // let created = tmpListaPaq[result].created;
      // paquete = { ...paquete, detalle, created };
      // tmpListaPaq[result] = { ...paquete };
      // updListaPaqu(tmpListaPaq);
      updCurrentPaqu(resultado);
    });
  };

  //actualizar detalle paquete
  const actDetPaquete = (token, id_paquete, paquete, tmpListaProd) => {
    let body = {
      updatedetalle: { ...paquete },
    };
    console.log("actPaquete");

    updateDetPackage(token, id_paquete, body).then((resultado) => {
      // const listaArrPaq = Array.from(listaPaquete.values());
      // let tmpListaPaquete = [...listaArrPaq];
      // const prod = tmpListaProd.findIndex((prod) => prod.id_producto === paquete.id_producto);
      // const nameprod = tmpListaProd[prod].name_prod;
      // const descProd = tmpListaProd[prod].descrip;
      // const precioProd = tmpListaProd[prod].price;
      // const newListaDet = {
      //   name_prod: nameprod,
      //   descrip: descProd,
      //   price: precioProd,
      //   id_detalle_paquete: paquete.id_det_paquete,
      //   paquete_id: paquete.id_paquete,
      //   id_producto: paquete.id_producto,
      //   cant_prod_paq: paquete.cantid_prod,
      //   descuento: paquete.descuento_id,
      // };
      // const lisPaq = listaPaquete.findIndex((paq) => paq.id_paquete === paquete.id_paquete);
      // const lisDet = listaPaquete[lisPaq].detalle.findIndex(
      //   (det) => det.id_detalle_paquete === paquete.id_det_paquete,
      // );
      // tmpListaPaquete[lisPaq].detalle[lisDet] = { ...newListaDet };
      // updListaPaqu(tmpListaPaquete);
      updCurrentPaqu(resultado);
    });
  };

  //consulta paquete
  const getAllPaquete = () => {
    return listaPaquete;
  };

  const getDetallePaquete = async (collection, id_paquete) => {
    await getCollectionMap(collection, {
      field: "paquete_id",
      operator: "==",
      value: id_paquete,
      fsdb: true,
    }).then((rows) => {
      setListaDetPaquetes(rows);
      return rows;
    });
  };

  const value = useMemo(() => {
    return {
      currentPaqu,
      listaPaquete,
      totalPaquetes,
      paginaActual,
      updListaPaqu,
      listaDetPaquete,
      updListaDetPaqu,
      getDetallePaquete,
      updCurrentPaqu,
      deleteDetPaquete,
      savePaquete,
      getAllPaquete,
      actPaquete,
      saveDetPaquete,
      actDetPaquete,
    };
  }, [currentPaqu, listaPaquete, totalPaquetes, paginaActual, listaDetPaquete]);

  return <PaqueteContext.Provider value={value} {...props} />;
};

export const usePaquete = () => {
  const context = React.useContext(PaqueteContext);
  if (!context) {
    throw new Error("usePaquete debe estar dentro del proveedor PaqueteContext");
  }
  return context;
};
