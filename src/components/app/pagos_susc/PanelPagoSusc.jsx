import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent, Button } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { usePagoSusc } from "@/contexts/SuscripcionesContext.jsx";
import EditarPagos from "./PanelEditarPagoSusc.jsx";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";

const PanelPagos = React.memo(() => {
  const { App, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, []);

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedPago, setselectedPago] = useState(null);

  // Modal de Editar
  const handleEditar = (pago) => {
    setselectedPago(pago);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setselectedPago(null);
  };

  const { listaPagoSusc, updListaPagosSusc } = usePagoSusc();

  const columns = useMemo(
    () => [
      { name: "concepto", label: "Concepto" },
      { name: "referencia", label: "Referencia" },
      { name: "cantidad_pago", label: "Cantidad" },
      { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "id_suscripcion_bot", label: "Suscripción" },
    { name: "folio", label: "Folio" },
    { name: "fecha_pago", label: "Fecha" },
    { name: "comision", label: "Comisión" },
  ];
  const { pagos } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = pagos;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        // initialFilters={initialFilters}
        updateContext={updListaPagosSusc}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedPago && <EditarPagos pagoSusc={selectedPago} onClose={handleClose} />}
        </DialogContent>
      </Dialog>
    </Box>
  );
});

PanelPagos.displayName = "PanelPagoSusc";

export default PanelPagos;
