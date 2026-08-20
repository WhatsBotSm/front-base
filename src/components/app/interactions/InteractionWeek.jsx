import React from "react";
import { Box } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import agregar from "@/assets/iconos/guardar.jsx";

const PanelInteractions = React.memo(() => {
  const { configCollections } = useApp();
  const { interacciones_sem } = configCollections;

  const handleOpenDetalleInsertDialog = () => {};

  const columns = [
    { name: "fechaUltInter", label: "Dia" },
    { name: "numInteracciones", label: "Total" },
    {
      name: "detalle",
      label: "Detalle",
      icon: agregar,
      handler: { fn: handleOpenDetalleInsertDialog },
    },
  ];

  const columnsDeta = [
    { name: "phoneBot", label: "Num Bot" },
    { name: "fechaUltInter", label: "Última Inter." },
  ];

  const { title, collectionName, filters, pageSize } = interacciones_sem;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        initialFilters={filters}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
      />
    </Box>
  );
});

PanelInteractions.displayName = "InteractionWeek";
export default PanelInteractions;
