import React, { useState, useMemo, useEffect } from "react";
import { Box, Dialog, DialogContent, Grid, Button, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import ResponsiveDataGrid from "../../../datagrid/ResponsiveDataGrid.jsx";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { useApp } from "@/contexts/AppContext";
import useFirestore from "@/hooks/firestore.jsx";
import DetallePermisos from "./detallePermisos.jsx";
import EditarModulo from "../PanelEditarModulo.jsx";
import DetalleModulos from "../PanelEditarDetalleModulos.jsx";

const ModulosPermisosTabla = () => {
  const [perfilSelected, setPerfilSelected] = useState(null);
  const { App, token, configCollections, resolveCollectionPath, appendCollectionPath } = useApp();
  const { perfil_access_view, perfil_access } = configCollections || {};
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogDet, setOpenDialogDet] = useState(false);
  const [selectedModulo, setSelectedModulo] = useState(null);
  const [selectedDetModulo, setSelectedDetModulo] = useState(null);

  const dynamicRefPermisos = useMemo(() => {
    if (!perfilSelected?.perfil_acess_id) return null;
    return resolveCollectionPath(perfil_access_view?.collectionName, {
      perfil: perfilSelected.perfil_acess_id,
    });
  }, [perfilSelected, perfil_access_view?.collectionName, resolveCollectionPath]);

  const { getAllPerfiles, listaPerfiles: perfilesBot, upModulo, updtDetalleModulo } = useAdmin();
  const listaPerfiles = Array.from(perfilesBot.values());

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedModulo(null);
  };
  const handleCloseDet = () => {
    setOpenDialogDet(false);
    setSelectedDetModulo(null);
  };

  const handleEditarMod = (permiso) => {
    // console.log("Editar modulo:", permiso);
    let isactive = permiso.is_active;
    if (isactive === true) {
      isactive = 0;
    } else {
      isactive = 1;
    }
    let id_bot = App?.idbot || 0;
    const perfil_modulo_id = Number(permiso.perfil_modulo_id);
    let user = App?.username || "user";

    let datosMod = {
      datos: {
        name: permiso.name,
        view: permiso.view,
        webpath: permiso.webpath,
        isactive: isactive,
        perfil_modulo_id: perfil_modulo_id,
        modifiedby: user,
      },
    };
    upModulo(token, perfil_modulo_id, datosMod);
  };

  const handleEditar = (permiso) => {
    let isactive = permiso.is_active;
    if (isactive === true) {
      isactive = 0;
    } else {
      isactive = 1;
    }
    // let id_bot = App?.idbot || 0;
    const perfil_modulo_id = Number(permiso.perfil_modulo_id);
    const detalle_perfil_id = Number(permiso.detalle_perfil_id);
    let user = App?.username || "user";

    let datosMod = {
      datos: {
        name_detalle: permiso.name,
        route_detalle: permiso.route,
        is_active: isactive,
        perfil_modulo_id: perfil_modulo_id,
        modified_by: user,
        detalle_perfil_id: detalle_perfil_id,
      },
    };
    updtDetalleModulo(token, detalle_perfil_id, datosMod);
  };

  const handleEditarDatosMod = (permiso) => {
    // console.log("Editar Datos:", permiso);
    setOpenDialog(true);
    setSelectedModulo(permiso);
  };
  const handleEditarDatosPerm = (permisos) => {
    // console.log("Editar DatosPerm:", permisos);
    setOpenDialogDet(true);
    setSelectedDetModulo(permisos);
  };

  const columns = useMemo(
    () => [
      { name: "name", label: "Nombre" },
      { name: "is_active", label: "Estado", checker: { fn: handleEditarMod } },
      {
        name: "editar",
        label: "Editar",
        icon: ActualizarIcon,
        handler: { fn: handleEditarDatosMod },
      },
    ],
    [],
  );
  const columnsDeta = [
    // { name: "name", label: "Nombre" },
    { name: "route", label: "Ruta" },
    { name: "name", label: "NombreTab" },
    { name: "is_active", label: "Estado", checker: { fn: handleEditar } },
    {
      name: "editar",
      label: "Editar",
      icon: ActualizarIcon,
      handler: { fn: handleEditarDatosPerm },
    },
  ];

  useEffect(() => {
    if (listaPerfiles.length == 0) {
      getAllPerfiles(perfil_access.collectionName, null);
    }
    if (!perfilSelected && listaPerfiles.length > 0) {
      setPerfilSelected(listaPerfiles[0]);
    }
  }, [perfilesBot, perfilSelected]);

  const perfilFilter = useMemo(
    () => (
      <Autocomplete
        id="perfil-access-grid"
        fullWidth
        options={listaPerfiles}
        getOptionLabel={(option) => `${option.perfil_acess_id} ${option.name_perfil}`}
        onChange={(event, user) => {
          setPerfilSelected(user);
        }}
        renderInput={(params) => <TextField fullWidth {...params} label="Perfiles del Bot" />}
        value={
          listaPerfiles.find(
            (perfil) => perfil.perfil_acess_id === perfilSelected?.perfil_acess_id,
          ) || null
        }
      />
    ),
    [listaPerfiles, perfilSelected],
  );

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      {/* Contenedor del DataGrid */}
      <Grid item xs={12}>
        {perfilSelected ? (
          <Box
            sx={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              width: "100%",
            }}
          >
            <ResponsiveDataGrid
              title={perfil_access_view.title}
              collectionName={dynamicRefPermisos}
              columns={columns}
              initialFilters={perfil_access_view.filters}
              customFilters={perfilFilter}
              pageSize={perfil_access_view.pageSize}
              updateContext={null}
              columnsDetalle={columnsDeta}
              collectionNameDetalle={appendCollectionPath(
                dynamicRefPermisos,
                perfil_access_view.collectionNameDetalle,
              )}
              keyCollectionDetalle={"view"}
              // initialFiltersDet={productos}
              // sortCollectionDet={productos.sortDetalle}
            />
            <Dialog open={openDialog} onClose={handleClose}>
              <DialogContent>
                {selectedModulo && <EditarModulo permiso={selectedModulo} onClose={handleClose} />}
              </DialogContent>
            </Dialog>
            <Dialog open={openDialogDet} onClose={handleCloseDet}>
              <DialogContent>
                {selectedDetModulo && (
                  <DetalleModulos detalle={selectedDetModulo} onClose={handleCloseDet} />
                )}
              </DialogContent>
            </Dialog>
          </Box>
        ) : (
          ""
        )}
      </Grid>
    </Grid>
  );
};

export default ModulosPermisosTabla;
