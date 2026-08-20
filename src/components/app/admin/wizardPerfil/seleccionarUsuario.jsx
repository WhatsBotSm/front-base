import React, { useState, useMemo, useEffect } from "react";
import { Box, Dialog, DialogContent, Grid, Button, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import ResponsiveDataGrid from "../../../datagrid/ResponsiveDataGrid.jsx";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { useApp } from "@/contexts/AppContext";
import EditarAdmin from "../PanelEditarUsuarios.jsx";

const ModulosUsersTabla = () => {
  const [perfilSelected, setPerfilSelected] = useState(null);
  const { App, configCollections } = useApp();
  const { cat_userbot, perfil_access } = configCollections || {};

  const { getAllPerfiles, listaPerfiles: perfilesBot } = useAdmin();
  const listaPerfiles = Array.from(perfilesBot.values());
  const [open, setOpen] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

  const handleEditar = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedProducto(null);
  };

  const columns = useMemo(
    () => [
      { name: "userbot", label: "Phone" },
      { name: "is_active", label: "Estado", checker: { fn: handleEditar } },
      { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
    ],
    [],
  );
  const columnsDeta = [
    { name: "idbot", label: "IDBOT" },
    { name: "userbot_id", label: "ID Usuario" },
    { name: "perfil_acess_id", label: "ID Perfil" },
    { name: "modified_on", label: "Modificado", tipo: "date" },
    // { name: "is_active", label: "Estado" },
    // { name: "is_active", label: "Estado", checker: { fn: handleEditar } },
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
        id="perfil-user-grid"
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
              title={cat_userbot.title}
              collectionName={cat_userbot.collectionName}
              columns={columns}
              customFilters={perfilFilter}
              initialFilters={[
                {
                  field: "perfil_acess_id",
                  label: "Perfil",
                  type: "select",
                  options: listaPerfiles,
                  operator: "==",
                  value: perfilSelected?.perfil_acess_id,
                  fsdb: true,
                },
              ]}
              pageSize={cat_userbot.pageSize}
              // updateContext={null}
              columnsDetalle={columnsDeta}
              // collectionNameDetalle={dynamicRefUsers + perfil_access_view.collectionNameDetalle}
              // keyCollectionDetalle={"view"}
              // initialFiltersDet={productos}
              // sortCollectionDet={productos.sortDetalle}
            />
            {/* <Dialog open={open} onClose={handleClose}>
              <DialogContent>
                {selectedProducto && <EditarProd producto={selectedProducto} onClose={handleClose} />}
              </DialogContent>
            </Dialog> */}
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md">
              <DialogContent>
                {usuarioSeleccionado && (
                  <EditarAdmin
                    usuarioSeleccionado={usuarioSeleccionado}
                    onClose={() => {
                      setOpen(false);
                      setUsuarioSeleccionado(null);
                    }}
                  />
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

export default ModulosUsersTabla;
