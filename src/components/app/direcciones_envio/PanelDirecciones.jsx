import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent, Button } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { useDirecciones } from "@/contexts/DireccionesEnvioContext.jsx";
import EditarDIreccion from "./PanelEditarDirecciones.jsx";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";

const PanelDirecciones = React.memo(() => {
  const { App, configCollections } = useApp();
  const idbot = App?.idbot || 0;

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedDireccion, setSelectedDireccion] = useState(null);
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  // Modal de Editar
  const handleEditar = (direccion) => {
    setSelectedDireccion(direccion);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setSelectedDireccion(null);
  };

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, []);

  const { listaDirecciones, updlistaDirecciones } = useDirecciones();

  const columns = useMemo(
    () => [
      { name: "id_persona", label: "Persona" },
      { name: "nombre", label: "Nombre" },
      { name: "descripcion", label: "Descripción" },
      { name: "num_contacto", label: "Contacto" },
      { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "calle", label: "Calle" },
    { name: "num_int", label: "No. Int." },
    { name: "num_ext", label: "No. Ext." },
    { name: "colonia", label: "Colonia" },
    { name: "municipio", label: "Municipio" },
    { name: "estado", label: "Estado" },
    { name: "pais", label: "País" },
  ];

  const { direcciones_envio } = configCollections;
  const {
    title,
    collectionName,
    collectionNameDetalle,
    filters: initialFilters,
    pageSize,
  } = direcciones_envio;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
        updateContext={updlistaDirecciones}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedDireccion && (
            <EditarDIreccion direccion={selectedDireccion} onClose={handleClose} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
});

PanelDirecciones.displayName = "PanelDirecciones";

export default PanelDirecciones;
