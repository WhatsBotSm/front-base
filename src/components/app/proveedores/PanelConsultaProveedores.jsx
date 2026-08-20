import React, { useState, useEffect, useMemo } from "react";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import EditarProv from "./PanelRegistroProvEdit.jsx";
import { useProveedor } from "@/contexts/ProveedorContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import { Box, Dialog, DialogContent, Grid, Button, TextField } from "@mui/material";

const PanelConsultaProveedores = React.memo(() => {
  const { App, configCollections } = useApp();
  const [open, setOpen] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState(null);

  const { proveedor } = configCollections || {};

  const { updListaProve } = useProveedor();
  const handleEditar = (proveedores) => {
    setSelectedProveedor(proveedores);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedProveedor(null);
  };

  const columns = useMemo(
    () => [
      { name: "nombre", label: "Nombre" },
      { name: "telefono", label: "Telefono" },
      // { name: "email_2", label: "Correo Alternativo" },
      // { name: "telefono_2", label: "Teléfono Alternativo" },
      { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "email", label: "Correo Electrónico" },
    // { name: "email_2", label: "Correo Alternativo" },
    { name: "direccion", label: "Dirección" },
    // { name: "telefono_2", label: "Teléfono Alternativo" },
    { name: "calificacion", label: "Calificación" },
  ];

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      <Grid item xs={12}>
        <Box
          sx={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <ResponsiveDataGrid
            key={"ResponsiveDataGridProveedores"}
            title={proveedor.title}
            collectionName={proveedor.collectionName}
            columns={columns}
            columnsDetalle={columnsDeta}
            initialFilters={[]}
            pageSize={proveedor.pageSize}
            updateContext={updListaProve}
            sortCollection={proveedor.sort}
          />
          <Dialog open={open} onClose={handleClose}>
            <DialogContent>
              {selectedProveedor && (
                <EditarProv proveedor={selectedProveedor} onClose={handleClose} />
              )}
            </DialogContent>
          </Dialog>
        </Box>
      </Grid>
    </Grid>
  );
});
PanelConsultaProveedores.displayName = "PanelConsultaProveedores";

export default PanelConsultaProveedores;
