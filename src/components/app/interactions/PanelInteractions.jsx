import React, { useMemo } from "react";
import { Box } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";

const PanelInteractions = React.memo(() => {
  const { configCollections } = useApp();

  const columns = useMemo(
    () => [
      { name: "cuenta", label: "WhatsApp" },
      { name: "numInteracciones", label: "Total" },
    ],
    [],
  );

  const columnsDeta = [
    { name: "phoneBot", label: "Num Bot" },
    { name: "fechaUltInter", label: "Última Inter." },
    // { name: 'estatus', label: 'Estatus ' },
  ];

  const { interacciones_mes } = configCollections;
  const { title, collectionName, sort, pageSize } = interacciones_mes;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        sortCollection={sort}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
      />
    </Box>
  );
});

PanelInteractions.displayName = "PanelInteractions";
export default PanelInteractions;
