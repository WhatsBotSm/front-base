import React, { useMemo } from "react";
import { Box } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useModal } from "@/hooks/useModal.jsx";
import { EditarDescuentoDialog } from "./VistaDescuentos/EditarDescuentoDialog.jsx";
import { initialFiltersDet, getColumns, columnsDet } from "./VistaDescuentos/TableConfig.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";

export default function DescuentoTable() {
  // App e idbot
  const { App, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const { updListaDesc } = useDescuento();
  // Modal de edicion
  const {
    open,
    selectedItem: selectedDescuento,
    handleOpen: handleEditar,
    handleClose,
  } = useModal();
  // Columnas que mostrará la vista principal y la vista detallada
  const columns = useMemo(() => getColumns(handleEditar), [handleEditar]);
  // Filtros
  const { descuentos } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = descuentos;

  return (
    <Box>
      {/* DataGrid, es donde se muestran todos los datos de manera estructurada */}
      <ResponsiveDataGrid
        title={title}
        columns={columns}
        columnsDetalle={columnsDet}
        initialFilters={initialFilters}
        initialFiltersDet={initialFiltersDet}
        collectionName={collectionName}
        pageSize={pageSize}
        updateContext={updListaDesc}
      />

      {/* Dialog de edicion */}
      <EditarDescuentoDialog open={open} onClose={handleClose} descuento={selectedDescuento} />
    </Box>
  );
}
