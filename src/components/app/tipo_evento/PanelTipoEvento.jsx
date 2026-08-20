import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent, Button } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { useTipoEvento } from "@/contexts/TipoEventoContext.jsx";
import EditarTipoEvento from "./PanelEditarTipoEven.jsx";
import { useNavigate, useLocation } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";

const PanelTipoEvento = React.memo(() => {
  const { App, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const location = useLocation();

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedTipoEvento, setSelectedTipoEvento] = useState(null);

  // Modal de Editar
  const handleEditar = (tipoEvento) => {
    setSelectedTipoEvento(tipoEvento);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setSelectedTipoEvento(null);
  };

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate, location.pathname]);

  const { listaTipos, updListaTipos } = useTipoEvento();

  const columns = useMemo(
    () => [
      { name: "tipo_evento", label: "Tipo de evento" },
      { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    // { name: 'id_tipo_evento', label: 'No.' },
    { name: "descripcion_tipo_evento", label: "Descripción" },
  ];

  const { tipos_evento } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = tipos_evento;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
        updateContext={updListaTipos}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedTipoEvento && (
            <EditarTipoEvento tipoEvento={selectedTipoEvento} onClose={handleClose} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
});
PanelTipoEvento.displayName = "PanelTipoEvento";
export default PanelTipoEvento;
