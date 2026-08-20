import React, { useState, useMemo } from "react";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useProveedor } from "@/contexts/ProveedorContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import EditarPedidoProv from "./PanelSolicitudProvEdit";
import { Box, Dialog, DialogContent, Grid } from "@mui/material";

const PanelConsultaPedidosAProveedores = React.memo(() => {
  const { App, configCollections } = useApp();
  const [open, setOpen] = useState(false);
  const [selectedPedido, setSelectedPedido] = useState(null);

  const { solicitudes_prov } = configCollections || {};
  const { updListaSolProv } = useProveedor(); //  contexto

  const handleEditar = (pedido) => {
    setSelectedPedido(pedido);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedPedido(null);
  };

  const columns = useMemo(
    () => [
      { name: "nombre_cat", label: "Categoría" },
      { name: "nombre_proveedor", label: "Nombre proveedor" },
      { name: "nombre_producto", label: "Nombre producto" },
      { name: "cantidad", label: "Cantidad" },
      { name: "estatus_solicitud", label: "Estatus" },
      { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "fecha_solicitud", label: "Fecha de solicitud" },
    { name: "fecha_estimada_entrega", label: "Fecha estimada entrega" },
    { name: "precio_unitario", label: "Precio unitario" },
    { name: "precio_compra", label: "Precio total" },
  ];

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      <Grid item xs={12}>
        <Box sx={{ position: "relative", display: "flex", flexDirection: "column", width: "100%" }}>
          <ResponsiveDataGrid
            key={"ResponsiveDataGridPedidos"}
            title={solicitudes_prov.title}
            collectionName={solicitudes_prov.collectionName}
            columns={columns}
            columnsDetalle={columnsDeta}
            initialFilters={solicitudes_prov.filters}
            pageSize={solicitudes_prov.pageSize}
            updateContext={updListaSolProv}
            sortCollection={solicitudes_prov.sort}
          />
          <Dialog open={open} onClose={handleClose}>
            <DialogContent>
              {selectedPedido && <EditarPedidoProv pedido={selectedPedido} onClose={handleClose} />}
            </DialogContent>
          </Dialog>
        </Box>
      </Grid>
    </Grid>
  );
});
PanelConsultaPedidosAProveedores.displayName = "PanelConsultaPedidosAProveedores";

export default PanelConsultaPedidosAProveedores;
