import React, { useCallback, useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { useSuscripciones } from "@/contexts/SuscripcionesContext.jsx";
import EditarSuscripciones from "./PanelEditarSuscripciones.jsx";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";

const PanelSuscripciones = React.memo(function PanelSuscripciones() {
  const { App, configCollections } = useApp();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedSuscripcion, setselectedSuscripcion] = useState(null);

  // Modal de Editar
  const handleEditar = useCallback((suscripcion) => {
    setselectedSuscripcion(suscripcion);
    setOpen(true);
  }, []);

  // Cerrar modal de edición
  const handleClose = useCallback(() => {
    setOpen(false);
    setselectedSuscripcion(null);
  }, []);

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate]);

  const { updListaSusc } = useSuscripciones();

  const columns = useMemo(
    () => [
      { name: "id_suscripcion", label: "Suscripción" },
      { name: "phone_suscr", label: "Teléfono" },
      { name: "status_suscr", label: "Estatus" },
      { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [handleEditar],
  );

  const columnsDeta = useMemo(
    () => [
      { name: "id_pedido", label: "Pedido" },
      // { name: "descuento_id", label: "Descuento" },
      { name: "periodicidad", label: "Periodicidad" },
      { name: "fecha_inicio", label: "Fecha Inicio" },
      { name: "fecha_fin", label: "Fecha Fin" },
      { name: "hora_entrega", label: "Hora de Entrega" },
    ],
    [],
  );

  const {
    title,
    collectionName,
    filters: initialFilters,
    pageSize,
  } = configCollections.suscripciones;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
        updateContext={updListaSusc}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedSuscripcion && (
            <EditarSuscripciones suscripcion={selectedSuscripcion} onClose={handleClose} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
});

export default PanelSuscripciones;
