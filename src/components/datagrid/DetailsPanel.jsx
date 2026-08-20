import React, { useMemo } from "react";
import { TableContainer, Paper, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import RowControl from "./RowControl";

const DetailsPanel = ({
  row,
  initialFiltersDet = [],
  collectionNameDetalle,
  keyCollectionDetalle,
  columnsDetalle = [],
  updateContextDet,
  sortCollectionDet,
  type = "table",
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Preparar filtros basados en la fila principal
  const filters = useMemo(() => {
    return initialFiltersDet.map((filter) => ({
      field: filter.field,
      operator: filter.operator,
      value: row[filter.value] ?? filter.value,
      fsdb: filter.fsdb,
    }));
  }, [row, initialFiltersDet]);

  const shouldLoadDetalle = Boolean(collectionNameDetalle);
  const nameCollection =
    shouldLoadDetalle && keyCollectionDetalle && row[keyCollectionDetalle]
      ? collectionNameDetalle.replace(`:${keyCollectionDetalle}`, row[keyCollectionDetalle])
      : collectionNameDetalle;

  const { rowsMap } = useFirestoreQuery({
    collectionName: nameCollection,
    filters,
    pageSize: 100,
    updateContext: updateContextDet,
    sort: sortCollectionDet,
    realTime: true,
    enabled: shouldLoadDetalle,
  });

  let rowsDet = Array.from(rowsMap.values());

  if (!collectionNameDetalle) {
    // Si no hay subcolección, mostrar columnas de la fila principal
    const rowObj = {};
    const keyCols = columnsDetalle.map((c) => c.name);
    for (const key in row) {
      if (keyCols.includes(key)) {
        rowObj[key] = row[key];
      }
    }
    rowsDet.push(rowObj);
  }

  if (!rowsDet.length) {
    return (
      <TableContainer component={Paper} elevation={0} sx={{ p: 2 }}>
        <Typography variant="h6" align="center" gutterBottom sx={{ fontWeight: "bold" }}>
          Sin datos
        </Typography>
      </TableContainer>
    );
  }

  return (
    <TableContainer component={Paper} elevation={0} sx={{ p: 1 }}>
      <RowControl
        title="Detalles"
        type={type}
        columnsDetalle={columnsDetalle}
        rowsDet={rowsDet}
        row={row}
      />
    </TableContainer>
  );
};

export default DetailsPanel;
