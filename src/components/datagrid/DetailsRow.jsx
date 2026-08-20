import React, { useMemo } from "react";
import { TableContainer, Paper, Typography, Box } from "@mui/material";
import { alpha, styled } from "@mui/material/styles";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import RowControl from "./RowControl";

const SurfacePaper = styled(Paper)(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.background.paper, 0.88)
      : alpha(theme.palette.background.paper, 0.96),
  border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
  borderRadius: 18,
  boxShadow:
    theme.palette.mode === "dark"
      ? "0 20px 50px -36px rgba(0, 0, 0, 0.8)"
      : "0 18px 42px -34px rgba(15, 23, 42, 0.22)",
  backdropFilter: "blur(16px) saturate(1.08)",
  WebkitBackdropFilter: "blur(16px) saturate(1.08)",
  overflow: "hidden",
}));

const DetailsPanel = ({
  initialFiltersDet = [],
  collectionNameDetalle,
  row,
  filedKeyCollection,
  keyCollection,
  columnsDetalle = [],
  title = "Detalles",
  updateContextDet,
  sortCollectionDet,
  type = "table",
}) => {
  const filters = useMemo(() => {
    return initialFiltersDet.map((filter) => ({
      field: filter.field,
      operator: filter.operator,
      value: row[filter.value] ?? filter.value,
      fsdb: filter.fsdb,
    }));
  }, [row, initialFiltersDet]);

  const nameCollection = useMemo(() => {
    if (!collectionNameDetalle) return "";

    let nextCollectionName = collectionNameDetalle;
    if (keyCollection && !filedKeyCollection) {
      nextCollectionName = `${collectionNameDetalle}${keyCollection}`;
    }
    if (filedKeyCollection && keyCollection) {
      nextCollectionName = nextCollectionName.replace(`:${filedKeyCollection}`, keyCollection);
    }

    return nextCollectionName;
  }, [collectionNameDetalle, filedKeyCollection, keyCollection]);

  const { rowsMap } = useFirestoreQuery({
    collectionName: nameCollection,
    filters,
    pageSize: 100,
    updateContext: updateContextDet,
    sort: sortCollectionDet,
    realTime: true,
    enabled: Boolean(collectionNameDetalle && nameCollection),
  });

  let rowsDet = collectionNameDetalle ? Array.from(rowsMap.values()) : [];

  if (!collectionNameDetalle) {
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
      <React.Fragment>
        <tr>
          <td colSpan={6} style={{ padding: 0 }}>
            <TableContainer component={SurfacePaper} elevation={0}>
              <Box
                sx={{
                  px: 3,
                  py: 2.5,
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="subtitle1"
                  component="div"
                  sx={{ fontWeight: 700, color: "text.primary" }}
                >
                  Sin datos
                </Typography>
                <Typography
                  variant="body2"
                  component="div"
                  sx={{ mt: 0.5, color: "text.secondary" }}
                >
                  No hay registros para mostrar en este detalle.
                </Typography>
              </Box>
            </TableContainer>
          </td>
        </tr>
      </React.Fragment>
    );
  }

  return (
    <React.Fragment>
      <tr>
        <td colSpan={6} style={{ padding: 0 }}>
          <TableContainer component={SurfacePaper} elevation={0}>
            <RowControl
              title={title}
              type={type}
              columnsDetalle={columnsDetalle}
              rowsDet={rowsDet}
              row={row}
            />
          </TableContainer>
        </td>
      </tr>
    </React.Fragment>
  );
};

export default DetailsPanel;
