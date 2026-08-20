import React, { useState } from "react";
import { Box, Dialog, DialogContent, Grid } from "@mui/material";

import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import ActualizarPaquete from "./PanelActualizarPaquete.jsx";
import InsertarPaquete from "../detalle_paquete/InsertarDetaPaquete.jsx";
import EditarDetPaquete from "../detalle_paquete/ActualizarDetaPaquete.jsx";
import DeleteDetalle from "./PanelDeleteDetalle.jsx";
import actual from "@/assets/iconos/actualizar.jsx";
import agregar from "@/assets/iconos/guardar.jsx";
import BasuraIcon from "@/assets/iconos/basura.jsx";

export default function PanelPaquetes() {
  const { App, configCollections } = useApp();
  const { paquetes } = configCollections;
  const idbot = App?.idbot || 0;
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPaquete, setSelectedPaquete] = useState(null);
  const [openProductDialog, setOpenProductDialog] = useState(false);
  const [productFormValues, setProductFormValues] = useState(null);
  const [openDialogDet, setOpenDialogDet] = useState(false);
  const [openDialogDetDel, setOpenDialogDetDel] = useState(false);
  const [selectedDetalle, setSelectedDetalle] = useState(null); //almacena el is del paquete que se seleccione
  // const dynamicRefProductos = paquetes.collectionNameDetalle.replace(":idPaq", 24);
  const { deleteDetPaquete, updListaPaqu, updListaDetPaqu } = usePaquete(); //llama funciones para el funcionamiento desde el context_paquete

  const handleCloseProductDialog = () => {
    setOpenProductDialog(false);
    setProductFormValues(null);
  };

  const handleEditar = (paquete) => {
    setSelectedPaquete(paquete);
    setOpenDialog(true);
  };

  const handleOpenProductDialog = (paquete) => {
    setProductFormValues({
      id_paquete: paquete.id_paquete,
      id_producto: "",
      cantid_prod: "",
    });
    setOpenProductDialog(true);
  };

  const handleEditarDetalle = (paquete) => {
    setSelectedPaquete(paquete);
    setOpenDialogDet(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedPaquete(null);
  };

  const handleCloseDetalle = () => {
    setOpenDialogDet(false);
    setSelectedPaquete(null);
  };

  const handleCloseDelDetalle = () => {
    setOpenDialogDetDel(false);
    setSelectedDetalle(null);
  };

  const handleOpenDelDetalle = (detalle) => {
    setOpenDialogDetDel(true);
    setSelectedDetalle(detalle);
  };

  const columns = [
    { name: "nombre_paquete", label: "Nombre" },
    // { name: "precio", label: "Precio" },
    { name: "editar", label: "Editar", icon: actual, handler: { fn: handleEditar } },
    {
      name: "insertar",
      label: "Add producto",
      icon: agregar,
      handler: { fn: handleOpenProductDialog },
    },
  ];

  const columnsDetalle = [
    { name: "name_prod", label: "Nombre" },
    // { name: 'descrip', label: 'Descripcion' },
    // { name: "price", label: "Precio" },
    { name: "cant_prod_paq", label: "Cantidad" },
    // { name: "precioTotal", label: "Total" },
    { name: "editarDet", label: "Editar", icon: actual, handler: { fn: handleEditarDetalle } },
    {
      name: "eliminar",
      label: "Eliminar",
      icon: BasuraIcon,
      handler: { fn: handleOpenDelDetalle },
    },
  ];

  return (
    <Box sx={{ position: "relative" }}>
      <ResponsiveDataGrid
        title={paquetes.title}
        collectionName={paquetes.collectionName}
        columns={columns}
        pageSize={paquetes.pageSize}
        initialFilters={paquetes.filters}
        columnsDetalle={columnsDetalle}
        collectionNameDetalle={paquetes.collectionNameDetalle}
        initialFiltersDet={paquetes.filtersDetalle}
        // colaps ={false}
        updateContext={updListaPaqu}
        updateContextDet={updListaDetPaqu}
      />
      <Dialog open={openDialog} onClose={handleClose}>
        <Grid justifyContent="center">
          <DialogContent>
            {selectedPaquete && (
              <ActualizarPaquete paquete={selectedPaquete} onClose={handleClose} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
      <Dialog open={openProductDialog} onClose={handleCloseProductDialog}>
        <Grid justifycontent="center">
          <DialogContent>
            {productFormValues && (
              <InsertarPaquete paquete={productFormValues} onClose={handleCloseProductDialog} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>

      <Dialog open={openDialogDet} onClose={handleCloseDetalle}>
        <Grid justifyContent="center">
          <DialogContent>
            {selectedPaquete && (
              <EditarDetPaquete paquete={selectedPaquete} onClose={handleCloseDetalle} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
      <Dialog open={openDialogDetDel} onClose={handleCloseDelDetalle}>
        <DialogContent>
          {selectedDetalle && (
            <DeleteDetalle detalle={selectedDetalle} onClose={handleCloseDelDetalle} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
