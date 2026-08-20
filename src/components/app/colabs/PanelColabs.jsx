import React, { useState } from "react";
import { Box, Dialog, DialogContent, Grid } from "@mui/material";

import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useColaborador } from "@/contexts/ColaboradorContext.jsx";
import InsertarColab from "./PanelInsertarColab.jsx";
//import DeleteColab from "./PanelDeleteColab.jsx";
import actual from "@/assets/iconos/actualizar.jsx";
import ActualizarColab from "./PanelActualizarColab.jsx";
//import agregar from "@/assets/iconos/guardar.jsx";
//import BasuraIcon from "@/assets/iconos/basura.jsx";

export default function PanelColabs() {
  const { App, configCollections } = useApp();
  const { colabs } = configCollections;
  const idbot = App?.idbot || 0;
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedColaborador, setSelectedColaborador] = useState(null);
  const [openInsertDialog, setOpenInsertDialog] = useState(false);
  const [formValues, setFormValues] = useState(null);
  // const [openAdminDialog, setOpenAdminDialog] = useState(false);
  // const [AdminFormValues, setAdminFormValues] = useState(null);

  const { updListaColabs } = useColaborador();
  // const handleOpenInsert = () => {
  //   setFormValues({
  //     nombres: "",
  //     ap_paterno: "",
  //     ap_materno: "",
  //     tel_personal: "",
  //     tel_emergencias: "",
  //     rfc: "",
  //     curp: "",
  //     régimen: "",
  //     tip_sangre: "",
  //     calle: "",
  //     numero: "",
  //     colonia: "",
  //     municipio: "",
  //     estado: "",
  //     país: "",
  //     cod_postal: "",
  //     num_seg_social: "",
  //   });
  //   setOpenInsertDialog(true);
  // };

  const handleCloseInsert = () => {
    setOpenInsertDialog(false);
    setFormValues(null);
  };

  const handleEditar = (colabs) => {
    setSelectedColaborador(colabs);
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedColaborador(null);
  };
  //   const handleOpenAdminDialog = (colabs) => {
  //   setAdminFormValues({
  //     id_colaborador: colaborador.id_colaborador,
  //     id_perfil: "",
  //     cantid_prod: "",
  //   });
  //   setOpenAdminDialog(true);
  // };

  const columns = [
    { name: "nombres", label: "Nombre" },
    { name: "ap_paterno", label: "Apellido Paterno" },
    { name: "ap_materno", label: "Apellido Materno" },
    { name: "tel_personal", label: "Teléfono Personal" },
    {
      name: "insertar",
      label: "Editar",
      icon: actual,
      handler: { fn: handleEditar },
    },
    // {
    //   name: "insertar",
    //   lessabel: "Add permisos",
    //   icon: agregar,
    //   handler: { fn: handleOpenAdminDialog },
    // },
  ];

  const columnsDetalle = [
    { name: "curp", label: "CURP" },
    { name: "rfc", label: "RFC" },
    { name: "régimen", label: "Régimen" },
    { name: "cod_postal", label: "Codigo Postal" },
    { name: "municipio", label: "Municipio" },
    { name: "país", label: "País" },
  ];

  return (
    <Box sx={{ position: "relative" }}>
      <ResponsiveDataGrid
        title={colabs.title}
        collectionName={colabs.collectionName}
        columns={columns}
        pageSize={colabs.pageSize}
        initialFilters={colabs.filters}
        columnsDetalle={columnsDetalle}
        collectionNameDetalle={colabs.collectionNameDetalle}
        initialFiltersDet={colabs.filtersDetalle}
        updateContext={updListaColabs}
      />

      <Dialog open={openDialog} onClose={handleClose}>
        <Grid justifyContent="center">
          <DialogContent>
            {selectedColaborador && (
              <ActualizarColab colaborador={selectedColaborador} onClose={handleClose} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>

      <Dialog open={openInsertDialog} onClose={handleCloseInsert} maxWidth="md" fullWidth>
        <Grid justifyContent="center">
          <DialogContent>
            {formValues && <InsertarColab initialValues={formValues} onClose={handleCloseInsert} />}
          </DialogContent>
        </Grid>
      </Dialog>
    </Box>
  );
}
