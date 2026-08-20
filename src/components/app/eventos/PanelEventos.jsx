import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { useEventos } from "@/contexts/EventosContext.jsx";
import EditarEventos from "./PanelEditarEventos.jsx";
import { useNavigate } from "react-router-dom";

const PanelEventos = React.memo(function PanelEventos() {
  const { App, configCollections } = useApp();

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedEvento, setSelectedEvento] = useState(null);
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  // Modal de Editar
  const handleEditar = (evento) => {
    setSelectedEvento(evento);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setSelectedEvento(null);
  };

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate]);

  const { updListaEventos } = useEventos();

  const columns = useMemo(
    () => [
      { name: "titulo", label: "Título" },
      { name: "fecha_inicio_evento", label: "Fecha" },
      { name: "ubicacion", label: "Ubicación" },
      { name: "status", label: "Estado" },
      { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "descripcion", label: "Descripción" },
    { name: "fecha_fin_evento", label: "Fecha de termino" },
    { name: "idusuario", label: "Usuario" },
    { name: "id_producto", label: "Producto" },
    { name: "id_paquete", label: "Paquete" },
    { name: "periodicidad", label: "Periodicidad" },
    { name: "hora_inicio_evento", label: "Hora de inicio" },
    { name: "hora_fin_evento", label: "Hora de termino" },
  ];
  const { eventos } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = eventos;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
        updateContext={updListaEventos}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedEvento && <EditarEventos evento={selectedEvento} onClose={handleClose} />}
        </DialogContent>
      </Dialog>
    </Box>
  );
});
export default PanelEventos;
